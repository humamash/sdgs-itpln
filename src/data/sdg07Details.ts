export interface CleanEnergyInnovation {
  id: string;
  title: string;
  category: string;
  leadEntity: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface FlagshipInfrastructure {
  id: string;
  name: string;
  capacity: string;
  location: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG07FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  innovations: CleanEnergyInnovation[];
  infrastructures: FlagshipInfrastructure[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG07_OFFICIAL_DATA: SDG07FullData = {
  goalNumber: 7,
  unMandateTitle: "Ensure access to affordable, reliable, sustainable and modern energy for all",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 7 menegaskan bahwa akses energi yang terjangkau, andal, berkelanjutan, dan modern bagi semua orang adalah jantung dari Agenda Pembangunan Berkelanjutan 2030 dan Perjanjian Paris tentang Perubahan Iklim. Sebagai perguruan tinggi spesialis ketenagalistrikan terdepan di bawah naungan Yayasan Pendidikan dan Kesejahteraan (YPK) PLN, ITPLN memposisikan SDG 7 sebagai Flagship Utama Institusi melalui riset transisi energi, Living Lab PLTS 1.25 MWp, riset biomassa, efisiensi energi gedung cerdas, serta inovasi kendaraan listrik (EV).",
  universityProgramSummary:
    "Flagship Utama ITPLN mencakup Living Lab Microgrid PLTS 1.25 MWp Duri Kosambi, Laboratorium Gasifikasi Biomassa & Sampah, Standardisasi Smart Meter & DCU PT PLN (Persero), rencana pembangunan PLTS 10 MWp Bayan Lombok bersama IKA-ITPLN & PII, penghargaan Anugerah Dewan Energi Nasional (DEN) 2023, serta inovasi Smart Wind Turbine dan pelatihan Electric Motorcycle.",

  innovations: [
    {
      id: "smart-meter-dcu-standardization",
      title: "Standardisasi Smart Meter & Data Concentrator Unit (DCU) Nasional",
      category: "Infrastruktur Jaringan Cerdas (Smart Grid)",
      leadEntity: "Tim Peneliti Ketenagalistrikan ITPLN & PT PLN (Persero)",
      description:
        "Keterlibatan langsung tim ahli ITPLN dalam menyusun standardisasi teknis perangkat Smart Meter dan Data Concentrator Unit (DCU) untuk implementasi Advanced Metering Infrastructure (AMI) PT PLN (Persero) di seluruh Indonesia.",
      highlights: [
        "Pengujian akurasi pengukuran konsumsi listrik secara real-time dan presisi",
        "Mendukung efisiensi energi pelanggan rumah tangga dan industri",
        "Diseminasi teknologi melalui simposium dan pelatihan nasional"
      ],
    },
    {
      id: "lab-gasifikasi-biomassa",
      title: "Laboratorium Gasifikasi Biomassa & Pemanfaatan Sampah Jadi Energi",
      category: "Bioenergi & Waste-to-Energy",
      leadEntity: "Fakultas Teknologi dan Bisnis Energi (FTBE) ITPLN",
      description:
        "Fasilitas riset termokimia mutakhir untuk mengonversi biomassa padat (pelet kayu, sekam padi, limbah sawit) dan residu sampah kota menjadi syngas serta bahan bakar pengganti batubara (co-firing) pada PLTU.",
      highlights: [
        "Riset formulasi pelet limbah untuk co-firing pembangkit listrik",
        "Teknologi konversi sampah plastik menjadi bahan bakar cair bernilai bakar tinggi",
        "Kemitraan uji coba lapangan bersama holding BUMN PLN Nusantara Power dan PLN IP"
      ]
    },
    {
      id: "electric-vehicle-innovations",
      title: "Inovasi Kendaraan Listrik (Electric Motorcycle Training & Sepeda Listrik)",
      category: "Transisi Mobilitas Rendah Emisi",
      leadEntity: "Program Studi S1 Teknik Sistem Energi (TSE) FKET ITPLN",
      description:
        "Program pelatihan konversi motor bakar konvensional menjadi sepeda motor listrik bagi mahasiswa, pengembangan prototipe sepeda listrik cerdas, dan integrasi fasilitas Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) di dalam kampus.",
      highlights: [
        "Pelatihan perakitan motor listrik terstandarisasi bagi 13 mahasiswa Teknik Sistem Energi",
        "Pengembangan Smart Wind Turbine & Sepeda Listrik hemat baterai",
        "Partisipasi aktif dalam ajang Indonesia Electric Motor Show (IEMS)"
      ]
    },
    {
      id: "eco-burn-desa-sukaraja",
      title: "Hibah Teknologi 'ECO Burn' untuk Pengelolaan Sampah Rendah Emisi",
      category: "Teknologi Tepat Guna Masyarakat",
      leadEntity: "Mahasiswa & Dosen ITPLN (PKM)",
      description:
        "Penyerahan dan instalasi alat pembakar sampah ramah lingkungan bersuhu tinggi 'ECO Burn' kepada masyarakat Desa Sukaraja, Bogor, untuk mengatasi timbulan sampah tanpa menimbulkan asap pekat berbahaya.",
      highlights: [
        "Pembakaran sampah minim asap dengan filtrasi emisi partikulat",
        "Edukasi pemilahan sampah organik dan anorganik desa",
        "Meraih apresiasi masyarakat lokal dan pemerintah desa binaan"
      ]
    }
  ],

  infrastructures: [
    {
      id: "living-lab-plts-125mwp",
      name: "Living Lab PLTS Microgrid 1.25 MWp Kampus Duri Kosambi",
      capacity: "1.25 MWp (Megawatt-peak)",
      location: "Rooftop & Ground Gedung ITPLN Duri Kosambi, Jakarta Barat",
      description:
        "Instalasi pembangkit listrik tenaga surya fotovoltaik skala besar yang terpasang di atap gedung perkuliahan, laboratorium, dan rektorat. Berfungsi ganda sebagai pemasok energi hijau operasional kampus sekaligus sarana riset langsung kestabilan microgrid cerdas.",
      impact: "Mereduksi lebih dari 1.000 ton emisi CO2 per tahun dan menjadi living laboratory energi bersih percontohan nasional."
    },
    {
      id: "proyek-plts-10mwp-bayan",
      name: "Rencana Pembangunan PLTS 10 MWp Bayan, Lombok",
      capacity: "10 MWp",
      location: "Kecamatan Bayan, Kabupaten Lombok Utara, NTB",
      description:
        "Inisiatif kemitraan strategis antara ITPLN, Ikatan Alumni (IKA-ITPLN), Persatuan Insinyur Indonesia (PII), dan PLN UIW NTB bersama Pemerintah Provinsi NTB untuk membangun PLTS 10 MWp guna mempercepat bauran energi hijau di Pulau Lombok.",
      impact: "Memperkuat keandalan pasokan listrik hijau pariwisata dan pedesaan di kawasan Lombok."
    },
    {
      id: "anugerah-den-2023",
      name: "Penghargaan Anugerah Dewan Energi Nasional (DEN) 2023",
      capacity: "Prestasi Institusi Bidang Transisi Energi",
      location: "Tingkat Nasional (Dewan Energi Nasional Republik Indonesia)",
      description:
        "Penghargaan bergengsi dari DEN RI kepada ITPLN atas dedikasi dan konsistensi luar biasa dalam mempelopori riset transisi energi, edukasi publik dekarbonisasi, serta penyiapan talenta insinyur transisi energi nasional.",
      impact: "Menegaskan posisi ITPLN sebagai pusat unggulan (center of excellence) ketenagalistrikan terbarukan Indonesia."
    }
  ],

  keyPolicies: [
    {
      title: "Rencana Pengurangan Konsumsi Energi Gedung (Energy Reduction Plan)",
      description:
        "ITPLN melaksanakan audit energi teratur, retrofit lampu LED pintar, sensor okupansi ruangan, serta identifikasi pemborosan energi (energy wastage identification) di seluruh gedung kampus."
    },
    {
      title: "Pledge Komitmen 100% Energi Terbarukan & NZE 2060",
      description:
        "Peta jalan transisi energi institusi untuk mencapai kemandirian energi bersih bertahap melalui PLTS rooftop, gasifikasi biomassa, dan pengadaan sertifikat energi terbarukan (REC)."
    },
    {
      title: "Layanan Efisiensi Energi untuk Industri (Services for Industry)",
      description:
        "Penyediaan jasa konsultansi audit energi industri, analisis harmonisa jaringan listrik, dan pengujian kualitas daya bagi mitra pabrik dan pembangkit BUMN."
    }
  ]
};

