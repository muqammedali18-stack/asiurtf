// ===================== SORULAR (kitaptaki bilgilere dayanır) =====================
// Ara sorular: animasyonda ilgili sahneden sonra çıkar.
const QUIZ = {
  q_terlik: { q: 'Salim\'in terlikleri ne renkti?', o: ['Mavi', 'Kırmızı', 'Sarı'], a: 0, exp: 'Salim\'in terlikleri maviydi. Koltuğun önünde, yerde duruyordu.' },
  q_borek: { q: 'Mustafa en çok hangi yiyeceği seviyor?', o: ['Börek', 'Çorba', 'Balık'], a: 0, exp: 'Mustafa böreğe bayılır! Ispanaklı, patatesli, peynirli... Hepsini sever.' },
  q_belge: { q: 'Salim\'in babası hangi belgeyi istemişti?', o: ['Karne', 'İkametgâh belgesi', 'Kütüphane kartı'], a: 1, exp: 'Babası ikametgâh belgesi istemişti. Annesi bu belge için nüfus müdürlüğüne gidecekti.' },
  q_yazici: { q: 'Salim belgeyi kâğıda nasıl çıkardı?', o: ['Elle yazarak', 'Yazıcıdan çıktı alarak', 'Fotoğrafını çizerek'], a: 1, exp: 'Salim belgeyi tabletten buldu ve yazıcıdan çıktı aldı. Böylece annesinin nüfus müdürlüğüne gitmesine gerek kalmadı.' },
  q_korebe: { q: 'Çocuklar ertesi gün hangi oyunu oynamaya karar verdi?', o: ['Saklambaç', 'Körebe', 'Futbol'], a: 1, exp: 'Ertesi gün körebe oynamaya karar verdiler. Sinem bu haberi Salim\'e verdi.' },
  q_saat: { q: 'Mustafa sabah kapıya geldiğinde saat kaçtı?', o: ['Saat 7', 'Saat 10', 'Saat 12'], a: 1, exp: 'Sabah kapıyı Mustafa çaldı ve saat 10 olmuştu.' },
  q_kisi: { q: 'Salim\'in grubu kaç kişiydi? Diğer grup kaç kişiydi?', o: ['Salim\'in grubu 7, diğer grup 5', 'Salim\'in grubu 5, diğer grup 7', 'İki grup da 6'], a: 0, exp: 'Salim\'in grubu 7 kişi, diğer grup 5 kişiydi.' },
  q_66: { q: 'Oylama neden 6\'ya 6 berabere bitti?', o: ['Salim oy vermeyi unuttu', 'Mustafa oy hakkını, yemeğini paylaşan diğer grubun Mustafa\'sına verdi', 'Yağmur yağdı, oylama yarım kaldı'], a: 1, exp: 'Diğer grubun Mustafa\'sı yemeklerini bizim Mustafa ile paylaştı. Bizim Mustafa da oy hakkını ona verdi. 7\'den 1 eksilince 6, 5\'e 1 eklenince 6 oldu.' },
  q_turgut: { q: 'Turgut sonunda nasıl davrandı?', o: ['Kızıp eve gitti', 'Anlayışlı davrandı, körebe oynamayı kabul etti', 'Oyunu bozdu'], a: 1, exp: 'Turgut anlayışlı bir çocuktu. “Bir oyun, sıfır oyundan iyidir.” diyerek körebe oynamayı kabul etti.' },
  q_ebe: { q: 'Ebe nasıl belirlendi ve ilk ebe kim oldu?', o: ['Sayışmayla belirlendi, ilk ebe Salim oldu', 'Kura çekildi, ilk ebe Turgut oldu', 'Bir büyük seçti, ilk ebe Sinem oldu'], a: 0, exp: 'Herkes sıraya geçti, ebe sayışmayla belirlendi. İlk ebe Salim oldu.' },
  q_goz: { q: 'Salim\'in gözlerini kim bağladı?', o: ['Sinem', 'Turgut', 'Mustafa'], a: 1, exp: 'Salim\'in gözlerini bağlama görevi Turgut\'a düştü.' },
  q_tur: { q: 'Gözleri bağlanan Salim\'i kaç tur döndürdüler?', o: ['1 tur', '3 tur', '5 tur'], a: 1, exp: 'Salim\'i kendi etrafında üç tur döndürüp bıraktılar.' },
  q_gonca: { q: 'Salim küçük ağacı kim sandı?', o: ['Gonca', 'Arzu', 'Hasan'], a: 0, exp: 'Salim “Yakaladım seni Gonca!” dedi ama yakaladığı şey küçük bir ağaçtı.' },
  q_gun: { q: 'Gün boyunca ebe kim kaldı?', o: ['Turgut', 'Salim', 'Herkes sırayla ebe oldu'], a: 1, exp: 'Salim yakaladığı kişilerin kim olduğunu bilemedi. Bu yüzden gün boyunca ebe kaldı.' },
  q_ana: { q: 'Bu kitabın ana fikri hangisidir?', o: ['Oyunda her zaman kazanmak en önemli şeydir.', 'Teknolojiyi doğru kullanmak faydalıdır; birlikte oynamak, ortak karar vermek ve sorunları birlikte çözmek önemlidir.', 'Tablet sadece oyun oynamak için kullanılır.'], a: 1, exp: 'Tablet sadece oyun için değildir. Ayrıca arkadaşlarla birlikte oynamak, ortak karar vermek ve sorunları birlikte çözmek çok değerlidir.' },
};

