// Müşterinin seçtiği @icon.perde paylaşımları, iletildiği sırayla (post = Instagram gönderi kodu). Video gönderilerinden kare alındı.
// Başlıklar paylaşım metni ve görselde görülene dayanır; konum ve müşteri bilgisi eklenmedi.
export const WORKS = [
  { img: 'is-00', w: 756, h: 945, post: 'DhI97VgDW5g', title: 'Zeytin yeşili denge', space: 'Salon', system: 'Velvet serisi, S pile fon ve tül · AI içeriği', alt: 'Krem oval koltuklu salonda iki yanda zeytin yeşili fon, ortada beyaz tül perde (Instagram bu paylaşımı AI içeriği olarak etiketliyor)' },
  { img: 'is-01', w: 720, h: 1280, post: 'DhQbeStNFVr', title: 'Ofiste jaluzi', space: 'Ofis', system: 'Ahşap jaluzi', alt: 'Ofis penceresinde koyu renkli ahşap jaluzi' },
  { img: 'is-02', w: 1080, h: 1920, post: 'Df7suK0xBqv', title: 'ICON dokunuşu sonrası', space: 'Salon', system: 'Jaluzi perde', alt: 'Bahçeye bakan salonda koyu renkli jaluzi perdeler' },
  { img: 'is-03', w: 1080, h: 1920, post: 'DdMeBLqMqlV', title: 'Sıradan değil, o bir ICON', space: 'Salon', system: 'Fon ve tül perde', alt: 'Geniş salonda iki yanda toplanmış bej fon ve ortada tül perde' },
  { img: 'is-04', w: 1280, h: 1280, post: 'DdKBH8WjHCB', title: 'Yemek ve oturma alanı', space: 'Salon', system: 'Rustik fon ve tül perde', alt: 'Yemek masalı salonda rustik borulu, bağlı fon perdeler ve tül' },
  { img: 'is-05', w: 1080, h: 1920, post: 'DdH2nuIs5Hj', title: 'Yumuşak pileler', space: 'Mutfak', system: 'Toplamalı tül perde', alt: 'Mutfak kapısında tavandan zemine, yana toplanmış pileli perde' },
  { img: 'is-06', w: 1080, h: 1920, post: 'DXZ3N_5jBf2', title: 'Eğimli pencere', space: 'Çatı katı', system: 'Özel ölçü tül perde', alt: 'Ahşap çatı altında üçgen forma göre dikilmiş beyaz tül perde' },
  { img: 'is-07', w: 1280, h: 1279, post: 'DYAvaBOjLVd', title: 'Toplantı odası', space: 'Ofis', system: 'Dikey stor perde', alt: 'Toplantı masasının arkasındaki geniş pencerede dikey stor perde' },
  { img: 'is-08', w: 1080, h: 1920, post: 'DU_SdTeDJDA', title: 'Tek sistemde üçü', space: 'Yatak odası', system: 'Tül, güneşlik ve fon · dikey perde', alt: 'Yatak odasında tül, güneşlik ve fonu birleştiren dikey perde' },
  { img: 'is-09', w: 720, h: 1280, post: 'DVJIwQyjN6A', title: 'Kadife fon', space: 'Salon', system: 'Büzgülü rustik model', alt: 'Kristal avizeli salonda lacivert-siyah kadife fon ve tül perde' },
  { img: 'is-10', w: 720, h: 1280, post: 'DU9Gi_HjBPy', title: 'Dekoratif ray', space: 'Salon', system: 'S pile tül perde', alt: 'Krem koltuğun arkasında dekoratif rayda S pile tül perde' },
  { img: 'is-11', w: 1080, h: 1920, post: 'DTqXS79DJ8U', title: 'Her detay yerinde', space: 'Salon', system: 'Tül perde', alt: 'Oturma grubunun arkasında geniş pencereyi kaplayan dalgalı tül perde' },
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
