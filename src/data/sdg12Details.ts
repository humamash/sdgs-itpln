export interface SustainablePracticeItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface WasteManagementFacilityItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG12FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  practices: SustainablePracticeItem[];
  wasteFacilities: WasteManagementFacilityItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG12_OFFICIAL_DATA: SDG12FullData = {
  goalNumber: 12,
  unMandateTitle: "Ensure sustainable consumption and production patterns",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 12 menuntut transformasi mendasar dalam pola konsumsi dan produksi barang demi memutus rantai degradasi lingkungan. Institut Teknologi PLN (ITPLN) mempraktikkan ekonomi sirkular melalui penegakan ketat larangan botol plastik sekali pakai, kebijakan pengadaan etis bahan pangan kantin, pengolahan limbah B3 laboratorium terlisensi, serta riset hilirisasi konversi sampah kota menjadi energi (Waste to Energy) dan armada angkut listrik roda tiga.",
  universityProgramSummary:
    "Komitmen SDG 12 ITPLN ditegaskan melalui Regulasi SDM No. 1437A/3/D01/ND/2021 tentang Pengadaan Etis Pangan & Kantin Ramah Lingkungan, Regulasi No. 1139B/1/C02/ND/2021 tentang Tata Kelola Sampah & Limbah B3 Laboratorium, implementasi Perpres No. 97/2017 & SE KLHK tentang Kampanye Bebas Plastik (wajib tumbler & gelas kaca pada rapat), Laboratorium Gasifikasi Massa Pengurang Sampah Kampus, program Waste-To-Energy Composition (WTEC), serta armada Kendaraan Listrik Roda Tiga pengangkut sampah.",

  practices: [
    {
      id: "kampanye-bebas-plastik-tumbler",
      title: "Gerakan Wajib Tumbler & Rapat Kampus Bebas Plastik Sekali Pakai",
      provider: "Bagian Rumah Tangga & Biro Umum ITPLN",
      category: "Minimisasi Sampah Plastik (Single-Use Plastic Ban)",
      description:
        "Pemberlakuan aturan larangan penyediaan konsumsi rapat berwadah botol plastik sekali pakai sesuai SE Kementerian Lingkungan Hidup No. SE.3/UM/RT/SET.1/2/2018, mewajibkan gelas kaca dan mendorong seluruh sivitas membawa botol minum (tumbler) sendiri.",
      highlights: [
        "Penyajian makanan rapat beralaskan bahan organik terurai (daun pisang atau kemasan kertas)",
        "Penempatan puluhan dispenser air minum galon steril di setiap lorong dan gedung",
        "Penurunan volume timbunan botol plastik kemasan air mineral di kampus hingga 70%"
      ],
    },
    {
      id: "pengadaan-etis-kantin-sehat",
      title: "Standar Pengadaan Etis Perlengkapan & Kantin Berkelanjutan",
      provider: "Koperasi Karyawan ITPLN & Unit Database Sistem Informasi (PDSI)",
      category: "Pengadaan Barang Berkelanjutan (Ethical Sourcing)",
      description:
        "Penerapan standar operasional prosedur pengadaan perlengkapan perangkat keras ramah energi oleh PDSI serta pembinaan kantin mahasiswa yang menyajikan pangan sehat tanpa pengawet sintetis dan tanpa pembungkus styrofoam.",
      highlights: [
        "Regulasi jam operasional dan standar sanitasi kantin No. 1437A/3/D01/ND/2021",
        "Kewajiban audit berkala mutu kebersihan dapur dan pasokan bahan pangan lokal",
        "Spesifikasi pengadaan piranti IT hemat daya berstandar Energy Star"
      ],
    },
    {
      id: "pencacah-plastik-krl",
      title: "Sosialisasi Mesin Pencacah Sampah Plastik Komunitas KRL Berani Asri",
      provider: "Departemen Teknik Mesin ITPLN",
      category: "Pemberdayaan Masyarakat & Daur Ulang",
      description:
        "Aksi pengabdian masyarakat dosen dan mahasiswa dalam mendistribusikan mesin pencacah plastik mandiri di RW 15 KRL Berani Asri guna memproses sampah anorganik warga menjadi serpihan siap daur ulang bernilai jual.",
      highlights: [
        "Rancang bangun mesin pencacah berkapasitas 50 kg/jam bertenaga motor listrik hemat energi",
        "Pelatihan operasional dan pemilahan jenis polimer plastik (PET, HDPE, PP)",
        "Peningkatan sirkularitas ekonomi bank sampah lingkungan rukun warga"
      ],
    }
  ],

  wasteFacilities: [
    {
      id: "lab-gasifikasi-massa-sampah",
      name: "Laboratorium Gasifikasi Massa & Bioenergi Kampus",
      type: "Fasilitas Pengolahan Sampah Jadi Energi",
      description:
        "Fasilitas reaktor termal yang mengubah limbah pangkasan ranting pohon kampus dan sisa organik kantin menjadi bahan bakar gas sintetis (*syngas*) dan arang briket padat berkalori tinggi.",
      impact: "Mereduksi pembuangan sampah ke TPA Bantar Gebang secara signifikan melalui konversi energi."
    },
    {
      id: "kendaraan-listrik-roda-tiga",
      name: "Armada Angkut Bersih Kendaraan Listrik Roda Tiga",
      type: "Logistik Sampah Nir-Emisi",
      description:
        "Pengembangan dan operasionalisasi sepeda motor listrik kargo roda tiga untuk mengangkut sampah terpilah dari gedung kampus menuju tempat penampungan sementara tanpa suara bising dan tanpa emisi knalpot.",
      impact: "Menciptakan sistem tata kelola kebersihan internal yang senyap, bersih, dan ramah lingkungan."
    },
    {
      id: "pengelolaan-limbah-b3-lab",
      name: "Instalasi Pengelolaan & Penampungan Limbah B3 Terstandar",
      type: "Tata Kelola Bahan Berbahaya & Beracun",
      description:
        "Ruang isolasi berpendingin khusus untuk menampung limbah kimia praktikum teknik kimia, oli sisa turbin mesin, dan aki bekas sebelum diserahkan kepada pihak ketiga pengolah limbah berizin Kementerian LHK.",
      impact: "Mencegah kontaminasi bahan kimia berbahaya terhadap air tanah dan drainase lingkungan."
    }
  ],

  keyPolicies: [
    {
      title: "Regulasi No. 1139B/1/C02/ND/2021 tentang Tata Kelola Sampah & Limbah B3",
      description:
        "Peraturan institut yang mewajibkan seluruh laboratorium dan unit kerja memilah sampah menjadi tiga kategori: organik terurai, anorganik bernilai daur ulang, dan limbah bahan beracun berbahaya (B3)."
    },
    {
      title: "Kebijakan Pelarangan Kemasan Makanan Styrofoam & Plastik Sekali Pakai",
      description:
        "Larangan menyeluruh bagi seluruh tenant kantin dan vendor katering kampus untuk menggunakan wadah berbahan polistirena (styrofoam) dan sedotan plastik sekali pakai di Menara PLN."
    },
    {
      title: "Penerbitan Laporan Keberlanjutan & Audit Jejak Karbon Tahunan (Sustainability Report)",
      description:
        "Mandat penyusunan laporan keterbukaan informasi jejak emisi gas rumah kaca, volume daur ulang material, serta konsumsi listrik kampus sesuai standar Global Reporting Initiative (GRI)."
    }
  ]
};

