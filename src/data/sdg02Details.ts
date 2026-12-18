export interface FoodSecurityProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface AgriTechInnovationItem {
  id: string;
  title: string;
  focusArea: string;
  implementer: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG02FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  foodSecurityPrograms: FoodSecurityProgramItem[];
  agriTechInnovations: AgriTechInnovationItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG02_OFFICIAL_DATA: SDG02FullData = {
  goalNumber: 2,
  unMandateTitle: "End hunger, achieve food security and improved nutrition and promote sustainable agriculture",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 2 menyerukan pengentasan kelaparan, pencapaian ketahanan pangan dan gizi yang baik, serta penguatan pertanian berkelanjutan. Target 2.a secara khusus menekankan peningkatan investasi pada infrastruktur perdesaan, riset teknologi pertanian, dan peningkatan kapasitas produksi pangan berkelanjutan. ITPLN mengintegrasikan keahlian ketenagalistrikan dan agriteknologi untuk mendukung rantai pasok pangan modern beremisi rendah.",
  universityProgramSummary:
    "Komitmen ITPLN dalam SDG 2 difokuskan pada inovasi pangan bergizi mahasiswa (Energy Business Food Festival), ketahanan pangan komunitas kampus, penyaluran logistik pangan mahasiswa prasejahtera, serta riset terapan Electrifying Agriculture (smart greenhouse bertenaga surya, pompa irigasi listrik, dan cold storage nelayan pesisir).",

  foodSecurityPrograms: [
    {
      id: "energy-food-festival",
      title: "Energy Business Food Festival",
      provider: "Fakultas Teknologi Bisnis Energi (FTBE) ITPLN",
      category: "Kewirausahaan & Nutrisi Kampus",
      description:
        "Program kreasi kuliner sehat dan bernutrisi tinggi oleh mahasiswa program studi Bisnis Energi ITPLN dengan mengedepankan efisiensi energi pengolahan pangan (smart clean cooking) serta peningkatan gizi seimbang bagi komunitas kampus.",
      highlights: [
        "Inovasi pangan bernutrisi: Delicious Food, Full of Energy",
        "Edukasi rantai pasok pangan higienis dan terjangkau bagi mahasiswa",
        "Pemberdayaan wirausaha kuliner mahasiswa berbasis energi bersih"
      ],
      sourceUrl: "https://www.instagram.com/p/DDBnXcWTikx/",
    
    },
    {
      id: "berbagi-rezeki-pangan",
      title: "Gerakan Berbagi Rezeki Logistik Pangan Mahasiswa",
      provider: "Civitas Akademika & Alumni ITPLN",
      category: "Jaring Pengaman Pangan Mahasiswa",
      description:
        "Aksi kepedulian sosial kampus melalui penyaluran paket bantuan bahan pangan pokok dan makanan bernutrisi bagi mahasiswa ITPLN yang terdampak krisis ekonomi atau tinggal mandiri di asrama/kos sekitar Duri Kosambi.",
      highlights: [
        "Penyaluran paket sembako bergizi dan makanan siap saji",
        "Partisipasi aktif dosen, tenaga kependidikan, dan alumni",
        "Memastikan tidak ada mahasiswa yang kelaparan atau terhambat studi"
      ],
    },
    {
      id: "kantin-sehat-terjangkau",
      title: "Penyediaan Akses Pangan Sehat Terjangkau di Kampus",
      provider: "Koperasi & Manajemen Fasilitas Kampus ITPLN",
      category: "Standar Nutrisi & Aksesibilitas Harga",
      description:
        "Pengawasan higienitas dan standardisasi harga makanan di lingkungan kantin kampus Menara PLN agar mahasiswa dari seluruh lapisan ekonomi mendapatkan akses makanan sehat, bergizi lengkap, dan terjangkau setiap hari.",
      highlights: [
        "Subsidi ruang usaha bagi penyedia menu makanan bergizi seimbang",
        "Pemeriksaan berkala kebersihan dan kualitas bahan pangan",
        "Program paket makan siang hemat mahasiswa"
      ]
    }
  ],

  agriTechInnovations: [
    {
      id: "smart-greenhouse-solar",
      title: "Smart Greenhouse Bertenaga Listrik Surya",
      focusArea: "Otomasi Hortikultura Presisi",
      implementer: "Laboratorium Energi Terbarukan & Fakultas Teknik ITPLN",
      description:
        "Pengembangan rumah kaca pintar berbasis IoT yang ditenagai panel surya (PLTS) mandiri untuk mengontrol penyiraman tetes otomatis, kelembapan, dan suhu secara presisi guna melipatgandakan produktivitas sayuran bernutrisi.",
      impact: "Meningkatkan efisiensi pemakaian air hingga 40% dan menstabilkan produksi tanaman pangan sepanjang musim."
    },
    {
      id: "cold-storage-nelayan",
      title: "Solar Cold Storage untuk Rantai Dingin Nelayan Pesisir",
      focusArea: "Pengurangan Susut Pascapanen (Food Loss Reduction)",
      implementer: "Tim Riset Ketenagalistrikan & Pengabdian Masyarakat ITPLN",
      description:
        "Instalasi lemari pendingin bertenaga surya di dermaga nelayan untuk menjaga kesegaran ikan tangkapan laut tanpa tergantung pasokan listrik konvensional yang mahal atau bahan bakar minyak.",
      impact: "Mencegah pembusukan hasil tangkapan laut, menjaga nilai gizi ikan, dan mendongkrak pendapatan nelayan kecil."
    },
    {
      id: "pompa-irigasi-listrik",
      title: "Elektrifikasi Pompa Irigasi Pertanian (Electrifying Agriculture)",
      focusArea: "Modernisasi Irigasi Pertanian Ramah Lingkungan",
      implementer: "FKET ITPLN & Kemitraan PLN Peduli",
      description:
        "Konversi mesin pompa air sawah berbahan bakar solar/diesel menjadi pompa listrik ramah lingkungan di lahan pertanian tadah hujan desa binaan.",
      impact: "Memangkas biaya bahan bakar pengairan petani hingga 60% dan meningkatkan frekuensi panen dari 1 kali menjadi 3 kali setahun."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Pencegahan Limbah Pangan (Food Waste Prevention)",
      description:
        "Kampus ITPLN menerapkan kebijakan zero organic waste di kantin melalui pengolahan sisa makanan menjadi kompos organik untuk taman kampus dan budidaya tanaman energi."
    },
    {
      title: "Komitmen Kemitraan Target 2.a PBB (Infrastruktur Pedesaan)",
      description:
        "Penyelarasan Kuliah Kerja Nyata (KKN) Tematik dengan program Electrifying Agriculture PT PLN (Persero) guna memperkuat ketahanan pangan dan infrastruktur desa."
    },
    {
      title: "Jaminan Nutrisi Mahasiswa Kurang Mampu",
      description:
        "Sinergi berkelanjutan bersama Yayasan Baitul Maal (YBM) PLN untuk memberikan bantuan tunjangan pangan bulanan bagi mahasiswa yatim dhuafa."
    }
  ]
};

