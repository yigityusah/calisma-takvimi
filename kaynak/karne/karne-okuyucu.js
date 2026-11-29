/* ---------- karne PDF'i: metin katmanından okuma (yapay zekâsız) ---------- */
const trl=s=>String(s||'').replace(/\u0000/g,'').replace(/[’`´]/g,"'").replace(/…/g,'').toLocaleLowerCase('tr').replace(/\s+/g,' ').trim();
/* karnedeki konu adı -> uygulamadaki konu (gruba göre). Sıra önemli: özel kurallar genelden önce. */
const KMAP={
'TYT Türkçe':[[/fiilimsi|eylemsi|isim-?fiil|sıfat-?fiil|zarf-?fiil/,'Fiilimsi (Eylemsi)'],[/parag|düşünce akış|ana düşünce|yardımcı düşünce|anlatım biçim|düşünceyi geliştir|metin/,'Paragraf'],
  [/noktalama/,'Noktalama İşaretleri'],[/yazım|bitişik|birleşik|ayrı yazıl|büyük harf|kısaltma/,'Yazım Kuralları'],[/ses bilgi|ses olay|ünlü|ünsüz|hece/,'Ses Bilgisi'],[/anlatım bozuk/,'Anlatım Bozukluğu'],
  [/öge|özne|yüklem|nesne|tümleç/,'Cümlenin Ögeleri'],[/cümle tür|cümle çeşit/,'Cümle Türleri'],[/sözcükte yapı|yapı bilgi|yapım ek|çekim ek|türemiş|kök/,'Sözcükte Yapı'],[/ek ?-?fiil/,'Ek Fiil'],[/çatı/,'Fiilde Çatı'],
  [/kip|fiilde anlam|zaman kayma/,'Fiilde Anlam ve Kip'],[/fiil/,'Fiilde Yapı'],[/edat|bağlaç|ünlem/,'Edat, Bağlaç, Ünlem'],[/zamir|adıl/,'Zamirler (Adıllar)'],[/zarf|belirteç/,'Zarflar (Belirteçler)'],
  [/tamlama/,'Tamlamalar'],[/sıfat|ön ad/,'Sıfatlar (Ön Adlar)'],[/isim|adlar|^ad$/,'İsimler (Adlar)'],[/cümlede anlam|cümle yorum|cümle tamamla|cümle anlam|anlam ilişki/,'Cümlede Anlam'],
  [/sözcükte anlam|söz öbe|deyim|atasöz|sözcük|kelime/,'Sözcükte Anlam']],
'TYT Matematik':[[/fonksiyon/,'Fonksiyonlar'],[/yaş prob/,'Yaş Problemleri'],[/işçi|havuz|iş prob/,'İşçi Problemleri'],[/hareket|hız prob|hız-zaman/,'Hız Problemleri'],
  [/yüzde|kar-?zarar|kâr|faiz|alışveriş|indirim/,'Yüzde Problemleri'],[/karışım/,'Karışım Problemleri'],[/merkezi eğilim|istatistik|veri|ortalama|medyan|standart sapma/,'Veri ve İstatistik'],
  [/grafik/,'Grafik Problemleri'],[/problem/,'Sayı ve Kesir Problemleri'],[/mutlak/,'Mutlak Değer'],[/eşitsizlik|aralık/,'Basit Eşitsizlikler'],
  [/birinci dereceden|1\. ?dereceden|denklem çöz|denklem kur/,'Birinci Dereceden Denklemler'],[/ikinci dereceden|2\. ?dereceden/,'2. Dereceden Denklemler'],[/üslü/,'Üslü Sayılar'],
  [/köklü|karekök/,'Köklü Sayılar'],[/çarpanlara|özdeşlik|cebirsel/,'Çarpanlara Ayırma'],[/basamak/,'Sayı Basamakları'],[/ebob|ekok/,'EBOB-EKOK'],[/bölme|bölünebil|asal çarpan|bölen/,'Bölme ve Bölünebilme'],
  [/rasyonel|ondalık|kesir/,'Rasyonel Sayılar'],[/oran/,'Oran-Orantı'],[/küme|kartezyen/,'Kümeler ve Kartezyen Çarpım'],[/önerme|mantık|niceleyici/,'Mantık'],
  [/permütasyon|kombinasyon|sayma/,'Permütasyon ve Kombinasyon'],[/binom/,'Binom'],[/olasılık/,'Olasılık'],[/polinom/,'Polinomlar'],[/karmaşık/,'Karmaşık Sayılar'],
  [/işlem yetene|temel kavram|tek.?çift|ardışık|asal sayı|faktöriyel|sayı küme|tam sayı|doğal sayı|pozitif|negatif|sayı doğrusu|işlem/,'Temel Kavramlar']],
'TYT-AYT Geometri':[[/noktanın anal/,'Noktanın Analitiği'],[/doğrunun anal/,'Doğrunun Analitiği'],[/çemberin anal|çember denklem/,'Çemberin Analitiği'],[/simetri|öteleme|dönme|dönüşüm/,'Dönüşümler (Simetri, Öteleme, Dönme)'],
  [/prizma|piramit|silindir|koni|küre|katı cisim|küp/,'Katı Cisimler'],[/çemberde açı|çevre açı|merkez açı/,'Çemberde Açı'],[/daire/,'Dairede Alan'],[/çember/,'Çemberde Uzunluk'],
  [/paralelkenar/,'Paralelkenar'],[/eşkenar dörtgen|deltoid/,'Eşkenar Dörtgen ve Deltoid'],[/dikdörtgen|kare/,'Dikdörtgen ve Kare'],[/yamuk/,'Yamuk'],[/çokgen/,'Çokgenler'],[/dörtgen/,'Dörtgenler'],
  [/açıortay|kenarortay/,'Açıortay ve Kenarortay'],[/benzerlik|eşlik/,'Üçgende Eşlik ve Benzerlik'],[/alan/,'Üçgende Alan'],[/açı-?kenar/,'Açı-Kenar Bağıntıları'],[/merkez/,'Üçgende Merkezler'],
  [/pisagor|dik üçgen|özel üçgen|öklid|trigonometri/,'Dik Üçgen ve Özel Üçgenler'],[/ikizkenar|eşkenar üçgen/,'İkizkenar ve Eşkenar Üçgen'],[/üçgende açı|üçgenin açı/,'Üçgende Açı'],
  [/açı|doğru/,'Temel Kavramlar ve Doğruda Açı'],[/analitik/,'Doğrunun Analitiği']],
'TYT Fizik':[[/kaldırma/,'Kaldırma Kuvveti'],[/elektrostatik|yüklen|yük dağıl|elektroskop/,'Elektrostatik'],[/elektri|devre|akım|direnç|ohm|lamba|üreteç/,'Elektrik Akımı ve Devreler'],
  [/manyet|mıknatıs/,'Manyetizma'],[/basınç/,'Basınç'],[/gölge|aydınlanma|ışık şiddet/,'Optik: Aydınlanma ve Gölge'],[/ayna/,'Optik: Düzlem ve Küresel Aynalar'],[/kırılma/,'Optik: Işığın Kırılması'],
  [/mercek/,'Optik: Mercekler'],[/prizma|renk/,'Optik: Prizma ve Renkler'],[/su dalga/,'Su Dalgaları'],[/ses|deprem/,'Ses ve Deprem Dalgaları'],[/dalga/,'Dalgalar ve Yay Dalgaları'],
  [/genleşme/,'Genleşme'],[/ısı|sıcaklık|hal değiş/,'Isı ve Sıcaklık'],[/(^|[\s-])iş([\s,-]|$)|güç|enerji|verim/,'İş, Güç ve Enerji'],[/sürtünme|kuvvet|newton|dinamik|denge/,'Kuvvet ve Newton Yasaları'],
  [/hareket|hız|ivme|konum|yer değiştir/,'Hareket'],[/madde|özkütle|yoğunluk|dayanıklılık|yapışma|kohezyon|adezyon|kılcal|yüzey gerilim/,'Madde ve Özellikleri'],[/fizik bilim|fiziğin|birim|ölçme/,'Fizik Bilimine Giriş']],
'TYT Kimya':[[/temel kanun/,'Kimyanın Temel Kanunları'],[/\bmol\b|mol kavram/,'Mol Kavramı'],[/hesaplama/,'Kimyasal Hesaplamalar'],[/tepkime/,'Kimyasal Tepkimeler'],[/asit|baz|tuz|\bph\b/,'Asitler, Bazlar ve Tuzlar'],
  [/çözelti|çözün|karışım|ayırma|derişim/,'Karışımlar'],[/bağ|etkileşim|molekül|van der|iyonik|kovalent|metalik/,'Kimyasal Türler Arası Etkileşimler'],[/atom|periyodik|elektron|izotop/,'Atom ve Periyodik Sistem'],
  [/hal|gaz|katı|sıvı|plazma|buhar/,'Maddenin Halleri'],[/doğa|su ve hayat|çevre/,'Doğa ve Kimya'],[/her yerde|temizlik|polimer|kozmetik|ilaç|gıda|deterjan|sabun/,'Kimya Her Yerde'],
  [/kimya/,'Kimya Bilimi']],
'TYT Biyoloji':[[/madde geç|zarından|difüzyon|osmoz|ozmoz|endositoz|ekzositoz|aktif taşıma/,'Madde Geçişleri'],[/ortak özellik/,'Canlıların Ortak Özellikleri'],
  [/çevre sorun|biyoçeşitlilik|küresel|kirlilik|nesli/,'Güncel Çevre Sorunları'],[/kalıtım|soy ?ağa[cç]|genetik|mendel|eşeye bağlı|kan grub|çaprazlama/,'Kalıtım'],[/enzim|bileşen|karbonhidrat|protein|(^|\s)yağ|lipit|vitamin|nükleik|dna|rna|atp|su ve mineral|inorganik|organik/,'Canlıların Temel Bileşenleri'],
  [/sınıflandır|çeşitlilik|alem|âlem|bakteri|arke|protist|mantar/,'Canlıların Sınıflandırılması'],[/mitoz|mayoz|bölünme/,'Hücre Bölünmeleri'],[/üreme|döllenme/,'Üreme'],
  [/kalıtım|soy ?ağa[cç]|genetik|mendel|eşeye bağlı|kan grub|çaprazlama/,'Kalıtım'],[/ekosistem|enerji akış|besin zincir|madde döngü|azot|karbon döngü/,'Ekosistem Ekolojisi'],[/hücre|organel|zar/,'Hücre ve Organeller']],
'TYT Tarih':[[/tarih ve zaman|takvim|tarih bilim/,'Tarih ve Zaman'],[/milli mücadele|kurtuluş savaş|kongre|cephe/,'Milli Mücadele'],[/atatürk|inkılap|cumhuriyet/,'Atatürkçülük ve Türk İnkılabı'],
  [/xx\. yüzyıl başı|trablusgarp|balkan savaş|birinci dünya|i\. dünya/,'XX. Yüzyıl Başlarında Osmanlı ve Dünya'],[/gündelik hayat/,'XIX-XX. Yüzyılda Değişen Gündelik Hayat'],[/sermaye|emek|sanayi/,'Sermaye ve Emek'],
  [/devrimler çağ|ıslahat|tanzimat|meşrutiyet|ihtilal|devlet-toplum/,'Devrimler Çağında Devlet-Toplum İlişkileri'],[/denge strateji|1774/,'Uluslararası İlişkilerde Denge Stratejisi (1774-1914)'],
  [/değişim çağ|avrupa|rönesans|reform|coğrafi keşif/,'Değişim Çağında Avrupa ve Osmanlı'],[/dünya gücü|fetih|fethi/,'Dünya Gücü Osmanlı'],[/beylik|kuruluş/,'Beylikten Devlete Osmanlı'],
  [/osmanlı/,'Osmanlı Kültür ve Medeniyeti'],[/selçuklu/,'Türkiye Tarihi (Selçuklular)'],[/türk-?islam|karahanlı|gazneli/,'Türk-İslam Devletleri'],[/islam|hz\. muhammed|halife|emevi|abbasi/,'İslam Tarihi ve Uygarlığı'],
  [/ilk türk|hun|göktürk|uygur|orta asya/,'İlk Türk Devletleri'],[/ilk çağ|medeniyet|uygarlık|mezopotamya|anadolu uygar/,'İlk Çağ Medeniyetleri']],
'TYT Coğrafya':[[/doğa ve insan/,'Doğa ve İnsan'],[/şekli ve hareket|dünya'?nın şekli|hareketler|mevsim/,"Dünya'nın Şekli ve Hareketleri"],[/coğrafi konum|enlem|boylam|yerel saat/,'Coğrafi Konum'],
  [/harita|ölçek|izohips|projeksiyon/,'Harita Bilgisi'],[/iç kuvvet|levha|volkan|yer'?in yapı|tektonik/,"Yer'in Yapısı ve İç Kuvvetler"],[/dış kuvvet|erozyon|akarsu|karstik|buzul|aşındırma/,'Dış Kuvvetler'],
  [/türkiye'?nin yer şekil/,"Türkiye'nin Yer Şekilleri"],[/türkiye'?nin iklim/,"Türkiye'nin İklimi"],[/iklim tip|iklim/,'İklim Tipleri'],[/atmosfer|sıcaklık/,'Atmosfer ve Sıcaklık'],[/basınç|rüzgâr|rüzgar/,'Basınç ve Rüzgârlar'],
  [/nem|yağış/,'Nem ve Yağış'],[/toprak|bitki örtü|su kaynak|göl/,'Su, Toprak ve Bitki Örtüsü'],[/göç/,'Göç'],[/nüfus|yerleşme|yerleşim/,'Nüfus ve Yerleşme'],
  [/ekonomik|tarım|sanayi|enerji kaynak|turizm|madenler/,'Ekonomik Faaliyetler'],[/ulaşım/,'Uluslararası Ulaşım Hatları'],[/afet|deprem|sel\b|heyelan/,'Doğal Afetler'],[/çevre/,'Çevre ve Toplum'],[/bölge|ülke/,'Bölgeler ve Ülkeler']],
'TYT Felsefe':[[/bilgi felsefe|epistemoloji/,'Bilgi Felsefesi'],[/varlık/,'Varlık Felsefesi'],[/ahlak/,'Ahlak Felsefesi'],[/sanat|estetik/,'Sanat Felsefesi'],[/din felsefe/,'Din Felsefesi'],
  [/siyaset/,'Siyaset Felsefesi'],[/bilim felsefe/,'Bilim Felsefesi'],[/ilk çağ|orta ?çağ|rönesans|yüzyıl|felsefe tarih|aydınlanma/,'Felsefe Tarihi (İlk Çağ – 20. Yüzyıl)'],[/felsef/,'Felsefenin Konusu ve Alanı']],
'TYT Din Kültürü':[[/tasavvuf/,'İslam Düşüncesinde Tasavvufi Yorumlar'],[/mezhep|yorum/,'İslam Düşüncesinde Yorumlar ve Mezhepler'],[/ibadet/,'İslam ve İbadet'],[/inanç|iman/,'Bilgi ve İnanç'],
  [/allah/,'Allah-İnsan İlişkisi'],[/hz\.? muhammed|peygamber|siyer/,'Hz. Muhammed (s.a.v.)'],[/vahiy|akıl/,'Vahiy ve Akıl'],[/anadolu/,"Anadolu'da İslam"],[/hint|çin|budizm|hinduizm/,'Hint ve Çin Dinleri'],
  [/güncel/,'Güncel Dini Meseleler'],[/ahlak|değer|gençlik/,'Gençlik ve Değerler'],[/bilim|kültür|medeniyet|sanat/,'Din, Kültür ve Medeniyet'],[/islam|din/,'Din ve İslam']],
'AYT Matematik':[[/polinom/,'Polinomlar'],[/karmaşık/,'Karmaşık Sayılar'],[/parabol/,'Parabol'],[/ikinci dereceden|2\. ?dereceden/,'2. Dereceden Denklemler'],[/eşitsizlik/,'Eşitsizlikler'],
  [/trigonometri|sinüs|kosinüs|tanjant/,'Trigonometri'],[/logaritma|üstel/,'Logaritma'],[/dizi/,'Diziler'],[/limit|süreklilik/,'Limit ve Süreklilik'],[/türev/,'Türev'],[/integral/,'İntegral'],
  [/binom/,'Binom'],[/olasılık/,'Olasılık'],[/permütasyon|kombinasyon|sayma/,'Permütasyon ve Kombinasyon'],[/fonksiyon/,'Fonksiyonlar']],
'AYT Fizik':[[/vektör/,'Vektörler'],[/bağıl/,'Bağıl Hareket'],[/atış/,'Atışlar'],[/itme|momentum(?!.*açısal)/,'İtme ve Çizgisel Momentum'],[/tork|denge/,'Tork ve Denge'],[/kütle merkez|ağırlık merkez/,'Kütle ve Ağırlık Merkezi'],
  [/basit makine/,'Basit Makineler'],[/sığa|kondansatör|düzgün elektrik/,'Düzgün Elektrik Alan ve Sığaçlar'],[/potansiyel/,'Elektriksel Potansiyel'],[/elektrik alan|elektriksel kuvvet|coulomb/,'Elektriksel Kuvvet ve Alan'],
  [/indüksiyon|öz ?indüksiyon/,'İndüksiyon'],[/alternatif|transformatör/,'Alternatif Akım ve Transformatörler'],[/manyetik/,'Manyetik Alan ve Manyetik Kuvvet'],[/çembersel/,'Düzgün Çembersel Hareket'],
  [/açısal|dönerek|yuvarlanma/,'Dönerek Öteleme ve Açısal Momentum'],[/kütle çekim|kepler/,'Kütle Çekim ve Kepler Yasaları'],[/harmonik/,'Basit Harmonik Hareket'],[/elektromanyetik dalga/,'Elektromanyetik Dalgalar'],
  [/dalga|girişim|kırınım|doppler/,'Dalga Mekaniği'],[/atom model|atom kuram/,'Atom Modelleri'],[/büyük patlama|parçacık|kuark/,'Büyük Patlama ve Atom Altı Parçacıklar'],[/radyoaktiv|çekirdek/,'Radyoaktivite'],
  [/görelilik/,'Özel Görelilik'],[/siyah cisim/,'Siyah Cisim Işıması'],[/fotoelektrik/,'Fotoelektrik Olayı'],[/compton|de broglie/,'Compton Saçılması ve De Broglie'],[/teknoloji|uygulama/,"Modern Fiziğin Teknolojideki Uygulamaları"],
  [/newton|kuvvet/,"Newton'ın Hareket Yasaları"],[/sabit ivme|serbest düşme|ivmeli/,'Bir Boyutta Sabit İvmeli Hareket'],[/enerji|iş|güç/,'Enerji ve Hareket']],
'AYT Kimya':[[/modern atom|kuantum|orbital|periyodik/,'Modern Atom Teorisi'],[/gaz/,'Gazlar'],[/çözünürlük denge|kçç/,'Çözünürlük Dengesi'],[/asit|baz|\bph\b|tampon|titrasyon/,'Asit-Baz Dengesi'],
  [/denge/,'Kimyasal Denge'],[/hız/,'Kimyasal Tepkimelerde Hız'],[/enerji kaynak|nanoteknoloji|yakıt/,'Enerji Kaynakları ve Bilimsel Gelişmeler'],[/entalpi|enerji|ısı/,'Kimyasal Tepkimelerde Enerji'],
  [/elektrokimya|pil|elektroliz|redoks|indirgen|yükseltgen|elektrik/,'Kimya ve Elektrik'],[/çözelti|çözünürlük|derişim|koligatif/,'Sıvı Çözeltiler ve Çözünürlük'],[/hidrokarbon|alkan|alken|alkin|aromatik/,'Hidrokarbonlar'],
  [/fonksiyonel|alkol|eter|aldehit|keton|karboksil|ester|amin/,'Fonksiyonel Gruplar'],[/karbon|hibrit|organik/,'Karbon Kimyasına Giriş'],[/\bmol\b|hesaplama/,'Mol ve Kimyasal Hesaplamalar']],
'AYT Biyoloji':[[/sinir/,'Sinir Sistemi'],[/endokrin|hormon/,'Endokrin Sistem'],[/duyu|göz|kulak/,'Duyu Organları'],[/destek|hareket|kas|iskelet/,'Destek ve Hareket Sistemi'],[/sindirim/,'Sindirim Sistemi'],
  [/bağışıklık/,'Bağışıklık Sistemi'],[/dolaşım|kalp|kan/,'Dolaşım Sistemi'],[/solunum sistem/,'Solunum Sistemi'],[/boşaltım|üriner|böbrek/,'Boşaltım Sistemi'],[/üreme|embriyo/,'Üreme Sistemi ve Embriyonik Gelişim'],
  [/komünite|popülasyon/,'Komünite ve Popülasyon Ekolojisi'],[/genden|protein sentez|dna|rna|gen/,'Genden Proteine'],[/fotosentez|kemosentez|hücresel solunum|enerji dönüşüm|fermantasyon|solunum/,'Canlılarda Enerji Dönüşümleri'],
  [/bitki/,'Bitki Biyolojisi'],[/çevre/,'Canlılar ve Çevre']]};
const LIG=['ti','tı','fi','fı','ft','tt','ff','fl',''];
const ligs=s=>/\u0000/.test(s)?LIG.map(r=>String(s).replace(/\u0000/g,r)):[String(s||'')];
function kmap(g,name){const L=KMAP[g];if(!L||!name)return null;for(const v of ligs(name)){const t=trl(v);if(!t)continue;for(const [re,k] of L)if(re.test(t))return k}return null}
/* PDF sayfalarındaki metin parçalarını satırlara topla */
function pdfLines(items,tol){tol=tol||2.5;const rows=[];[...items].sort((a,b)=>b.y-a.y||a.x-b.x).forEach(it=>{let r=rows.find(r=>Math.abs(r.y-it.y)<=tol);if(!r){r={y:it.y,its:[]};rows.push(r)}r.its.push(it)});
  rows.forEach(r=>r.its.sort((a,b)=>a.x-b.x));return rows.sort((a,b)=>b.y-a.y)}
const joinIts=a=>a.reduce((t,i,k)=>t+(k&&i.x-(a[k-1].x+(a[k-1].w||0))>1.5?' ':'')+i.s,'').replace(/\s+/g,' ').trim();
const isNum=s=>/^\d+([.,]\d+)?$/.test(s);
const cx=it=>it.x+(it.w||0)/2;
const DERS_ALIAS={'türkçe':'Türkçe','tyt-türkçe':'Türkçe','matematik':'Matematik','temel matematik':'Matematik','geometri':'Geometri','tarih':'Tarih','coğrafya':'Coğrafya','felsefe':'Felsefe',
  'din kültürü':'Din Kültürü','din kültürü ve ahlak bilgisi':'Din Kültürü','fizik':'Fizik','kimya':'Kimya','biyoloji':'Biyoloji'};
const GRP={TYT:{'Türkçe':'TYT Türkçe','Matematik':'TYT Matematik','Geometri':'TYT-AYT Geometri','Tarih':'TYT Tarih','Coğrafya':'TYT Coğrafya','Felsefe':'TYT Felsefe','Din Kültürü':'TYT Din Kültürü','Fizik':'TYT Fizik','Kimya':'TYT Kimya','Biyoloji':'TYT Biyoloji'},
  AYT:{'Matematik':'AYT Matematik','Geometri':'TYT-AYT Geometri','Fizik':'AYT Fizik','Kimya':'AYT Kimya','Biyoloji':'AYT Biyoloji'}};
const dersOf=s=>{for(const v of ligs(s)){const t=trl(v).replace(/^(tyt|ayt)[\s-]+/,'');if(DERS_ALIAS[t])return DERS_ALIAS[t]}return null};
const nTr=s=>+String(s).replace(',','.');
function titleTr(s){s=String(s||'').replace(/\u0000/g,'').trim();if(s!==s.toLocaleUpperCase('tr'))return s;
  return s.split(/\s+/).map(w=>/\d|^(TYT|AYT|YKS|LGS|KPSS|ÖSYM|MSÜ)\b/.test(w)?w:w.charAt(0)+w.slice(1).toLocaleLowerCase('tr')).join(' ')}
/* EDESİS biçimli karne (DERS ANALİZİ + KONU ANALİZİ). Başarısızsa null. */
function parseKarnePdf(pages){
  const all=pages.flatMap((p,pi)=>p.items.map(it=>({...it,p:pi,s:String(it.s).replace(/\u0000/g,'\u0000')}))),txt=all.map(i=>i.s).join(' ');
  const out={dersler:{},q:[],ad:'',kdate:'',exam:''};
  /* başlık bilgileri */
  pages.forEach((P,pi)=>pdfLines(P.items).forEach(r=>{const L=r.its.map(i=>i.s.trim());for(let i=0;i<L.length-1;i++){const k=trl(L[i]);
    if(k==='sınav adı'&&!out.ad)out.ad=L[i+1];if((k==='sınav tarihi'||k==='tarih')&&!out.kdate&&/^\d{1,2}[./]\d{1,2}[./]\d{4}$/.test(L[i+1]))out.kdate=L[i+1]}}));
  /* ders analizi tablosu */
  pages.forEach((P,pi)=>{const rows=pdfLines(P.items);let H=null;
    for(const r of rows){const ss=r.its.map(i=>trl(i.s));
      if(!H){if(ss.includes('soru')&&ss.includes('doğru')&&ss.includes('yanlış')&&ss.includes('boş')){H={};r.its.forEach(i=>{const k=trl(i.s);if(['soru','doğru','yanlış','boş','net'].includes(k))H[k]=cx(i)})}continue}
      const nums=r.its.filter(i=>isNum(i.s.trim())),name=r.its.filter(i=>!isNum(i.s.trim())&&cx(i)<H.soru-15).map(i=>i.s.trim()).join(' ');
      if(!nums.length){if(Object.keys(out.dersler).length)break;continue}
      if(!name)continue;const o={};nums.forEach(i=>{let best=null,bd=1e9;Object.entries(H).forEach(([k,x])=>{const d=Math.abs(cx(i)-x);if(d<bd){bd=d;best=k}});if(bd<22&&o[best]==null)o[best]=nTr(i.s.trim())});
      if(o.soru!=null)out.dersler[name]={soru:o.soru,d:o['doğru']||0,y:o['yanlış']||0,b:o['boş']||0,net:o.net};
      if(/^toplam$/i.test(trl(name)))break}});
  /* konu analizi: her sayfada "No Konu DC ÖC SO" başlıkları, sütun sütun */
  pages.forEach((P,pi)=>{const rows=pdfLines(P.items),hdr=rows.find(r=>{const ss=r.its.map(i=>trl(i.s));return ss.filter(s=>s==='no').length&&ss.includes('dc')&&ss.includes('öc')});if(!hdr)return;
    const Ns=hdr.its.filter(i=>trl(i.s)==='no').sort((a,b)=>a.x-b.x);
    Ns.forEach((N,bi)=>{const x0=N.x-6,x1=bi<Ns.length-1?Ns[bi+1].x-6:1e9,inB=i=>i.x>=x0&&i.x<x1,hs=hdr.its.filter(inB),h=k=>{const it=hs.find(i=>trl(i.s)===k);return it?cx(it):null};
      const DC=h('dc'),OC=h('öc'),SO=h('so');if(DC==null||OC==null)return;
      const its=P.items.filter(i=>inB(i)&&i.y<hdr.y-1),bl=pdfLines(its);let sec=null;
      bl.forEach(r=>{const f=r.its[0],t0=f.s.trim();
        if(/^\d{1,3}$/.test(t0)&&f.x<DC-20){const no=+t0,near=(x,re)=>{const c=r.its.filter(i=>i!==f&&re.test(i.s.trim())&&Math.abs(cx(i)-x)<7);return c.length?c[0].s.trim():''};
          const dc=near(DC,/^[A-EİI]$/),oc=near(OC,/^[A-E*]$/),so=SO!=null?near(SO,/^[+\-−]$/):'',konu=joinIts(r.its.filter(i=>i!==f&&i.x<DC-6));
          if(sec)out.q.push({sec,no,konu,dc,oc,so:so==='+'?'d':so?'y':oc?(oc===dc?'d':'y'):'b'})}
        else{const d=dersOf(joinIts(r.its));if(d)sec=d}})})});
  if(!out.q.length&&!Object.keys(out.dersler).length)return null;
  /* sınav türü */
  const ayt=/\bAYT\b/.test(txt)&&!/\bTYT\b/.test(out.ad)&&(Object.keys(out.dersler).some(k=>/^AYT/i.test(k))||/AYT/.test(out.ad));out.exam=ayt?'AYT':'TYT';
  return out}
/* ayrıştırılan karneyi uygulamanın deneme kaydına çevir */
function karneToDen(K){const ex=K.exam,G=GRP[ex],g={},un=[];
  const D=K.dersler,find=re=>Object.keys(D).find(k=>re.test(trl(k)));
  const put=(grp,r)=>{if(!grp||!r)return;g[grp]=g[grp]||{d:null,y:null,b:null,k:{}};Object.assign(g[grp],{d:r.d,y:r.y,b:r.b})};
  /* ders toplamları: TYT/AYT Matematik testi geometri dahil tek toplam; geometri grubuna yalnız konular yazılır */
  const mt=find(new RegExp('^'+ex.toLowerCase()+'[\\s-]+matematik$')),m=find(/^matematik$/),ge=find(/^geometri$/);
  if(mt)put(G['Matematik'],D[mt]);else if(m){const a=D[m],b2=ge?D[ge]:{d:0,y:0,b:0};put(G['Matematik'],{d:a.d+b2.d,y:a.y+b2.y,b:a.b+b2.b})}
  Object.keys(D).forEach(k=>{const d=dersOf(k);if(!d||d==='Matematik'||d==='Geometri')return;if(ex==='TYT'&&/^ayt/.test(trl(k)))return;put(G[d],D[k])});
  /* konu analizi: yanlış ve boşlar */
  const per={};K.q.forEach(q=>{const grp=G[q.sec];if(!grp)return;const p=per[grp]||(per[grp]={d:0,y:0,b:0});p[q.so]++;if(q.so==='d')return;
    const k=kmap(grp,q.konu);g[grp]=g[grp]||{d:null,y:null,b:null,k:{}};const key=k||'Diğer',a=g[grp].k[key]||(g[grp].k[key]=[0,0]);a[q.so==='y'?0:1]++;if(!k)un.push({grp,konu:q.konu.replace(/\u0000/g,'·'),so:q.so,no:q.no})});
  /* ders analizi yoksa soru sorudan say (matematik testi geometri dahil) */
  const pg=per['TYT-AYT Geometri'],pm=per[G['Matematik']];if(pg&&pm&&!mt&&!m)['d','y','b'].forEach(f=>pm[f]+=pg[f]);
  Object.entries(per).forEach(([grp,p])=>{if(grp==='TYT-AYT Geometri')return;if(g[grp]&&g[grp].d==null)Object.assign(g[grp],p)});
  if(g['TYT-AYT Geometri'])Object.assign(g['TYT-AYT Geometri'],{d:null,y:null,b:null});
  return {g,un}}
if(typeof module!=='undefined')module.exports={parseKarnePdf,karneToDen,kmap,titleTr,trl,KMAP};
