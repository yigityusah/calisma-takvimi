(function(){
window.PWA=true;
const FB_EMBED=/*FBCFG*/null;
let cfg=FB_EMBED;try{cfg=cfg||JSON.parse(localStorage.getItem('fb-config')||'null')}catch(e){}
let fbP=null;
function fb(){if(!cfg)return Promise.resolve(null);if(fbP)return fbP;
  fbP=(async()=>{const B='https://www.gstatic.com/firebasejs/10.12.2/';
    const [AP,A,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
    const app=AP.initializeApp(cfg),auth=A.getAuth(app);let db;
    try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
    const user=await new Promise(r=>{const un=A.onAuthStateChanged(auth,u=>{un();r(u)})});
    return {A,F,auth,db,user}})().catch(e=>{console.warn('firebase',e);return null});
  return fbP}
window.FB=fb;window.FBCFG=()=>cfg;
window.FBSET=c=>{try{if(c)localStorage.setItem('fb-config',JSON.stringify(c));else localStorage.removeItem('fb-config')}catch(e){}location.reload()};
window.FBLOGIN=async()=>{const f=await fb();if(!f)throw new Error('Firebase ayarı yok');const p=new f.A.GoogleAuthProvider();
  try{await f.A.signInWithPopup(f.auth,p)}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||''))return f.A.signInWithRedirect(f.auth,p);throw e}location.reload()};
window.FBLOGOUT=async()=>{const f=await fb();if(f)await f.A.signOut(f.auth);location.reload()};
/* ---- yapay zeka zinciri ---- */
const KEYS='ai-keys';
const getKeys=()=>{try{return JSON.parse(localStorage.getItem(KEYS)||'{}')||{}}catch(e){return {}}};
window.AIKEYS=getKeys;window.AISET=k=>{try{localStorage.setItem(KEYS,JSON.stringify(k))}catch(e){}};
const PROV=[['gemini','Gemini'],['groq','Groq'],['openrouter','OpenRouter'],['openai','OpenAI']];window.AIPROV=PROV;
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.onerror=j;f.readAsDataURL(b)});
const parseJ=t=>{t=String(t||'').replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'');const a=t.indexOf('{'),z=t.lastIndexOf('}');if(a<0||z<a)throw new Error('JSON yok');return JSON.parse(t.slice(a,z+1))};
class HErr extends Error{constructor(s,m){super(m);this.status=s}}
async function req(url,opt,signal){let r;try{r=await fetch(url,{...opt,signal})}catch(e){if(signal&&signal.aborted)throw {code:'cancelled'};throw new HErr(0,'bağlantı hatası')}
  const t=await r.text();if(!r.ok)throw new HErr(r.status,(t.match(/"message"\s*:\s*"([^"]{0,160})/)||[])[1]||('HTTP '+r.status));try{return JSON.parse(t)}catch(e){return t}}
const cache=(k,ms,fn)=>async()=>{try{const c=JSON.parse(localStorage.getItem('aim-'+k)||'null');if(c&&Date.now()-c.t<ms&&c.v.length)return c.v}catch(e){}const v=await fn();try{localStorage.setItem('aim-'+k,JSON.stringify({t:Date.now(),v}))}catch(e){}return v};
const ver=n=>{const m=n.match(/(\d+(?:\.\d+)?)/);return m?+m[1]:0};
function gemModels(key){return cache('gemini',864e5,async()=>{const r=await req('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key='+encodeURIComponent(key),{});
  return (r.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/','')).filter(n=>/^gemini-\d+(\.\d+)?-(pro|flash)(-preview(-[\d-]+)?|-latest|-\d{3})?$/.test(n))
    .sort((a,b)=>ver(b)-ver(a)||(/pro/.test(b)-/pro/.test(a))||(/preview/.test(a)-/preview/.test(b)))})()}
function orModels(){return cache('openrouter',864e5,async()=>{const r=await req('https://openrouter.ai/api/v1/models',{});
  return (r.data||[]).filter(m=>m.pricing&&+m.pricing.prompt===0&&+m.pricing.completion===0&&((m.architecture&&(m.architecture.input_modalities||[]).includes('image'))||/vl|vision/i.test(m.id))).sort((a,b)=>(b.context_length||0)-(a.context_length||0)).map(m=>m.id)})()}
function groqModels(key){return cache('groq',864e5,async()=>{const r=await req('https://api.groq.com/openai/v1/models',{headers:{Authorization:'Bearer '+key}});
  return (r.data||[]).map(m=>m.id).filter(id=>/llama-4|vision|scout|maverick|-vl|vl-/i.test(id)).sort((a,b)=>(/maverick/.test(b)-/maverick/.test(a)))})()}
async function oaChat(url,key,model,prompt,imgs,signal,extra){const content=[{type:'text',text:prompt},...imgs.map(u=>({type:'image_url',image_url:{url:'data:image/jpeg;base64,'+u}}))];
  const r=await req(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key,...(extra||{})},body:JSON.stringify({model,temperature:0,messages:[{role:'user',content}],response_format:{type:'json_object'}})},signal);
  return parseJ(r.choices&&r.choices[0]&&r.choices[0].message&&r.choices[0].message.content)}