// Final sınavı: 10 çoktan seçmeli + 5 doğru-yanlış + 5 boşluk doldurma = 20 soru x 5 puan
const EXAM = {
  mc: [
    { q: 'Salim\'in terlikleri ne renkti?', o: ['Yeşil', 'Mavi', 'Kırmızı'], a: 1, exp: 'Salim\'in terlikleri maviydi.' },
    { q: 'Mustafa en çok hangi yiyeceği sever?', o: ['Börek', 'Pizza', 'Dondurma'], a: 0, exp: 'Mustafa böreği çok sever: ıspanaklı, patatesli, peynirli...' },
    { q: 'Salim\'in babası hangi belgeyi istemişti?', o: ['Karne', 'Pasaport', 'İkametgâh belgesi'], a: 2, exp: 'Babası ikametgâh belgesi istemişti.' },
    { q: 'Annesi belgeyi almak için nereye gitmeyi düşünüyordu?', o: ['Postaneye', 'Nüfus müdürlüğüne', 'Okula'], a: 1, exp: 'Annesi nüfus müdürlüğüne gitmeyi düşünüyordu. Salim tabletle yardım edince gitmesine gerek kalmadı.' },
    { q: 'Mustafa sabah geldiğinde saat kaçtı?', o: ['9', '10', '11'], a: 1, exp: 'Mustafa geldiğinde saat 10 olmuştu.' },
    { q: 'Salim\'in grubu kaç kişiydi?', o: ['5', '6', '7'], a: 2, exp: 'Salim\'in grubu 7 kişiydi. Diğer grup 5 kişiydi.' },
    { q: 'Oylama neden 6\'ya 6 berabere bitti?', o: ['Herkes oy vermeyi unuttu', 'Mustafa, yemeğini paylaşan diğer Mustafa\'ya oy hakkını verdi', 'Turgut iki kez oy verdi'], a: 1, exp: 'Bizim Mustafa oy hakkını, yemeklerini paylaşan diğer grubun Mustafa\'sına verdi. Böylece iki taraf da 6 oldu.' },
    { q: '“Bir oyun, sıfır oyundan iyidir.” diyerek anlayışlı davranan kimdi?', o: ['Turgut', 'Nazım', 'Kâzım'], a: 0, exp: 'Anlayışlı davranan Turgut\'tu. Körebe oynamayı kabul etti.' },
    { q: 'Salim gözleri bağlıyken küçük ağacı kim sandı?', o: ['Arzu', 'Gonca', 'Sinem'], a: 1, exp: 'Salim “Yakaladım seni Gonca!” dedi ama yakaladığı şey küçük bir ağaçtı.' },
    { q: 'Kitabın ana fikri hangisidir?', o: ['Tablet sadece oyun içindir.', 'Oyunda kazanmak her şeydir.', 'Teknolojiyi doğru kullanmak faydalıdır; birlikte oynamak ve sorunları birlikte çözmek önemlidir.'], a: 2, exp: 'Tablet sadece oyun için değildir. Birlikte oynamak, ortak karar vermek ve sorunları birlikte çözmek önemlidir.' },
  ],
  tf: [
    { q: 'Sabah erkenden kapıyı çalan kişi Mustafa\'ydı.', a: true, exp: 'Doğru. Sabah kapıyı Mustafa çaldı.' },
    { q: 'Diğer grup 7 kişiydi.', a: false, exp: 'Yanlış. Diğer grup 5 kişiydi. 7 kişi olan Salim\'in grubuydu.' },
    { q: 'Ebe sayışmayla belirlendi ve ilk ebe Salim oldu.', a: true, exp: 'Doğru. Herkes sıraya geçti, sayışma yapıldı ve ilk ebe Salim oldu.' },
    { q: 'Salim\'in gözlerini Sinem bağladı.', a: false, exp: 'Yanlış. Salim\'in gözlerini Turgut bağladı.' },
    { q: 'Salim gün boyunca ebe kaldı.', a: true, exp: 'Doğru. Salim kimseyi doğru tahmin edemedi ve günün tek ebesi oldu.' },
  ],
  fb: [
    { q: 'Salim, ikametgâh belgesini ____ ile kâğıda çıkardı.', ans: ['yazıcı', 'yazıcıdan', 'yazıcıyla'], show: 'yazıcı', exp: 'Salim belgeyi yazıcıdan çıktı aldı.' },
    { q: 'Çocuklar parkta ____ oynamaya karar verdi.', ans: ['körebe'], show: 'körebe', exp: 'Çocuklar körebe oynadı.' },
    { q: 'Gözleri bağlanan Salim\'i ____ tur döndürdüler.', ans: ['üç', '3'], show: 'üç', exp: 'Salim\'i üç tur döndürdüler.' },
    { q: 'Bir gün önce oynanan oyun mendil ____ idi.', ans: ['kapmaca'], show: 'kapmaca', exp: 'Bir gün önce mendil kapmaca oynamışlardı ve oyun berabere bitmişti.' },
    { q: 'Salim, annesine ____ kullanarak yardım etti.', ans: ['tablet', 'tableti', 'tabletle', 'tablet\'i'], show: 'tablet', exp: 'Salim tableti kullanarak annesine yardım etti. Tablet sadece oyun için değil!' },
  ],
  bank: ['yazıcı', 'körebe', 'üç', 'kapmaca', 'tablet', 'saklambaç', 'beş', 'kalem'],
};
