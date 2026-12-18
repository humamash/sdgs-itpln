export interface CommunityHeritageItem {
  id: string;
  title: string;
  category: string;
  provider: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface UrbanCampusFacilityItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG11FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  communityInitiatives: CommunityHeritageItem[];
  urbanFacilities: UrbanCampusFacilityItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG11_OFFICIAL_DATA: SDG11FullData = {
  goalNumber: 11,
  unMandateTitle: "Make cities and human settlements inclusive, safe, resilient and sustainable",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 11 bertujuan menjadikan kota dan pemukiman manusia inklusif, aman, tangguh, dan berkelanjutan. Kampus Institut Teknologi PLN (ITPLN) di kawasan perkotaan Cengkareng, Jakarta Barat bertindak sebagai simpul ruang publik hijau: membuka akses laboratorium panel surya dan perpustakaan bagi warga, merawat Cagar Teknologi kelistrikan nasional, menerapkan prioritas pejalan kaki, serta menghibahkan teknologi pengolahan sampah kota seperti insinerator ramah lingkungan ECO Burn.",
  universityProgramSummary:
    "Inisiatif SDG 11 ITPLN mencakup pembukaan akses publik ke laboratorium PLTS dan perpustakaan kampus (Public access to buildings & libraries), konservasi Cagar Teknologi kelistrikan bersejarah, jalur pedestrian hijau dan taman kampus ramah pejalan kaki, pelestarian seni budaya melalui Paduan Suara Mahasiswa (PSM) Gita Pracalita, penerapan SK Green Campus 2020, hibah pembakar sampah ramah lingkungan ECO Burn ke Desa Sukaraja, serta penyusunan konsep Smart Energy City bersama Pemprov DKI.",

  communityInitiatives: [
    {
      id: "cagar-teknologi-kelistrikan",
      title: "Cagar Teknologi & Museum Perangkat Ketenagalistrikan Bersejarah",
      category: "Konservasi Warisan Budaya & Teknologi",
      provider: "SDGs Center ITPLN & Unit Cagar Budaya Ketenagalistrikan",
      description:
        "Ruang pameran dan preservasi terbuka yang mengoleksi transformator generasi awal, meteran mekanik antik, turbin bersejarah, serta dokumentasi visual elektrifikasi nusantara untuk sarana edukasi generasi penerus bangsa.",
      highlights: [
        "Terbuka bagi kunjungan siswa sekolah, peneliti sejarah, dan masyarakat umum",
        "Dokumentasi arsip peran insinyur lokal dalam membangun kedaulatan listrik Indonesia",
        "Pemberian narasi edukatif tentang evolusi teknologi energi dari fosil ke terbarukan"
      ],
    },
    {
      id: "hibah-eco-burn-sampah-kota",
      title: "Hibah Teknologi Insinerator Ramah Lingkungan 'ECO Burn' Permukiman",
      category: "Teknologi Perkotaan & Pengelolaan Sampah",
      provider: "Fakultas Teknologi Terapan & Himpunan Mahasiswa Mesin ITPLN",
      description:
        "Perancangan dan penyerahan instalasi pembakar sampah rendah emisi (ECO Burn) dengan sistem siklon penangkap partikel asap bagi masyarakat padat penduduk di Desa Sukaraja, Bogor untuk mengeliminasi timbunan sampah liar.",
      highlights: [
        "Sistem filtrasi bertingkat yang menekan pelepasan partikulat karbon ke udara",
        "Pengurangan volume sampah domestik rumah tangga hingga 85% tanpa mencemari tanah",
        "Pelatihan operasional dan pemeliharaan alat kepada pengurus RT/RW setempat"
      ],
    },
    {
      id: "seni-budaya-gita-pracalita",
      title: "Pelestarian Seni Musik & Budaya Nusantara oleh PSM Gita Pracalita",
      category: "Sumbangsih Seni & Warisan Budaya",
      provider: "Paduan Suara Mahasiswa (PSM) Gita Pracalita ITPLN",
      description:
        "Aktivitas pelestarian lagu-lagu daerah Indonesia dan musik paduan suara kontemporer yang ditampilkan dalam berbagai festival kebudayaan dan kompetisi tingkat nasional maupun internasional.",
      highlights: [
        "Penghargaan kompetisi paduan suara di kancah nasional dan internasional",
        "Konser berkala yang mengusung tema perdamaian, harmoni alam, dan kebhinekaan",
        "Ruang ekspresi talenta berkesenian bagi mahasiswa di tengah kurikulum teknik yang padat"
      ],
    }
  ],

  urbanFacilities: [
    {
      id: "jalur-pedestrian-taman-hijau",
      name: "Jalur Pedestrian & Taman Terbuka Hijau Kampus (Pedestrian Priority)",
      type: "Ruang Terbuka Hijau (RTH) Terbuka",
      description:
        "Taman kampus dengan pohon perindang dan koridor pejalan kaki bebas kendaraan bermotor yang difungsikan sebagai ruang interaksi sosial, diskusi sains, serta peredam suhu mikro perkotaan Cengkareng.",
      impact: "Menciptakan iklim mikro kampus yang teduh, nyaman, dan ramah bagi pejalan kaki."
    },
    {
      id: "akses-publik-lab-plts",
      name: "Akses Terbuka Fasilitas Laboratorium PLTS & Gedung Kampus",
      type: "Fasilitas Sains & Edukasi Publik",
      description:
        "ITPLN memberikan izin akses kunjungan laboratorium modul surya, inverter, dan baterai penyimpanan bagi komunitas warga, SMK, dan mahasiswa luar kampus guna memperluas literasi energi hijau.",
      impact: "Mendekatkan teknologi terbarukan kepada masyarakat umum tanpa batasan eksklusivitas."
    },
    {
      id: "perpustakaan-terbuka-itpln",
      name: "Perpustakaan Terbuka & Pusat Referensi Ketenagalistrikan",
      type: "Layanan Literasi Publik",
      description:
        "Perpustakaan pusat ITPLN menyediakan ribuan buku teks, jurnal terindeks, dan e-library bidang energi yang dapat diakses oleh peneliti eksternal, pelajar, dan masyarakat umum di Jakarta Barat.",
      impact: "Mendukung masyarakat berbasis pengetahuan (*knowledge-based society*) di perkotaan."
    }
  ],

  keyPolicies: [
    {
      title: "SK Rektor tentang Penetapan Green Campus & Pembangunan Berkelanjutan 2020",
      description:
        "Pedoman komprehensif penataan lanskap kampus ramah lingkungan, standar bangunan hemat daya, efisiensi air, serta zona bebas kendaraan bermotor di area inti universitas."
    },
    {
      title: "Kebijakan Mobilitas Berkelanjutan & Subsidi Asrama Mahasiswa (Affordable Housing)",
      description:
        "Penyediaan asrama mahasiswa berbiaya terjangkau di dekat kampus serta fasilitasi remote working/hybrid bagi staf administratif untuk mengurangi jejak karbon mobilitas komuter harian."
    },
    {
      title: "Kebijakan Kolaborasi Perencanaan Wilayah Bersama Pemerintah Daerah (Local Authority Planning)",
      description:
        "Keterlibatan dosen tata kota dan energi ITPLN dalam memberikan rekomendasi kebijakan penataan utilitas listrik kabel bawah tanah dan tata ruang cerdas bersama Dinas Tenaga Kerja & Pemprov DKI Jakarta."
    }
  ]
};