async function runProv(p,key,prompt,imgs,signal,log){
  if(p==='gemini'){const ms=(getKeys().geminiModel?[getKeys().geminiModel]:await gemModels(key)).slice(0,4);if(!ms.length)throw new HErr(0,'uygun model yok');
    for(const m of ms){try{const r=await req('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({contents:[{parts:[{text:prompt},...imgs.map(d=>({inline_data:{mime_type:'image/jpeg',data:d}}))]}],generationConfig:{temperature:0,responseMimeType:'application/json'}})},signal);
        const t=(r.candidates&&r.candidates[0]&&r.candidates[0].content&&r.candidates[0].content.parts||[]).map(x=>x.text||'').join('');return {v:parseJ(t),m}}
      catch(e){if(e&&e.code==='cancelled')throw e;log.push('Gemini '+m+': '+e.message);if(e.status===400&&/API key/i.test(e.message))throw e}}
    throw new HErr(0,'Gemini modelleri olmadı')}
  if(p==='groq'){const ms=(getKeys().groqModel?[getKeys().groqModel]:await groqModels(key)).slice(0,2);if(!ms.length)throw new HErr(0,'görsel model yok');
    for(const m of ms){try{return {v:await oaChat('https://api.groq.com/openai/v1/chat/completions',key,m,prompt,imgs.slice(0,5),signal),m}}catch(e){if(e&&e.code==='cancelled')throw e;log.push('Groq '+m+': '+e.message)}}throw new HErr(0,'Groq olmadı')}
  if(p==='openrouter'){const ms=(getKeys().openrouterModel?[getKeys().openrouterModel]:await orModels()).slice(0,3);if(!ms.length)throw new HErr(0,'ücretsiz görsel model yok');
    for(const m of ms){try{return {v:await oaChat('https://openrouter.ai/api/v1/chat/completions',key,m,prompt,imgs,signal,{'X-Title':'Makoc'}),m}}catch(e){if(e&&e.code==='cancelled')throw e;log.push('OpenRouter '+m+': '+e.message)}}throw new HErr(0,'OpenRouter olmadı')}
  if(p==='openai'){const m=getKeys().openaiModel||'gpt-4.1-mini';return {v:await oaChat('https://api.openai.com/v1/chat/completions',key,m,prompt,imgs,signal),m}}}
const AI={
  limits:async()=>{const k=getKeys();return PROV.some(([p])=>k[p])?{images:{maxCount:5,maxInputBytes:4e6,mediaTypes:['image/jpeg','image/png','image/webp']},modelTiers:['default','complex']}:{}},
  json:async(prompt,o)=>{o=o||{};const k=getKeys(),imgs=[];for(const b of [].concat(o.images||[]))imgs.push(await b64(b));const log=[];
    for(const [p,name] of PROV){if(!k[p])continue;try{const r=await runProv(p,k[p],prompt,imgs,o.signal,log);if(r.v&&typeof r.v==='object'){r.v.__by=name+' ('+r.m+')';return r.v}}
      catch(e){if(e&&e.code==='cancelled')throw e;log.push(name+': '+(e&&e.message||e))}}
    const err=new Error(log.join(' · '));err.code='all_failed';throw err},
  test:async p=>{const k=getKeys()[p];if(!k)return 'anahtar yok';try{const ms=p==='gemini'?await gemModels(k):p==='groq'?await groqModels(k):p==='openrouter'?await orModels():null;
    if(p==='openrouter'){await req('https://openrouter.ai/api/v1/key',{headers:{Authorization:'Bearer '+k}})}
    if(p==='openai'){await req('https://api.openai.com/v1/models',{headers:{Authorization:'Bearer '+k}});return 'anahtar geçerli'}
    return ms&&ms.length?'hazır · '+ms.slice(0,2).join(', '):'anahtar geçerli ama görsel okuyabilen ücretsiz model bulunamadı'}catch(e){return 'hata: '+e.message}}};
window.AI=AI;
window.claude={use:async n=>{
  if(n==='user'){const f=await fb();return f&&f.user?{id:async()=>f.user.uid}:null}
  if(n==='db'){const f=await fb();if(!f||!f.user)return null;const {F,db}=f;
    return {collection:p=>{const pr=p.split('/'),uid=pr[2],sub=pr[3]==='_y'?'yedek':pr[3]==='_d'?'deneme':pr[3]==='_k'?'kaynak':'gorevler',c=F.collection(db,'users',uid,sub);
      const wrap=s=>({docs:s.docs.map(d=>({id:d.id,data:()=>d.data()}))});
      return {get:async()=>wrap(await F.getDocs(c)),
        /* yalnızca belirli bir zamandan sonra değişen görevler (uygulamaya geri dönünce hafif yenileme) */
        since:async u=>wrap(await F.getDocs(F.query(c,F.where('u','>',u)))),
        doc:id=>{const r=F.doc(c,id);return {set:v=>F.setDoc(r,v),delete:()=>F.deleteDoc(r),
          /* sunucudan oku (çevrimdışıysa hata verir; böylece eski önbellekle karar verilmez) */
          get:async()=>{const x=await F.getDocFromServer(r);return {exists:x.exists(),data:()=>x.data()}}}}}}}}
  if(n==='downloads')return {save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}}
  if(n==='sample')return AI;
  return null}};
