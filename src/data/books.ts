import { Book } from '../types';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    title: 'Laskar Pelangi',
    author: 'Andrea Hirata',
    category: 'Fiksi & Sastra',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-amber-700 to-amber-900',
    rating: 4.9,
    ratingCount: 1250,
    year: 2005,
    pageCount: 529,
    publisher: 'Bentang Pustaka',
    isbn: '978-979-3062-79-2',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 98,
    synopsis: 'Kisah inspiratif tentang sepuluh anak dari keluarga miskin di Pulau Belitung yang berjuang meraih pendidikan di sekolah Muhammadiyah yang terancam ditutup. Dipenuhi nilai persahabatan, ketabahan, dan indahnya bermimpi.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Sepuluh Anggota Baru',
        content: `Pagi itu, waktu baru menunjukkan pukul enam lewat sedikit, namun halaman SD Muhammadiyah Gantong sudah dipenuhi oleh kepasrahan. Pak Harfan dan Bu Mus berdiri cemas di depan pintu kelas yang hampir roboh.\n\nAturan dinas pendidikan kabupaten sangat jelas: jika murid baru yang mendaftar kurang dari sepuluh orang, maka sekolah tertua di Belitung ini harus ditutup resmi.\n\nSembilan anak telah duduk merapat di bangku-bangku kayu yang lapuk. Saya (Ikal), Lintang, Sahara, Mahar, Syahdan, A Kiong, Kucai, Borek, dan Trapani. Kami menghitung dengan cemas. Ibu-ibu kami menggenggam jemari kami erat-erat.\n\n"Sembilan orang... kurang satu lagi," bisik Bu Mus dengan suara bergetar.\n\nHingga pada menit-menit terakhir sebelum Pak Harfan memberikan pidato perpisahan, di ujung jalan setapak berdebu, muncul Harun beserta ibunya dengan langkah tertatih-tatih. Harun, seorang anak istimewa berusia lima belas tahun, menyelamatkan impian kami semua. Harun menjadi murid ke-10!`
      },
      {
        id: 2,
        title: 'Bab 2: Lintang sang Genius Pesisir',
        content: `Lintang tinggal di pesisir Tanjong Pandan, berjarak 80 kilometer dari sekolah. Setiap pagi, ia mengayuh sepeda tua milik ayahnya yang rantainya kerap putus dan bannya sering bocor melewati rawa-rawa buaya.\n\nNamun ketika Bu Mus memberikan soal matematika yang rumit di papan tulis, mata Lintang bersinar bagai bintang kejora. Ia mampu menyelesaikan persamaan matematika abstrak dengan cepat tanpa bantuan kalkulator.\n\n"Pendidikan bukan sekadar ijazah," kata Pak Harfan setiap sore. "Pendidikan adalah tentang memberi dan menyinari orang lain di sekitarmu."`
      },
      {
        id: 3,
        title: 'Bab 3: Pohon Filicium dan Seni Mahar',
        content: `Di bawah naungan pohon Filicium yang rimbun di halaman sekolah, Mahar memainkan lagu-lagu dengan radio transistor tua dan batu baterai bekas. Bakat seninya yang luar biasa mampu menyulap barang sederhana menjadi karya teater karnaval yang memukau seluruh kota Gantong.`
      }
    ]
  },
  {
    id: 'b2',
    title: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    category: 'Sejarah & Budaya',
    coverUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-amber-900 to-stone-900',
    rating: 4.8,
    ratingCount: 2100,
    year: 1980,
    pageCount: 535,
    publisher: 'Lentera Dipantara',
    isbn: '978-979-97312-3-4',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 96,
    synopsis: 'Novel monumental yang mengisahkan perjuangan Minke, seorang pemuda pribumi terpelajar di era kolonial Hindia Belanda. Lewat cintanya pada Annelies dan kekagumannya pada Nyai Ontosoroh, Minke belajar memahami arti kebebasan, keadilan, dan kesetaraan.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Panggilan di Wonokromo',
        content: `Minke, satu-satunya siswa pribumi di H.B.S. Surabaya, diajak oleh kawan sekolahnya, Robert Suurhof, mengunjungi sebuah perkebunan luas di Wonokromo.\n\nDi sanalah Minke bertemu dengan Nyai Ontosoroh (Sanikem), seorang wanita pribumi mandiri yang mengelola seluruh perusahaan pertanian dan perdagangan milik Herman Mellema dengan ketegasan luar biasa.\n\n"Berbagilah pengetahuanmu, Minke," tutur Nyai Ontosoroh dengan bahasa Belanda yang fasih. "Orang boleh pandai setinggi langit, tapi selama ia tidak menulis, ia akan hilang di dalam masyarakat dan dari sejarah."`
      },
      {
        id: 2,
        title: 'Bab 2: Bunga Penutup Abad',
        content: `Di veranda rumah Wonokromo yang megah, Minke terpana melihat keindahan dan kelembutan Annelies Mellema. Namun di balik kecantikan itu, tersimpan kisah perlakuan tak adil dari hukum kolonial yang mengancam hak-hak keluarga pribumi.`
      }
    ]
  },
  {
    id: 'b3',
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    category: 'Pengembangan Diri',
    coverUrl: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-blue-900 to-indigo-950',
    rating: 4.85,
    ratingCount: 3400,
    year: 2018,
    pageCount: 346,
    publisher: 'Penerbit Kompas',
    isbn: '978-602-4125-18-9',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 99,
    synopsis: 'Panduan praktis filsafat Stoisisme Yunani-Romawi kuno yang dikemas relevan untuk generasi modern. Membantu mengatasi kecemasan berlebih, emosi negatif, serta menemukan kedamaian mental di tengah ketidakpastian dunia.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Dikotomi Kendali (Control Dichotomy)',
        content: `Salah satu fondasi utama Filosofi Teras (Stoisisme) yang dikemukakan Epictetus adalah pemisahan hal-hal dalam hidup menjadi dua kategori utama:\n\n1. Hal-hal yang berada di bawah kendali kita secara penuh (Pikiran, persepsi, opini, tindakan, dan respons kita sendiri).\n2. Hal-hal yang TIDAK berada di bawah kendali kita (Tindakan orang lain, reputasi, cuaca, macet jalanan, hasil akhir, dan masa lalu/masa depan).\n\n"Kecemasan dan kepanikan timbul ketika kita menghabiskan energi emosional untuk mengendalikan hal-hal yang berada di luar kendali kita," tulis Henry Manampiring.\n\nKetika fokus dialihkan 100% pada respons dan prinsip internal kita sendiri, emosi negatif otomatis akan reda.`
      },
      {
        id: 2,
        title: 'Bab 2: Menyelaraskan Persepsi & S-T-A-R',
        content: `Prinsip STAR dalam mengelola emosi mendadak:\n- Stop (Berhenti sejenak ketika merasa terpicu)\n- Think (Pikirkan apakah persepsi kita objektif)\n- Assess (Assess / Evaluasi fakta vs prasangka)\n- Respond (Merespons secara rasional dan bijak)`
      }
    ]
  },
  {
    id: 'b4',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Pengembangan Diri',
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-emerald-800 to-teal-950',
    rating: 4.95,
    ratingCount: 5200,
    year: 2018,
    pageCount: 320,
    publisher: 'Gramedia Pustaka Utama',
    isbn: '978-602-0633-17-7',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 100,
    synopsis: 'Buku fenomenal tentang cara mengubah hidup Anda dengan perubahan-perubahan kecil sebesar 1% setiap hari. Dilengkapi dengan kerangka kerja 4 Hukum Perubahan Perilaku.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Kekuatan Dahsyat Perubahan 1%',
        content: `Sangat mudah membesar-besarkan arti penting satu momen puncak dan mengecilkan nilai perubahan kecil setiap hari. Kita sering meyakinkan diri bahwa keberhasilan besar membutuhkan tindakan masif.\n\nPadahal, jika Anda menjadi 1% lebih baik setiap hari selama satu tahun, Anda akan berakhir 37 kali lebih baik pada akhir tahun.\n\nSebaliknya, jika Anda menjadi 1% lebih buruk setiap hari selama satu tahun, kemampuan Anda akan merosot hampir menjadi nol.\n\n"Kebiasaan adalah bunga majemuk dari perbaikan diri."`
      },
      {
        id: 2,
        title: 'Bab 2: Empat Hukum Perubahan Perilaku',
        content: `Untuk membangun kebiasaan baik:\n1. Jadikan Terlihat (Make it Obvious)\n2. Jadikan Menarik (Make it Attractive)\n3. Jadikan Mudah (Make it Easy)\n4. Jadikan Memuaskan (Make it Satisfying)`
      }
    ]
  },
  {
    id: 'b5',
    title: 'Kecerdasan Buatan & Masa Depan Manusia',
    author: 'Dr. Ahmad Taufik',
    category: 'Sains & Teknologi',
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-violet-900 to-slate-900',
    rating: 4.75,
    ratingCount: 890,
    year: 2024,
    pageCount: 280,
    publisher: 'Pustaka Sains Modern',
    isbn: '978-602-8821-44-1',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 92,
    synopsis: 'Eksplorasi komprehensif mengenai revolusi Generative AI, Large Language Models, etika teknologi, dan bagaimana kecerdasan buatan mentransformasi dunia kerja, pendidikan, dan kesehatan.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Era Gelombang AI Generatif',
        content: `Perkembangan jaringan saraf tiruan modern telah membawa lompatan luar biasa dalam kemampuan pemrosesan bahasa alami dan pengenalan pola visual.\n\nMesin kini bukan sekadar menghitung data numerik, melainkan mampu menalar logika kompleks, menulis program komputer, merancang desain artistik, serta membantu peneliti menemukan senyawa obat baru.\n\nTantangan terbesar abad ke-21 bukanlah bersaing dengan kecerdasan buatan, melainkan bagaimana manusia dapat berkolaborasi secara sinergis dan bertanggung jawab.`
      },
      {
        id: 2,
        title: 'Bab 2: Etika, Privasi, dan Tata Kelola Digital',
        content: `Aspek keamanan data, transparansi algoritma, serta pencegahan bias merupakan pilar utama dalam membangun sistem kecerdasan buatan yang terpercaya (Trustworthy AI).`
      }
    ]
  },
  {
    id: 'b6',
    title: 'Sejarah Singkat Nusantara',
    author: 'Prof. Bambang Sutrisno',
    category: 'Sejarah & Budaya',
    coverUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-amber-950 to-orange-950',
    rating: 4.88,
    ratingCount: 1420,
    year: 2022,
    pageCount: 412,
    publisher: 'Obor Nusantara',
    isbn: '978-602-1290-09-5',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 88,
    synopsis: 'Naratif sejarah kepulauan Nusantara mulai dari kejayaan kerajaan Kutai, Sriwijaya, Majapahit, era perdagangan rempah-rempah global, hingga pembentukan Republik Indonesia modern.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Kejayaan Jalur Rempah & Sriwijaya',
        content: `Pada abad ke-7 hingga ke-13, Selat Malaka menjadi urat nadi perdagangan maritim dunia. Kerajaan Sriwijaya memegang kendali utama atas pelayaran antara Kekaisaran Tiongkok dan India.\n\nCengkeh dari Maluku dan lada dari Sumatra menjadi komoditas berharga tinggi yang diburu hingga ke Eropa dan Timur Tengah.`
      }
    ]
  },
  {
    id: 'b7',
    title: 'Inovasi & Strategi Bisnis Era Digital',
    author: 'Rina Wijaya, M.B.A.',
    category: 'Bisnis & Ekonomi',
    coverUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-cyan-900 to-blue-950',
    rating: 4.7,
    ratingCount: 650,
    year: 2023,
    pageCount: 260,
    publisher: 'Kencana Media',
    isbn: '978-602-5511-77-3',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 85,
    synopsis: 'Panduan lengkap bagi wirausahawan dan profesional untuk membangun model bisnis yang tahan uji (resilient), memanfaatkan platform cloud, analisis data, dan kepemimpinan adaptif.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Menatap Lanskap Bisnis Modern',
        content: `Perubahan perilaku konsumen dan transformasi teknologi menuntut fleksibilitas organisasi. Perusahaan yang sukses bukanlah yang terbesar, melainkan yang paling cepat beradaptasi dengan kebutuhan pelanggan.`
      }
    ]
  },
  {
    id: 'b8',
    title: 'Petualangan Si Kancil Bijak',
    author: 'Nirmala Rahma',
    category: 'Anak & Remaja',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
    coverBgColor: 'from-emerald-700 to-green-900',
    rating: 4.9,
    ratingCount: 1800,
    year: 2021,
    pageCount: 120,
    publisher: 'Pustaka Anak Ceria',
    isbn: '978-602-9988-12-0',
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 90,
    synopsis: 'Dongeng klasik anak yang dikemas dengan pesan moral kebaikan, kerja sama, ketelitian, dan persahabatan antar satwa hutan Nusantara.',
    chapters: [
      {
        id: 1,
        title: 'Bab 1: Kancil dan Buaya Sungai Hijau',
        content: `Di sebuah hutan yang subur dan damai, Si Kancil ingin menyeberangi sungai jernih untuk menikmati buah mentimun yang ranum di seberang sungai.`
      }
    ]
  }
];
