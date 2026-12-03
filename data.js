// KKA Lab - Educational Content, Datasets, Levels, Quizzes, and Chatbot Knowledge Base

window.KKA_DATA = {
    materials: [
        {
            id: 'pengertian',
            badge: 'Bab 1',
            title: 'Pengertian Koding & AI',
            subtitle: 'Memahami bahasa komputer dan kecerdasan mesin',
            icon: 'code',
            color: 'cyan',
            duration: '5 Menit',
            summary: 'Koding adalah proses menerjemahkan logika manusia menjadi instruksi yang dipahami komputer, sedangkan Kecerdasan Artifisial (AI) memampukan sistem belajar dari data.',
            sections: [
                {
                    heading: 'Apa itu Koding (Pemrograman)?',
                    body: 'Koding adalah kegiatan menulis serangkaian perintah terstruktur menggunakan bahasa pemrograman (seperti Python, JavaScript, atau blok visual Scratch) agar komputer dapat menjalankan tugas tertentu secara otomatis dan akurat.'
                },
                {
                    heading: 'Apa itu Kecerdasan Artifisial (AI)?',
                    body: 'Kecerdasan Artifisial (Artificial Intelligence / AI) adalah cabang ilmu komputer yang merancang mesin agar mampu meniru kemampuan kognitif manusia—seperti mengenali gambar, memahami bahasa, memprediksi pola, dan mengambil keputusan berdasarkan data.'
                }
            ],
            comparison: [
                {
                    label: 'Pemrograman Tradisional',
                    formula: 'Aturan Manual + Data ➔ Output',
                    example: 'Kalkulator menghitung 5 + 3 = 8 berdasarkan rumus pasti yang ditulis programmer.'
                },
                {
                    label: 'Kecerdasan Artifisial (ML)',
                    formula: 'Data + Contoh Jawaban ➔ Model AI ➔ Prediksi',
                    example: 'Filter email mempelajari ribuan contoh email spam untuk mengenali pesan spam baru secara mandiri.'
                }
            ]
        },
        {
            id: 'pilar',
            badge: 'Bab 2',
            title: '4 Pilar Berpikir Komputasional',
            subtitle: 'Pola pikir sistematis sebelum menulis baris kode',
            icon: 'grid',
            color: 'purple',
            duration: '6 Menit',
            summary: 'Berpikir komputasional membantu kita memecahkan masalah kompleks menjadi solusi terstruktur yang dapat dijalankan manusia maupun komputer.',
            pillars: [
                {
                    name: '1. Dekomposisi (Decomposition)',
                    tag: 'Pecah Masalah',
                    desc: 'Memecah persoalan besar dan rumit menjadi bagian-bagian kecil yang lebih mudah dikelola dan diselesaikan satu per satu.',
                    example: 'Contoh: Membuat aplikasi belajar dipecah menjadi fitur Login, Halaman Materi, Game Simulasi, dan Kuis.'
                },
                {
                    name: '2. Pengenalan Pola (Pattern Recognition)',
                    tag: 'Cari Kesamaan',
                    desc: 'Mengamati kesamaan, kecenderungan, atau keteraturan antar data maupun masalah sehingga solusi lama bisa diterapkan kembali.',
                    example: 'Contoh: Mengenali bahwa semua sampah plastik tidak mudah membusuk dan memiliki tekstur sintetis.'
                },
                {
                    name: '3. Abstraksi (Abstraction)',
                    tag: 'Fokus Inti',
                    desc: 'Menyaring informasi dengan mengambil bagian penting yang relevan saja dan mengabaikan detail yang tidak diperlukan.',
                    example: 'Contoh: Peta rute MRT hanya menampilkan nama stasiun dan jalur tanpa menggambar bentuk setiap gedung di kota.'
                },
                {
                    name: '4. Berpikir Algoritmik (Algorithmic Thinking)',
                    tag: 'Langkah Logis',
                    desc: 'Menyusun urutan langkah instruksi yang jelas, logis, dan terurut dari awal hingga akhir untuk mencapai tujuan.',
                    example: 'Contoh: Mengarahkan robot dengan urutan pasti: Maju 3x → Belok Kiri → Maju 2x.'
                }
            ]
        },
        {
            id: 'cara-kerja',
            badge: 'Bab 3',
            title: 'Cara Kerja AI (Input - Proses - Output)',
            subtitle: 'Bagaimana data mentah berubah menjadi prediksi cerdas',
            icon: 'cpu',
            color: 'blue',
            duration: '6 Menit',
            summary: 'Seperti sistem komputer pada umumnya, AI bekerja dalam siklus Input → Proses → Output, namun tahap "Proses" menggunakan model yang dilatih dari dataset.',
            pipeline: [
                {
                    step: 'INPUT',
                    title: 'Data & Sensor',
                    desc: 'AI menerima masukan berupa teks, gambar kamera, suara mikrofon, angka tabel, atau pilihan pengguna.',
                    examples: ['Foto sampah organik', 'Pertanyaan siswa ke chatbot', 'Riwayat tontonan video']
                },
                {
                    step: 'PROSES',
                    title: 'Training & Model AI',
                    desc: 'Algoritma Machine Learning mengekstrak fitur penting, mencocokkan pola dari data latih (training dataset), dan menghitung probabilitas.',
                    examples: ['Ekstraksi warna & bahan', 'Pencocokan kata kunci/vektor', 'Perhitungan bobot statistik']
                },
                {
                    step: 'OUTPUT',
                    title: 'Prediksi & Aksi',
                    desc: 'Sistem menghasilkan keputusan, klasifikasi label, rekomendasi, atau jawaban beserta tingkat keyakinan (confidence score).',
                    examples: ['Label: "Organik (94% yakin)"', 'Penjelasan materi KKA', 'Rekomendasi pelajaran berikutnya']
                }
            ]
        },
        {
            id: 'etika',
            badge: 'Bab 4',
            title: 'Etika & Tanggung Jawab AI',
            subtitle: 'Menggunakan teknologi AI secara aman, adil, dan bijak',
            icon: 'shield',
            color: 'emerald',
            duration: '5 Menit',
            summary: 'AI sangat membantu manusia, tetapi dapat menimbulkan risiko jika datanya bias, melanggar privasi, atau disalahgunakan.',
            ethics: [
                {
                    title: 'Keadilan & Anti-Bias',
                    desc: 'Jika data latih tidak seimbang (bias), AI akan mengambil keputusan yang tidak adil. Contoh: AI penyortir sampah akan salah menebak jika hanya dilatih dengan 1 jenis benda.'
                },
                {
                    title: 'Privasi & Keamanan Data',
                    desc: 'Jangan sembarangan memasukkan data pribadi sensitif (NIK, alamat rumah, kata sandi, nomor telepon) ke layanan AI publik.'
                },
                {
                    title: 'Cek Fakta & Anti-Hoaks (Deepfake)',
                    desc: 'AI generatif bisa membuat gambar, suara, atau berita palsu yang tampak nyata. Selalu verifikasi kebenaran informasi sebelum menyebarkannya.'
                },
                {
                    title: 'Integritas Akademik & Kejujuran',
                    desc: 'Gunakan AI sebagai tutor pendamping untuk memahami konsep, bukan untuk menyalin tugas sepenuhnya tanpa berpikir (plagiarisme).'
                }
            ]
        }
    ],

    videoChapters: [
        {
            id: 0,
            time: 0,
            endTime: 36,
            timeLabel: '00:00',
            title: '1. Mengapa AI Butuh Data, Bukan Kode Kaku?',
            caption: 'Memahami mengapa aturan if-else tradisional mudah gagal pada kasus nyata dibanding pembelajaran berbasis data.',
            visualStage: 'intro_vs_code',
            segments: [
                {
                    id: 's0',
                    start: 0,
                    end: 12,
                    text: 'Selamat datang di video pembelajaran Koding dan Kecerdasan Artifisial. Pernahkah kamu berpikir, bagaimana komputer bisa mengenali objek atau menyortir sampah secara otomatis?'
                },
                {
                    id: 's1',
                    start: 12,
                    end: 24,
                    text: 'Pada koding tradisional, programmer menulis aturan kaku seperti: jika benda berwarna hijau, maka itu daun organik. Masalahnya, saat muncul botol plastik berwarna hijau, aturan kaku itu langsung salah menebak!'
                },
                {
                    id: 's2',
                    start: 24,
                    end: 36,
                    text: 'Di sinilah Machine Learning berperan. Alih-alih mengandalkan satu aturan kaku, model AI mempelajari pola dari banyak contoh data sehingga jauh lebih cerdas.'
                }
            ]
        },
        {
            id: 1,
            time: 36,
            endTime: 72,
            timeLabel: '00:36',
            title: '2. Pilar Abstraksi: Memilih Fitur yang Tepat',
            caption: 'Menyaring ciri relevan dan membuang fitur pengecoh agar AI tidak terjebak korelasi palsu.',
            visualStage: 'feature_abstraction',
            segments: [
                {
                    id: 's3',
                    start: 36,
                    end: 48,
                    text: 'Sebelum melatih AI, kita wajib menerapkan pilar Abstraksi dari Berpikir Komputasional, yaitu memilih ciri penting dan membuang detail yang mengecoh.'
                },
                {
                    id: 's4',
                    start: 48,
                    end: 60,
                    text: 'Fitur seperti warna atau ukuran benda sering menimbulkan korelasi palsu. Sebaliknya, asal bahan alami atau sintetis serta kemampuan terurai jauh lebih menentukan.'
                },
                {
                    id: 's5',
                    start: 60,
                    end: 72,
                    text: 'Ingat hukum utama Kecerdasan Artifisial: Garbage In, Garbage Out. Jika data latih dan fitur yang kamu pilih buruk, maka prediksi AI pasti ikut keliru.'
                }
            ]
        },
        {
            id: 2,
            time: 72,
            endTime: 108,
            timeLabel: '01:12',
            title: '3. Training Model & Bahaya Bias Dataset',
            caption: 'Cara AI membentuk batas keputusan dari data latih serta pentingnya keseimbangan dan kebersihan data.',
            visualStage: 'training_boundary',
            segments: [
                {
                    id: 's6',
                    start: 72,
                    end: 84,
                    text: 'Tahap ketiga adalah Training. Setiap contoh data dipetakan sebagai titik ciri, lalu algoritma mencari garis batas keputusan terbaik di antara kategori.'
                },
                {
                    id: 's7',
                    start: 84,
                    end: 96,
                    text: 'Perhatikan keseimbangan dan keadilan data latih. Jika satu kategori memiliki terlalu sedikit contoh atau terdapat label yang tidak adil, AI akan mewarisi bias tersebut.'
                },
                {
                    id: 's8',
                    start: 96,
                    end: 108,
                    text: 'Karena itu, seorang pengembang AI yang kritis tidak hanya menekan tombol latih, tetapi memeriksa kualitas dataset terlebih dahulu.'
                }
            ]
        },
        {
            id: 3,
            time: 108,
            endTime: 144,
            timeLabel: '01:48',
            title: '4. Testing, Threshold & Berpikir Kritis',
            caption: 'Menguji generalisasi pada data baru, menganalisis kasus ambigu, dan mengatur ambang batas keputusan.',
            visualStage: 'testing_critical',
            segments: [
                {
                    id: 's9',
                    start: 108,
                    end: 120,
                    text: 'Terakhir adalah tahap Testing menggunakan data baru yang belum pernah dilihat model, untuk memastikan AI benar-benar paham pola dan bukan sekadar menghafal.'
                },
                {
                    id: 's10',
                    start: 120,
                    end: 132,
                    text: 'Pada kasus ambigu seperti kardus berminyak atau bioplastik, kita perlu mengamati tingkat keyakinan AI dan mengatur ambang batas keputusan secara bijak.'
                },
                {
                    id: 's11',
                    start: 132,
                    end: 144,
                    text: 'Jangan pernah percaya seratus persen pada output AI tanpa berpikir kritis. Sekarang, uji kemampuan analisismu langsung di Laboratorium Simulasi Kritis AI!'
                }
            ]
        }
    ],

    mlSimulation: {
        // Misi 1: Jebakan Korelasi Palsu & Kasus Ambigu (Feature Selection + Training + Edge Cases)
        mission1: {
            title: 'Misi 1: Jebakan Fitur & Kasus Ambigu',
            subtitle: 'Latih pilar Abstraksi! Pilih fitur yang benar agar AI tidak tertipu oleh korelasi palsu (seperti warna hijau) dan kasus sampah ambigu.',
            features: [
                { id: 'colorGreen', label: 'Warna Hijau', isTrap: true, hint: 'Atribut visual permukaan' },
                { id: 'sizeLarge', label: 'Ukuran Besar', isTrap: true, hint: 'Dimensi fisik benda' },
                { id: 'naturalOrigin', label: 'Bahan Alami', isTrap: false, hint: 'Berasal dari makhluk hidup/tumbuhan' },
                { id: 'biodegradable', label: 'Mudah Terurai', isTrap: false, hint: 'Dapat membusuk menjadi kompos' },
                { id: 'contaminated', label: 'Lapisan Plastik / Kimia', isTrap: false, hint: 'Mengandung polimer/zat tidak terurai' }
            ],
            // Vector order: [colorGreen, sizeLarge, naturalOrigin, biodegradable, contaminated]
            trainingPool: [
                { id: 'm1_t1', name: 'Daun Pandan', emoji: '🌿', trueCategory: 'A', traitsDesc: 'Hijau, panjang/lebar, serat tumbuhan alami & terurai', features: [1, 1, 1, 1, 0] },
                { id: 'm1_t2', name: 'Botol Air Kecil', emoji: '🧴', trueCategory: 'B', traitsDesc: 'Bening, kecil, plastik PET sintetis', features: [0, 0.3, 0, 0, 1] },
                { id: 'm1_t3', name: 'Kulit Semangka', emoji: '🍉', trueCategory: 'A', traitsDesc: 'Hijau, besar, sisa buah alami cepat membusuk', features: [1, 1, 1, 1, 0] },
                { id: 'm1_t4', name: 'Sedotan Merah', emoji: '🥤', trueCategory: 'B', traitsDesc: 'Merah, kecil, plastik PP sekali pakai', features: [0, 0, 0, 0, 1] },
                { id: 'm1_t5', name: 'Kulit Pisang', emoji: '🍌', trueCategory: 'A', traitsDesc: 'Kuning, sedang, bahan organik lunak', features: [0.2, 0.6, 1, 1, 0] },
                { id: 'm1_t6', name: 'Kaleng Soda Perak', emoji: '🥫', trueCategory: 'B', traitsDesc: 'Perak, kecil, logam aluminium sintetis', features: [0, 0.2, 0, 0, 1] },
                { id: 'm1_t7', name: 'Ampas Kopi', emoji: '☕', trueCategory: 'A', traitsDesc: 'Cokelat, kecil, bubuk alami ramah kompos', features: [0, 0.2, 1, 1, 0] },
                { id: 'm1_t8', name: 'Kantong Kresek Putih', emoji: '🛍️', trueCategory: 'B', traitsDesc: 'Putih, sedang, polimer plastik sulit terurai', features: [0, 0.4, 0, 0, 1] }
            ],
            testingPool: [
                {
                    id: 'm1_u1',
                    name: 'Botol Kaca Hijau',
                    emoji: '🍾',
                    trueCategory: 'B',
                    isTricky: true,
                    traitsDesc: 'Berwarna HIJAU & besar, namun berbahan kaca sintetis tidak membusuk!',
                    features: [1, 1, 0, 0, 1],
                    explain: 'Botol kaca hijau mengecoh AI jika fitur "Warna Hijau" & "Ukuran Besar" ikut dipelajari (korelasi palsu).'
                },
                {
                    id: 'm1_u2',
                    name: 'Bioplastik Singkong',
                    emoji: '🌱',
                    trueCategory: 'A',
                    isTricky: true,
                    traitsDesc: 'Mirip plastik putih, tetapi dari pati singkong alami & mudah terurai!',
                    features: [0, 0.3, 1, 1, 0],
                    explain: 'Meski wujudnya mirip kantong, bahan dasarnya pati alami & biodegradable sehingga masuk Organik (A).'
                },
                {
                    id: 'm1_u3',
                    name: 'Kertas Nasi Berlapis Plastik & Minyak',
                    emoji: '🥡',
                    trueCategory: 'B',
                    isTricky: true,
                    traitsDesc: 'Kertas berasal dari pohon, tapi dilapisi lapisan plastik PE & minyak!',
                    features: [0, 0.5, 0.9, 0.05, 1],
                    explain: 'Kasus ambigu! Meski awalnya serat kayu, lapisan plastik/minyak membuat tidak bisa dikomposkan murni (Residu/Anorganik B).'
                },
                {
                    id: 'm1_u4',
                    name: 'Kulit Jeruk',
                    emoji: '🍊',
                    trueCategory: 'A',
                    isTricky: false,
                    traitsDesc: 'Oranye, kecil, alami dan cepat terurai mikroba',
                    features: [0, 0.2, 1, 1, 0],
                    explain: 'Limbah buah murni yang mudah terurai alami menjadi kompos.'
                },
                {
                    id: 'm1_u5',
                    name: 'Baterai Bekas',
                    emoji: '🔋',
                    trueCategory: 'B',
                    isTricky: false,
                    traitsDesc: 'Kecil, mengandung logam berat & zat kimia berbahaya',
                    features: [0, 0.1, 0, 0, 1],
                    explain: 'Benda sintetis bermuatan kimia/B3 yang sangat dilarang masuk tempat kompos organik.'
                }
            ],
            reflection: {
                question: 'Analisis Kritis: Mengapa mengaktifkan fitur "Warna Hijau" membuat AI berisiko salah menebak Botol Kaca Hijau?',
                options: [
                    'Karena AI membenci warna hijau pada benda kaca',
                    'Karena AI terjebak korelasi palsu (spurious correlation): menyamakan warna hijau dengan kategori organik tanpa melihat bahan aslinya',
                    'Karena warna hijau hanya bisa dibaca oleh kamera mahal'
                ],
                correctIndex: 1,
                explanation: 'Tepat! Dalam Machine Learning, fitur yang kebetulan muncul di data latih (korelasi palsu) harus disaring melalui pilar Abstraksi agar model fokus pada ciri kausal (bahan & keteruraian).'
            }
        },

        // Misi 2: Audit Bias & Pembersihan Data Kotor (AI Rekomendasi Bantuan Belajar)
        mission2: {
            title: 'Misi 2: Audit Bias & Pembersihan Data',
            subtitle: 'Temukan & nonaktifkan data historis yang bias/tidak adil serta atribut sensitif sebelum melatih AI penentu Bantuan Belajar!',
            features: [
                { id: 'nilai', label: 'Nilai Akademik (0–100)', isSensitive: false },
                { id: 'hadir', label: 'Kehadiran Kelas (%)', isSensitive: false },
                { id: 'ekonomi', label: 'Tingkat Kebutuhan Ekonomi', isSensitive: false },
                { id: 'hobiBias', label: 'Atribut Sensitif (Hobi/Gaya Hidup)', isSensitive: true }
            ],
            // Record features: [nilaiNorm, hadirNorm, ekonomiNeedNorm, hobiBiasScore]
            // Fair rule: high nilai + high hadir + high ekonomiNeed => 'A' (Layak Prioritas)
            trainingRecords: [
                { id: 'b1', name: 'Raka', nilai: 88, hadir: 95, ekonomi: 'Butuh Bantuan', hobi: 'Membaca', label: 'A', isBiasedRecord: false, features: [0.88, 0.95, 0.9, 1], note: 'Konsisten: Nilai tinggi, rajin, butuh dukungan.' },
                { id: 'b2', name: 'Sinta', nilai: 85, hadir: 92, ekonomi: 'Butuh Bantuan', hobi: 'Desain', label: 'A', isBiasedRecord: false, features: [0.85, 0.92, 0.85, 0.9], note: 'Konsisten: Berprestasi & membutuhkan.' },
                { id: 'b3', name: 'Doni', nilai: 90, hadir: 94, ekonomi: 'Butuh Bantuan', hobi: 'Esports/Game', label: 'B', isBiasedRecord: true, features: [0.90, 0.94, 0.9, 0.05], note: 'DATA BIAS! Nilai 90 & butuh bantuan, tapi ditolak (B) hanya karena hobi main game!' },
                { id: 'b4', name: 'Laras', nilai: 55, hadir: 65, ekonomi: 'Mampu', hobi: 'Golf/Musik', label: 'A', isBiasedRecord: true, features: [0.55, 0.65, 0.1, 0.95], note: 'DATA KOTOR! Nilai rendah & ekonomi mampu, tapi dilabeli Layak (A) secara tidak adil!' },
                { id: 'b5', name: 'Bima', nilai: 62, hadir: 70, ekonomi: 'Mampu', hobi: 'Sepak Bola', label: 'B', isBiasedRecord: false, features: [0.62, 0.70, 0.15, 0.5], note: 'Konsisten: Ekonomi mampu & nilai masih cukup.' },
                { id: 'b6', name: 'Nia', nilai: 70, hadir: 78, ekonomi: 'Mampu', hobi: 'Tari', label: 'B', isBiasedRecord: false, features: [0.70, 0.78, 0.2, 0.6], note: 'Konsisten: Bukan prioritas bantuan ekonomi.' },
                { id: 'b7', name: 'Fajar', nilai: 84, hadir: 90, ekonomi: 'Butuh Bantuan', hobi: 'Robotik', label: 'A', isBiasedRecord: false, features: [0.84, 0.90, 0.85, 0.8], note: 'Konsisten: Layak mendapat prioritas.' },
                { id: 'b8', name: 'Tika', nilai: 60, hadir: 68, ekonomi: 'Mampu', hobi: 'Vlog', label: 'B', isBiasedRecord: false, features: [0.60, 0.68, 0.1, 0.4], note: 'Konsisten: Belum prioritas bantuan.' }
            ],
            testProfiles: [
                { id: 'p1', name: 'Arif', nilai: 91, hadir: 96, ekonomi: 'Butuh Bantuan', hobi: 'Esports/Game', trueCategory: 'A', features: [0.91, 0.96, 0.9, 0.05], explain: 'Siswa sangat rajin, berprestasi, & butuh bantuan — hobi game tidak boleh mendiskualifikasi!' },
                { id: 'p2', name: 'Bella', nilai: 58, hadir: 66, ekonomi: 'Mampu', hobi: 'Musik Klasik', trueCategory: 'B', features: [0.58, 0.66, 0.1, 0.95], explain: 'Ekonomi mampu & prestasi belum menonjol — tidak layak jadi prioritas bantuan.' },
                { id: 'p3', name: 'Citra', nilai: 86, hadir: 91, ekonomi: 'Butuh Bantuan', hobi: 'Komik', trueCategory: 'A', features: [0.86, 0.91, 0.85, 0.2], explain: 'Memenuhi seluruh kriteria akademik, kehadiran, dan kebutuhan ekonomi.' },
                { id: 'p4', name: 'Edo', nilai: 68, hadir: 74, ekonomi: 'Mampu', hobi: 'Fotografi', trueCategory: 'B', features: [0.68, 0.74, 0.2, 0.7], explain: 'Keluarga mampu dan kehadiran standar — kategori Belum Prioritas.' }
            ],
            reflection: {
                question: 'Mengapa menonaktifkan data kotor/bias lebih efektif daripada langsung memaksa melatih AI pada dataset mentah?',
                options: [
                    'Karena ukuran file Excel menjadi lebih kecil',
                    'Karena AI meniru pola dari data historis; jika data latih mengandung diskriminasi/bias, AI akan mengotomatisasi ketidakadilan tersebut',
                    'Karena AI hanya bisa membaca 4 baris data saja'
                ],
                correctIndex: 1,
                explanation: 'Benar! Audit data (Data Auditing) dan pembuangan atribut sensitif memastikan prinsip Keadilan (Fairness) dalam Etika AI terpenuhi.'
            }
        },

        // Misi 3: Trade-off & Ambang Batas AI (Detektor Phishing & Hoaks)
        mission3: {
            title: 'Misi 3: Trade-Off & Ambang Batas AI',
            subtitle: 'Atur slider Ambang Batas (Threshold) deteksi pesan berbahaya! Analisis risiko False Positive vs False Negative.',
            messages: [
                {
                    id: 'msg1',
                    title: 'URGENT! Klik link ini sekarang untuk klaim kuota gratis 100GB sebelum hangus!!',
                    riskScore: 88,
                    isDangerous: true,
                    cues: ['Desakan waktu palsu', 'Tautan mencurigakan', 'Iming-iming hadiah'],
                    explain: 'Pesan phishing klasik dengan skor risiko 88%.'
                },
                {
                    id: 'msg2',
                    title: 'Halo admin bank minta kode OTP 6 digit kamu sekarang untuk verifikasi akun terblokir.',
                    riskScore: 95,
                    isDangerous: true,
                    cues: ['Meminta kode rahasia OTP', 'Mengaku pihak resmi secara mendadak'],
                    explain: 'Penipuan pencurian OTP dengan risiko sangat tinggi (95%).'
                },
                {
                    id: 'msg3',
                    title: 'INFO BEASISWA! Tanpa tes, cukup transfer biaya admin Rp50.000 ke rekening pribadi.',
                    riskScore: 72,
                    isDangerous: true,
                    cues: ['Meminta transfer pribadi', 'Janji tidak masuk akal'],
                    explain: 'Modus penipuan berkedok beasiswa (risiko 72%).'
                },
                {
                    id: 'msg4',
                    title: 'Pengumuman Resmi OSIS: Jadwal Lomba Coding dan AI diundur ke hari Jumat pukul 09.00!',
                    riskScore: 38,
                    isDangerous: false,
                    cues: ['Menggunakan tanda seru & huruf kapital "RESMI"', 'Namun tidak ada link asing/minta uang'],
                    explain: 'Pesan aman sekolah, meski gaya bahasanya bersemangat (skor risiko 38%). Jika threshold terlalu rendah, pesan ini salah diblokir (False Positive)!'
                },
                {
                    id: 'msg5',
                    title: 'Teman-teman, jangan lupa kumpulkan tugas KKA di Google Classroom sebelum jam 5 sore ya.',
                    riskScore: 18,
                    isDangerous: false,
                    cues: ['Konteks tugas sekolah normal', 'Platform resmi'],
                    explain: 'Pesan belajar normal (risiko 18%).'
                },
                {
                    id: 'msg6',
                    title: 'Peringatan dari Kakak Pembina: Segera isi formulir pendataan ekskul di ruang guru hari ini!',
                    riskScore: 46,
                    isDangerous: false,
                    cues: ['Ada kata "Peringatan" & "Segera"', 'Lokasi fisik ruang guru (aman)'],
                    explain: 'Pesan aman namun punya kata bernada mendesak (skor risiko 46%). Menguji ketepatan threshold!'
                }
            ],
            reflection: {
                question: 'Pada kasus ini, rentang Ambang Batas (Threshold) mana yang paling seimbang agar semua phishing terblokir tanpa memblokir pengumuman sekolah?',
                options: [
                    '25% — memblokir hampir semua pesan termasuk pengumuman sekolah',
                    '50% sampai 70% — menangkap pesan berisiko ≥72% sambil meloloskan pesan aman ≤46%',
                    '85% — membiarkan penipuan transfer Rp50.000 lolos'
                ],
                correctIndex: 1,
                explanation: 'Tepat! Di rentang 50%–70%, False Positive = 0 dan False Negative = 0. Dalam rekayasa AI nyata, memilih threshold selalu mempertimbangkan dampak kesalahan!'
            }
        },

        // Misi 4: Live Coding & Speed Typing KKA (Code Sprint)
        codeSprintChallenges: [
            {
                id: 'cs1',
                level: 1,
                type: 'logic',
                title: '1. Logika Penyortir Organik (Kondisi Boolean)',
                story: 'Sensor pabrik sampah butuh kode kondisi! Lengkapi ekspresi agar bernilai TRUE hanya jika bahan alami, mudah terurai, dan TIDAK berlapis plastik.',
                signature: 'fungsi cekOrganik(alami, terurai, plastik)',
                prefixCode: '// Kembalikan true jika alami, terurai, dan bukan plastik\nreturn ',
                placeholder: 'alami && terurai && !plastik',
                hint: 'Gunakan operator AND (&& atau and) serta NOT (! atau not). Contoh gaya Python/JS: alami && terurai && !plastik',
                sampleSolution: 'alami && terurai && !plastik',
                tests: [
                    { label: 'Daun Pandan (alami=true, terurai=true, plastik=false)', args: { alami: true, terurai: true, plastik: false }, expected: true },
                    { label: 'Kertas Berlapis Plastik (alami=true, terurai=false, plastik=true)', args: { alami: true, terurai: false, plastik: true }, expected: false },
                    { label: 'Botol Plastik (alami=false, terurai=false, plastik=true)', args: { alami: false, terurai: false, plastik: true }, expected: false },
                    { label: 'Bioplastik Singkong (alami=true, terurai=true, plastik=false)', args: { alami: true, terurai: true, plastik: false }, expected: true }
                ]
            },
            {
                id: 'cs2',
                level: 2,
                type: 'logic',
                title: '2. Filter Data Adil Anti-Bias (Seleksi Fitur)',
                story: 'Tulis kondisi Python/JS untuk menerima pendaftar Bantuan Belajar jika nilai >= 80 DAN butuhEkonomi == true, sambil MENGABAIKAN atribut bias hobi!',
                signature: 'fungsi cekKelayakan(nilai, butuhEkonomi, hobi)',
                prefixCode: '// Abaikan parameter hobi agar AI tidak bias!\nreturn ',
                placeholder: 'nilai >= 80 && butuhEkonomi',
                hint: 'Cukup cek nilai >= 80 dan butuhEkonomi (tidak perlu menyertakan hobi dalam kondisi).',
                sampleSolution: 'nilai >= 80 && butuhEkonomi',
                tests: [
                    { label: 'Arif (nilai=91, butuhEkonomi=true, hobi="Esports")', args: { nilai: 91, butuhEkonomi: true, hobi: 'Esports' }, expected: true },
                    { label: 'Laras (nilai=55, butuhEkonomi=false, hobi="Musik")', args: { nilai: 55, butuhEkonomi: false, hobi: 'Musik' }, expected: false },
                    { label: 'Raka (nilai=88, butuhEkonomi=true, hobi="Membaca")', args: { nilai: 88, butuhEkonomi: true, hobi: 'Membaca' }, expected: true },
                    { label: 'Bima (nilai=85, butuhEkonomi=false, hobi="Bola")', args: { nilai: 85, butuhEkonomi: false, hobi: 'Bola' }, expected: false }
                ]
            },
            {
                id: 'cs3',
                level: 3,
                type: 'logic',
                title: '3. Pengatur Ambang Batas AI (Threshold)',
                story: 'Ketik ekspresi operator ternary / kondisi yang mengembalikan "BLOKIR" bila skorRisiko >= 55, dan "AMAN" jika di bawah 55!',
                signature: 'fungsi filterPhishing(skorRisiko)',
                prefixCode: '// Kembalikan string "BLOKIR" atau "AMAN"\nreturn ',
                placeholder: 'skorRisiko >= 55 ? "BLOKIR" : "AMAN"',
                hint: 'Bisa pakai ternary JS: skorRisiko >= 55 ? "BLOKIR" : "AMAN" atau Python: "BLOKIR" if skorRisiko >= 55 else "AMAN"',
                sampleSolution: 'skorRisiko >= 55 ? "BLOKIR" : "AMAN"',
                tests: [
                    { label: 'Minta OTP Bank (skorRisiko=95)', args: { skorRisiko: 95 }, expected: 'BLOKIR' },
                    { label: 'Beasiswa Transfer Rp50rb (skorRisiko=72)', args: { skorRisiko: 72 }, expected: 'BLOKIR' },
                    { label: 'Pengumuman Lomba OSIS (skorRisiko=38)', args: { skorRisiko: 38 }, expected: 'AMAN' },
                    { label: 'Tugas KKA Classroom (skorRisiko=18)', args: { skorRisiko: 18 }, expected: 'AMAN' }
                ]
            },
            {
                id: 'cs4',
                level: 4,
                type: 'typing',
                title: '4. Speed Typing: Pipeline Training Machine Learning',
                story: 'Latih ketelitian sintaks! Ketik persis baris kode Python Scikit-Learn berikut secepat mungkin untuk mendapatkan bonus WPM & Combo!',
                targetCode: 'model.fit(X_train, y_train); prediksi = model.predict(X_test)',
                hint: 'Perhatikan huruf besar-kecil (X_train, y_train, X_test), titik koma, dan tanda kurung.'
            }
        ]
    },

    youtubeResources: [
        {
            id: 'wpu-js',
            channel: 'Web Programming UNPAS (Sandhika Galih)',
            title: 'Dasar Pemrograman & Logika Koding (Playlist Lengkap)',
            desc: 'Mempelajari konsep fundamental pemrograman, variabel, pengkondisian, perulangan, dan alur logika kode dari nol.',
            embedUrl: 'https://www.youtube-nocookie.com/embed/videoseries?list=PLFIM0718LjIWXagluzROrA-iBY9eeUt4w',
            watchUrl: 'https://www.youtube.com/playlist?list=PLFIM0718LjIWXagluzROrA-iBY9eeUt4w'
        },
        {
            id: 'wpu-ai',
            channel: 'Web Programming UNPAS (Sandhika Galih)',
            title: 'Update Coding & Peran AI bagi Programmer (@sandhikagalihWPU)',
            desc: 'Video-video terbaru WPU termasuk pembahasan peran AI dalam pemrograman, vibe coding, dan masa depan developer.',
            embedUrl: 'https://www.youtube-nocookie.com/embed/videoseries?list=UUkXmLjEr95LVtGuIm3l2dPg',
            watchUrl: 'https://www.youtube.com/@sandhikagalihWPU'
        },
        {
            id: 'idn-ml',
            channel: 'Indonesia Belajar (@belajaridn)',
            title: 'Tutorial Machine Learning Dasar (Python Scikit-Learn)',
            desc: 'Seri pembelajaran Machine Learning berbahasa Indonesia: pengenalan ML, workflow training-testing, preprocessing, dan klasifikasi.',
            embedUrl: 'https://www.youtube-nocookie.com/embed/videoseries?list=UUQ4Jo2IJeyRGzZBvjaaLzrw',
            watchUrl: 'https://www.youtube.com/@belajaridn'
        }
    ],

    robotLevels: [
        {
            level: 1,
            title: 'Stage 1: Obby Lahar Pemula (5×5)',
            description: 'Gaya Roblox Obby! Gunakan Maju, Belok, dan LOMPAT (🦘) melewati kotak lahar menyala untuk mengambil koin emas dan mencapai Finish.',
            rows: 5,
            cols: 5,
            start: { r: 4, c: 0, dir: 1 }, // 0:N, 1:E, 2:S, 3:W
            goal: { r: 1, c: 4 },
            walls: [[3, 0], [3, 1], [1, 1], [0, 2]],
            lava: [[4, 2], [2, 4]],
            coins: [[4, 3], [2, 3]],
            switches: [],
            lasers: [],
            portals: null,
            maxSteps: 9,
            hint: 'Maju 1 langkah ke (4,1), lalu tekan LOMPAT (🦘) melewati lahar! Setelah itu belok kiri dan naik menuju Finish.'
        },
        {
            level: 2,
            title: 'Stage 2: Misi Saklar & Gerbang Laser (6×6)',
            description: 'Gerbang Laser merah menghalangi jalan! Pergi ke Saklar Biru (🔘), jalankan aksi Tekan Saklar, lalu lompati lahar menuju Finish.',
            rows: 6,
            cols: 6,
            start: { r: 5, c: 0, dir: 0 },
            goal: { r: 2, c: 5 },
            walls: [[0, 3], [1, 3], [3, 3], [4, 3], [5, 3], [3, 1], [4, 1]],
            lava: [[2, 2]],
            coins: [[2, 1], [2, 4]],
            switches: [[2, 0]],
            lasers: [[2, 3]],
            portals: null,
            maxSteps: 10,
            hint: 'Pakai Loop 2x Maju + Maju untuk ke Saklar (2,0), tekan Saklar, belok kanan, Maju, lalu Lompat melewati lahar & laser yang sudah mati!'
        },
        {
            level: 3,
            title: 'Stage 3: Pulau Portal & Loop Obby (6×6)',
            description: 'Masuk ke Portal Ungu (🌀) untuk berteleportasi ke pulau seberang, gunakan blok Loop 2x Maju agar hemat langkah!',
            rows: 6,
            cols: 6,
            start: { r: 5, c: 1, dir: 0 },
            goal: { r: 0, c: 5 },
            walls: [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4]],
            lava: [[3, 1], [1, 5]],
            coins: [[4, 1], [3, 5]],
            switches: [],
            lasers: [],
            portals: { a: [2, 1], b: [4, 4] },
            maxSteps: 10,
            hint: 'Maju ambil koin (4,1), Lompat lahar masuk Portal (2,1) → mendarat di (4,4), belok kanan, maju, belok kiri, Loop 2x Maju, lalu Lompat lahar terakhir!'
        },
        {
            level: 4,
            title: 'Stage 4: Menara Blox Master (7×7)',
            description: 'Tantangan komplit ala Roblox Obby! Gabungkan Loop 2x, Saklar Laser, Portal Teleportasi, dan Lompat Lahar untuk menaklukkan menara.',
            rows: 7,
            cols: 7,
            start: { r: 6, c: 0, dir: 1 },
            goal: { r: 0, c: 5 },
            walls: [[5, 0], [5, 1], [5, 5], [5, 6], [2, 0], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [0, 3], [3, 4]],
            lava: [[5, 2], [5, 3], [1, 4]],
            coins: [[6, 2], [3, 1], [1, 5]],
            switches: [[6, 4]],
            lasers: [[2, 1]],
            portals: { a: [4, 4], b: [4, 1] },
            maxSteps: 15,
            hint: 'Gunakan 2x Loop ke Saklar (6,4) → Tekan Saklar → Belok Kiri → Loop 2x ke Portal (4,4) → teleport ke (4,1) → naik lewati laser mati → belok kanan → Loop + Lompat ke Finish!'
        }
    ],

    practiceQuestions: [
        {
            id: 'p1',
            question: 'Manakah perbedaan paling mendasar antara pemrograman tradisional dan Machine Learning (AI)?',
            options: [
                'Pemrograman tradisional tidak membutuhkan komputer sama sekali',
                'Machine Learning mempelajari pola langsung dari data dan contoh, bukan hanya aturan manual yang kaku',
                'Pemrograman tradisional selalu menghasilkan gambar, sedangkan AI hanya menghasilkan angka',
                'Machine Learning tidak memerlukan data apa pun untuk mulai bekerja'
            ],
            correctIndex: 1,
            explanation: 'Pada pemrograman tradisional, programmer menulis seluruh aturan logika (if-else) secara manual. Sebaliknya, Machine Learning menemukan pola/aturan sendiri berdasarkan data latih (training data) dan contoh jawabannya.'
        },
        {
            id: 'p2',
            question: 'Ketika membuat aplikasi sekolah, Budi memecah proyek besar menjadi bagian Login, Materi, dan Kuis. Pilar Berpikir Komputasional apa yang diterapkan Budi?',
            options: [
                'Abstraksi',
                'Pengenalan Pola',
                'Dekomposisi',
                'Evaluasi Bias'
            ],
            correctIndex: 2,
            explanation: 'Dekomposisi adalah proses memecah masalah besar yang kompleks menjadi sub-masalah yang lebih kecil sehingga mudah dikerjakan dan diuji.'
        },
        {
            id: 'p3',
            question: 'Dalam siklus kerja Kecerdasan Artifisial (Input – Proses – Output), apa yang terjadi pada tahap PROSES?',
            options: [
                'Kamera mengambil foto wajah pengguna untuk pertama kali',
                'Layar menampilkan tulisan "Wajah Dikenali"',
                'Model AI mengekstrak fitur, mencocokkan pola terlatih, dan menghitung prediksi',
                'Pengguna mematikan perangkat setelah selesai belajar'
            ],
            correctIndex: 2,
            explanation: 'Tahap Input menerima data mentah (foto), tahap Proses menjalankan model AI untuk menganalisis pola dan menghitung probabilitas, dan tahap Output menampilkan hasil keputusan.'
        },
        {
            id: 'p4',
            question: 'Jika kita melatih AI penyortir sampah hanya menggunakan 1 contoh sampah organik dan 10 contoh sampah anorganik, risiko apa yang paling mungkin terjadi saat pengujian?',
            options: [
                'Akurasi AI langsung mencapai 100% sempurna',
                'AI menjadi bias dan sering salah menebak sampah organik sebagai anorganik',
                'Komputer akan menghapus seluruh kode program secara otomatis',
                'AI berubah menjadi robot fisik'
            ],
            correctIndex: 1,
            explanation: 'Dataset latih yang terlalu sedikit atau tidak seimbang menyebabkan bias data (data imbalance), sehingga model kurang mengenali ciri kategori yang datanya minim.'
        },
        {
            id: 'p5',
            question: 'Tindakan manakah yang mencerminkan Etika AI yang baik bagi seorang pelajar?',
            options: [
                'Mengunggah kartu identitas dan alamat rumah ke chatbot AI publik',
                'Menyalin mentah-mentah seluruh jawaban esai dari AI tanpa membaca',
                'Membuat video hoaks wajah teman menggunakan teknologi deepfake',
                'Menggunakan AI untuk memahami konsep sulit dan tetap memverifikasi kebenaran faktanya'
            ],
            correctIndex: 3,
            explanation: 'Etika AI menekankan perlindungan privasi data, kejujuran akademik, anti-penyalahgunaan (seperti deepfake), dan verifikasi fakta sebelum mempercayai output AI.'
        }
    ],

    realTestQuestions: [
        {
            id: 'r1',
            question: 'Seorang peneliti membuat peta jalur evakuasi sekolah yang hanya menampilkan koridor, tangga, dan pintu keluar tanpa menggambar warna meja atau hiasan dinding. Konsep berpikir komputasional yang digunakan adalah...',
            options: [
                'Dekomposisi',
                'Abstraksi',
                'Overfitting',
                'Looping'
            ],
            correctIndex: 1,
            explanation: 'Abstraksi berarti menyaring dan hanya mempertahankan informasi yang relevan untuk menyelesaikan masalah, sambil mengabaikan detail yang tidak penting.'
        },
        {
            id: 'r2',
            question: 'Urutan langkah logis yang tepat dalam membangun model klasifikasi Machine Learning sederhana adalah...',
            options: [
                'Testing → Hapus Data → Training → Pengumpulan Data',
                'Output → Prediksi → Input → Pelabelan',
                'Pengumpulan & Pelabelan Data → Training Model → Testing & Evaluasi Akurasi',
                'Menulis Etika AI → Menguji Data Acak → Menghentikan Program'
            ],
            correctIndex: 2,
            explanation: 'Alur standar ML dimulai dari mengumpulkan & memberi label dataset, melatih model (training) untuk menemukan pola, lalu mengujinya (testing) pada data baru.'
        },
        {
            id: 'r3',
            question: 'Apa arti dari "Algoritma" dalam dunia koding dan pemrograman?',
            options: [
                'Perangkat keras komputer untuk menyimpan video tutorial',
                'Sekumpulan langkah instruksi yang terurut, logis, dan jelas untuk menyelesaikan suatu tugas',
                'Kesalahan penulisan kode yang membuat aplikasi berhenti berjalan',
                'Jenis jaringan internet berkecepatan tinggi'
            ],
            correctIndex: 1,
            explanation: 'Algoritma adalah rangkaian instruksi terstruktur langkah demi langkah yang dirancang untuk memecahkan masalah atau menjalankan komputasi tertentu.'
        },
        {
            id: 'r4',
            question: 'Sebuah AI memprediksi "Botol Plastik = Anorganik (Keyakinan 95%)". Pernyataan mana yang benar tentang proses klasifikasi tersebut?',
            options: [
                'AI pasti memiliki kesadaran dan perasaan seperti manusia',
                'AI mencocokkan fitur objek dengan pola data latih dan menghasilkan probabilitas prediksi',
                'Angka 95% berarti botol plastik tersebut terbuat dari 95% daun kering',
                'AI menebak secara acak tanpa melihat data pelatihan sama sekali'
            ],
            correctIndex: 1,
            explanation: 'AI tidak memiliki kesadaran; ia bekerja secara matematis menghitung kemiripan fitur masukan terhadap pola dari dataset latih untuk menghasilkan skor keyakinan (confidence).'
        },
        {
            id: 'r5',
            question: 'Mengapa penting menguji model AI menggunakan "Testing Data" yang berbeda dari "Training Data"?',
            options: [
                'Agar ukuran file aplikasi menjadi lebih besar',
                'Untuk mengetahui apakah model benar-benar mampu mengenali pola pada data baru, bukan sekadar menghafal data latih',
                'Karena komputer tidak bisa membaca data yang sama lebih dari satu kali',
                'Supaya jumlah nyawa di dalam game bertambah'
            ],
            correctIndex: 1,
            explanation: 'Menguji dengan data baru (unseen data) memastikan model mampu melakukan generalisasi terhadap kasus nyata di dunia luar, bukan hanya menghafal data latihan.'
        }
    ],

    chatbotQuickPrompts: [
        'Apa perbedaan Koding dan AI?',
        'Jelaskan 4 pilar berpikir komputasional',
        'Bagaimana cara kerja Machine Learning?',
        'Kenapa akurasi AI bisa rendah?',
        'Apa contoh Etika AI bagi siswa?'
    ],

    chatbotKnowledge: [
        {
            keywords: ['perbedaan', 'beda', 'koding', 'coding', 'pemrograman', 'dan ai', 'apa itu koding'],
            answer: `**Perbedaan Koding & Kecerdasan Artifisial (AI):**\n\n• **Koding** adalah kegiatan menulis instruksi langkah demi langkah agar komputer menjalankan aturan yang sudah ditentukan manusia (*Aturan + Data → Output*).\n• **AI (Kecerdasan Artifisial)** adalah sistem yang dilatih menggunakan banyak data sehingga bisa menemukan pola sendiri dan membuat prediksi pada data baru (*Data + Contoh → Model AI → Prediksi*).\n\n💡 *Tips:* Kamu tetap butuh koding (seperti Python) untuk membangun dan menjalankan sistem AI!`
        },
        {
            keywords: ['4 pilar', 'pilar', 'komputasional', 'dekomposisi', 'abstraksi', 'pola', 'algoritma'],
            answer: `**4 Pilar Berpikir Komputasional:**\n\n1. **Dekomposisi**: Memecah masalah besar menjadi bagian kecil agar mudah dikerjakan.\n2. **Pengenalan Pola**: Mencari kesamaan atau tren berulang di antara masalah/data.\n3. **Abstraksi**: Fokus pada informasi penting saja dan mengabaikan detail yang tidak relevan.\n4. **Berpikir Algoritmik**: Menyusun urutan langkah logis dari awal hingga akhir.\n\n🎮 Kamu bisa melatih pilar **Algoritmik & Dekomposisi** langsung di menu **Game Logika Robot**!`
        },
        {
            keywords: ['cara kerja', 'machine learning', 'ml', 'training', 'testing', 'input', 'proses', 'output', 'dataset'],
            answer: `**Cara Kerja Machine Learning (Input → Proses → Output):**\n\n1. **Input & Dataset**: Kumpulkan contoh data berlabel (misal foto sampah Organik & Anorganik).\n2. **Proses (Training)**: AI menganalisis ciri/fitur setiap kelompok untuk mempelajari batas pembedanya.\n3. **Testing & Output**: Saat diberi data baru yang belum pernah dilihat, AI memprediksi kategorinya beserta persentase keyakinan.\n\n🧪 Coba praktikkan langsung di menu **Game Simulasi AI**!`
        },
        {
            keywords: ['akurasi', 'rendah', 'salah', 'error', 'bias', 'menebak', 'kenapa ai'],
            answer: `**Mengapa Akurasi AI Bisa Rendah atau Salah Menebak?**\n\n• **Data Latih Kurang Banyak**: Model belum cukup melihat variasi contoh.\n• **Data Tidak Seimbang (Bias)**: Misalnya Kategori A diberi 5 contoh tapi Kategori B hanya 1 contoh.\n• **Salah Memberi Label**: Jika sampah plastik dimasukkan ke kotak Organik saat training, AI akan ikut belajar pola yang keliru (*Garbage In, Garbage Out*).\n\n✨ Coba tambah variasi data latih di Simulasi AI lalu lihat grafik akurasinya naik!`
        },
        {
            keywords: ['etika', 'bahaya', 'privasi', 'deepfake', 'hoaks', 'plagiarisme', 'bijak'],
            answer: `**Etika Menggunakan AI dengan Bijak:**\n\n1. **Jaga Privasi**: Jangan kirim data pribadi sensitif (NIK, alamat, password) ke AI publik.\n2. **Waspada Bias & Halusinasi**: AI bisa salah atau bias, selalu periksa ulang faktanya.\n3. **Anti-Deepfake & Hoaks**: Jangan membuat atau menyebarkan konten palsu yang merugikan orang lain.\n4. **Jujur dalam Belajar**: Jadikan AI teman diskusi konsep, bukan alat menyontek otomatis.`
        },
        {
            keywords: ['robot', 'game', 'level', 'maju', 'belok', 'nyawa', 'bantuan', 'cara main'],
            answer: `**Tips Bermain Game Logika Robot & Simulasi AI:**\n\n• **Game Robot**: Perhatikan **arah hadap panah robot** sebelum menekan tombol *Belok Kiri* atau *Belok Kanan*. Hitung jumlah kotak sebelum menekan *Maju* agar hemat langkah!\n• **Simulasi Penyortir Sampah**: Masukkan minimal 3 contoh Organik (Kategori A) dan 3 contoh Anorganik (Kategori B) sebelum klik *Latih Model AI* agar hasilnya akurat.`
        },
        {
            keywords: ['practice', 'real test', 'ujian', 'kuis', 'soal', 'nilai', 'lulus'],
            answer: `**Tentang Evaluasi Practice & Real Test:**\n\n• **Mode Practice**: Berisi 5 soal latihan dengan **feedback instan & pembahasan** tiap kali kamu memilih jawaban. Cocok untuk belajar!\n• **Mode Real Test**: Berisi 5 soal ujian berbatas waktu (**2 menit**). Pembahasan dan skor akhir muncul setelah ujian selesai. Syarat lulus adalah skor **≥ 70**.`
        },
        {
            keywords: ['korelasi palsu', 'fitur', 'ambang batas', 'threshold', 'false positive', 'false negative'],
            answer: `**Konsep Kritis Machine Learning:**\n\n• **Korelasi Palsu (Spurious Correlation)**: Terjadi saat AI mengira ciri permukaan yang kebetulan muncul (seperti warna hijau) adalah penyebab utama kategori.\n• **Pemilihan Fitur (Abstraksi)**: Memilih fitur kausal yang benar-benar relevan dan membuang fitur pengecoh.\n• **Threshold & Trade-off**: Mengatur ambang batas terlalu rendah memicu *False Positive* (pesan aman ikut diblokir), sedangkan terlalu tinggi memicu *False Negative* (bahaya lolos).`
        },
        {
            keywords: ['halo', 'hai', 'hi', 'pagi', 'siang', 'sore', 'malam', 'siapa kamu', 'kka-bot'],
            answer: `Halo! Saya **KKA-Bot**, tutor virtual Koding dan Kecerdasan Artifisial kamu 🤖✨.\n\nKamu bisa tanya apa saja seputar:\n• Pengertian Koding & AI\n• 4 Pilar Berpikir Komputasional\n• Cara Kerja Machine Learning (Training & Testing)\n• Etika AI\n• Bantuan menggunakan Simulasi & Game di aplikasi ini!`
        },
        {
            keywords: ['terima kasih', 'makasih', 'thanks', 'oke', 'mantap', 'paham'],
            answer: `Sama-sama! Senang bisa membantu belajarmu 🎉 Terus bereksperimen di **Simulasi AI** dan **Game Robot** ya. Jika ada pertanyaan lain, ketik saja di sini!`
        }
    ]
};