/* ---- ayarlar kutuları ---- */
window.PWA_BOXES=()=>{const k=getKeys();return '<div class="box" id="acbox"><h3>Hesap ve eşitleme</h3><p class="hint" style="margin:0" id="acst">Kontrol ediliyor…</p><div class="row" id="acbtns"></div>'+
  '<details><summary class="hint">Firebase ayarı</summary><p class="hint">Firebase konsolundaki firebaseConfig kodunu yapıştır.</p><textarea id="fbcfg" rows="5" style="width:100%;font:inherit;font-size:.8rem;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--ink)">'+(cfg?JSON.stringify(cfg,null,1).replace(/</g,'&lt;'):'')+'</textarea><div class="row"><button class="btn sm" id="fbsave">Kaydet</button>'+(cfg&&!FB_EMBED?'<button class="btn sm" id="fbclear">Kaldır</button>':'')+'</div></details></div>'+
  '<div class="box" id="aibox"><h3>Yapay zekâ</h3><p class="hint" style="margin:0">Karne ve kitap içindekileri okumak için kullanılır. Anahtarlar sadece bu cihazda saklanır. Sırayla denenir: biri kotasını doldurursa ya da hata verirse sıradakine geçilir.</p>'+
  PROV.map(([p,n],i)=>'<label class="aik"><span>'+(i+1)+'. '+n+(p==='openai'?' <small>(ücretli)</small>':'')+'</span><input type="password" autocomplete="off" data-aik="'+p+'" value="'+(k[p]||'').replace(/"/g,'&quot;')+'" placeholder="API anahtarı"><button class="btn sm" data-ait="'+p+'">Test</button><small class="hint" data-aires="'+p+'"></small></label>').join('')+
  '<details><summary class="hint">Model seçimi (isteğe bağlı)</summary><p class="hint">Boş bırakırsan en iyi ücretsiz model otomatik seçilir.</p>'+PROV.map(([p,n])=>'<label class="aik"><span>'+n+' modeli</span><input type="text" data-aim="'+p+'Model" value="'+(k[p+'Model']||'').replace(/"/g,'&quot;')+'" placeholder="otomatik"></label>').join('')+'</details></div>'};
window.PWA_WIRE=()=>{
  const st=$('acst'),bt=$('acbtns');
  if(!cfg){st.textContent='Eşitleme kapalı: veriler sadece bu cihazda. Açmak için aşağıya Firebase ayarını yapıştır.'}
  else fb().then(f=>{if(!f){st.textContent='Firebase\'e bağlanılamadı (internet yok ya da ayar hatalı). Veriler bu cihazda saklanıyor.';return}
    if(f.user){st.textContent='Giriş yapıldı: '+(f.user.email||'')+' · tablet ve telefon eşitleniyor.';bt.innerHTML='<button class="btn sm" id="fbout">Çıkış yap</button>';$('fbout').onclick=()=>FBLOGOUT()}
    else{st.textContent='Eşitleme için Google hesabınla giriş yap (iki cihazda da aynı hesap).';bt.innerHTML='<button class="btn sm primary" id="fbin">Google ile giriş yap</button>';$('fbin').onclick=()=>FBLOGIN().catch(e=>toast('Giriş olmadı: '+(e.code||e.message)))}});
  $('fbsave').onclick=()=>{let t=$('fbcfg').value.trim();if(!t)return;try{t=t.replace(/^[^{]*/,'').replace(/;?\s*$/,'');const o=Function('return ('+t+')')();if(!o.apiKey||!o.projectId)throw 0;FBSET(o)}catch(e){toast('Bu bir firebaseConfig değil')}};
  if($('fbclear'))$('fbclear').onclick=()=>FBSET(null);
  document.querySelectorAll('[data-aik],[data-aim]').forEach(i=>i.onchange=()=>{const k=getKeys();k[i.dataset.aik||i.dataset.aim]=i.value.trim();AISET(k);AI.limits().then(l=>{window.SLIM_SET&&SLIM_SET(l)});toast('Kaydedildi')});
  document.querySelectorAll('[data-ait]').forEach(b=>b.onclick=async()=>{const p=b.dataset.ait,o=document.querySelector('[data-aires="'+p+'"]');o.textContent='deneniyor…';o.textContent=await AI.test(p)});
};
})();
