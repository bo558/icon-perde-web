// Fotoğraflar @icon.perde paylaşımlarından. Başlıklar yalnızca görselde görüleni anlatır; konum ve müşteri bilgisi eklenmedi.
export const PRODUCTS = [
  { key: 'jaluzi', name: 'Ahşap jaluzi', control: 'Lamel açısı', from: 0.58, to: 0.9, text: 'Lameller döndükçe güneş zemine çizgi çizgi düşer. Açıyı siz ayarlayın.' },
  { key: 'plise', name: 'Plise perde', control: 'Üst açıklık', from: 0, to: 0.62, text: 'Üstten ve alttan hareket eder. Gökyüzü açık kalırken içerisi korunur.' },
  { key: 'stor', name: 'Stor perde', control: 'İniş miktarı', from: 0.95, to: 0.4, text: 'Tek parça kumaş, yalın çizgi. Işığı ne kadar keseceği yüksekliğinde saklı.' },
  { key: 'zebra', name: 'Zebra perde', control: 'Şerit kaydırma', from: 1, to: 0, text: 'İki kat şerit birbirinin üstünde kayar; mahremiyet kademe kademe ayarlanır.' },
];

export const WORKS = [
  { img: 'is-kose', title: 'Köşe pencere', space: 'Salon', system: 'Tül ve fon perde', alt: 'Köşe pencereli salonda beyaz tül ve bej fon perde' },
  { img: 'is-salon', title: 'Oturma köşesi', space: 'Salon', system: 'Fon ve tül perde', alt: 'İki beyaz koltuğun arkasında kahverengi fon ve beyaz tül perde' },
  { img: 'is-plise', title: 'Cam balkon', space: 'Cam balkon', system: 'Plise perde', alt: 'Cam balkonun her bölmesine ayrı takılmış beyaz plise perdeler' },
  { img: 'is-spile', title: 'Bahçeye açılan kapı', space: 'Salon', system: 'S pile tül perde', alt: 'Bahçe kapısında S pileli tül perde' },
  { img: 'is-ofis', title: 'Toplantı odası', space: 'Ofis', system: 'Dikey perde', alt: 'Toplantı odasında geniş pencereye dikey perde' },
  { img: 'is-mutfak', title: 'Mutfak penceresi', space: 'Mutfak', system: 'Jaluzi perde', alt: 'Evye üstündeki mutfak penceresinde siyah jaluzi' },
];

export const CATALOG = [
  { key: 'jaluzi', name: 'Ahşap jaluzi', text: 'Doğal ahşap lameller, sıcak bir doku ve hassas ışık yönlendirmesi.', facts: [['Işık', 'Açıyla yönlendirilir'], ['Malzeme', 'Ahşap lamel'], ['Yer', 'Salon, çalışma odası']] },
  { key: 'plise', name: 'Plise perde', text: 'Cam ölçüsüne göre katlanan kumaş. Eğimli ve küçük pencerelerde de yer kaplamaz.', facts: [['Işık', 'Üstten veya alttan'], ['Malzeme', 'Pileli kumaş'], ['Yer', 'Cam balkon, mutfak']] },
  { key: 'stor', name: 'Stor perde', text: 'Sade bir yüzey. Geçirgen ve karartma kumaş seçenekleriyle.', facts: [['Işık', 'Kumaşa göre'], ['Malzeme', 'Tek parça kumaş'], ['Yer', 'Ofis, yatak odası']] },
  { key: 'zebra', name: 'Zebra perde', text: 'Opak ve tül şeritlerin kaymasıyla gün içinde esnek kullanım.', facts: [['Işık', 'Kademeli'], ['Malzeme', 'Çift kat şerit'], ['Yer', 'Salon, ofis']] },
  { key: 'dikey', name: 'Dikey perde', text: 'Dikey bantlar hem döner hem kenara toplanır. Geniş camlarda ışığı yandan yönlendirir.', facts: [['Işık', 'Bant açısıyla'], ['Malzeme', 'Dikey kumaş bant'], ['Yer', 'Ofis, geniş cam']] },
  { key: 'katlamali', name: 'Katlamalı perde', text: 'Kumaş yukarı çıkarken yatay katlar halinde toplanır; pencere içinde düzenli durur.', facts: [['Işık', 'Kumaşa göre'], ['Malzeme', 'Dokuma kumaş'], ['Yer', 'Mutfak, oturma odası']] },
  { key: 'rustik', name: 'Rustik ve aksesuar', text: 'Görünen ray, bağlar ve püsküller perdenin duruşunu tamamlar.', facts: [['Işık', 'Fonla birlikte'], ['Malzeme', 'Rustik boru ve bağ'], ['Yer', 'Salon']] },
  { key: 'tul', name: 'Tül ve fon', text: 'Mekâna yumuşaklık veren klasik ikili; pile sıklığı ölçüyle birlikte belirlenir.', facts: [['Işık', 'Süzer veya örter'], ['Malzeme', 'Dokuma kumaş'], ['Yer', 'Her oda']] },
];
