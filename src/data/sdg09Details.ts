export interface IndustryInnovationItem {
  id: string;
  title: string;
  category: string;
  leadEntity: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface StrategicInfrastructureItem {
  id: string;
  name: string;
  scale: string;
  focusArea: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG09FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  innovations: IndustryInnovationItem[];
  infrastructures: StrategicInfrastructureItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG09_OFFICIAL_DATA: SDG09FullData = {
  goalNumber: 9,
  unMandateTitle: "Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 9 mengintegrasikan pembangunan industri inklusif dan berkelanjutan dengan penguatan infrastruktur tangguh serta inovasi teknologi tinggi. Sebagai perguruan tinggi spesialis ketenagalistrikan dan energi, Institut Teknologi PLN (ITPLN) menjadi jembatan hilirisasi riset kampus dengan kebutuhan industri utilitas global, ekosistem startup energi, serta modernisasi jaringan cerdas (smart grid) nasional.",
  universityProgramSummary:
    "Capaian SDG 9 ITPLN ditandai dengan peringkat Tiga Besar Nasional Anugerah Diktiristek 2023 Kategori Kerjasama Industri Terbaik, kolaborasi riset industri global (GE Automation, NEC Power, Institute for Advance Engineering), partisipasi mahasiswa dalam PLN Startup Day & Penjurian Inovasi EBT, pelatihan manufaktur sepeda motor listrik, seminar keselamatan nuklir bersama BAPETEN, serta perumusan konsep Smart Energy City bersama Disnaker DKI Jakarta.",

  innovations: [
    {
      id: "anugerah-diktiristek-industri",
      title: "Kemitraan Industri Berskala Global & Tiga Besar Anugerah Diktiristek 2023",
      category: "Kolaborasi Industri & Link-and-Match",
      leadEntity: "Direktorat Kerjasama ITPLN & Konsorsium Industri BUMN",
      description:
        "Pengakuan Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi atas keunggulan ITPLN dalam menjalin kerja sama hilirisasi teknologi terapan, riset bersama industri energi, serta magang bersertifikat berskala internasional.",
      highlights: [
        "Terpilih dalam Top 3 Perguruan Tinggi Terbaik Kategori Kerjasama Industri di Indonesia",
        "Kuliah langsung bersama pakar kelas dunia (GE Automation Australia, NEC Power, IAE Korea)",
        "Penyelarasan kurikulum vokasi dan sarjana dengan kebutuhan operasional sistem tenaga"
      ],
    },
    {
      id: "pln-startup-day-incubator",
      title: "Inkubasi Bisnis Energi & Partisipasi PLN Startup Day",
      category: "Inovasi & Kewirausahaan Teknologi",
      leadEntity: "Inkubator Bisnis Mahasiswa ITPLN & PT PLN (Persero)",
      description:
        "Wadah akselerasi bagi mahasiswa untuk mendirikan rintisan usaha teknologi (*clean-tech startup*) di bidang efisiensi daya, aplikasi mobilitas listrik pintar, perangkat monitoring energi berbasis IoT, dan sistem mikrohidro.",
      highlights: [
        "Pendampingan intensif dari praktisi modal ventura dan pimpinan inovasi PLN",
        "Kompetisi inovasi karya cipta terapan mahasiswa berbasis energi terbarukan",
        "Akses permodalan awal dan validasi lapangan (*sandbox*) di jaringan riil PLN"
      ],
    },
    {
      id: "konversi-motor-listrik-ev",
      title: "Program Training & Rancang Bangun Electric Motorcycle",
      category: "Elektrifikasi Transportasi Hijau",
      leadEntity: "Laboratorium Otomotif & Sistem Kendaraan Listrik ITPLN",
      description:
        "Program pelatihan terpadu bagi mahasiswa teknik mesin dan elektro dalam merancang, merakit baterai pack, mengonversi motor konvensional menjadi sepeda motor listrik, serta menguji performa dinamometer.",
      highlights: [
        "Penguasaan teknologi Battery Management System (BMS) dan motor penggerak BLDC",
        "Pelatihan standar uji kelaikan jalan dan sertifikasi keselamatan bengkel konversi",
        "Pemberdayaan teknisi muda untuk mempercepat adopsi kendaraan listrik nasional"
      ],
    },
    {
      id: "pirolisis-plastik-bbm",
      title: "Riset Terapan Pirolisis Daur Ulang Limbah Plastik Jadi BBM Alternatif",
      category: "Teknologi Sirkular & Bahan Bakar Sintetik",
      leadEntity: "Fakultas Teknologi dan Bisnis Energi (FTBE) ITPLN",
      description:
        "Pengembangan reaktor pirolisis termal tanpa oksigen untuk mengonversi sampah kantong plastik residu menjadi minyak bakar sintetis yang dapat digunakan sebagai bahan bakar mesin genset desa nelayan.",
      highlights: [
        "Pemanfaatan kembali fraksi plastik bernilai rendah yang menumpuk di TPA",
        "Uji mutu distilasi fraksi bahan bakar setara solar dan bensin industri",
        "Dukungan teknologi tepat guna bagi kemandirian energi komunitas pesisir"
      ],
    }
  ],

  infrastructures: [
    {
      id: "smart-energy-city-lab",
      name: "Konsorsium Riset Smart Energy City DKI Jakarta",
      scale: "Skala Megapolitan",
      focusArea: "Infrastruktur Jaringan Cerdas Perkotaan",
      description:
        "Inisiatif kolaborasi antara Rektorat ITPLN, Dinas Tenaga Kerja DKI, dan asosiasi energi untuk menyusun cetak biru integrasi PLTS gedung bertingkat, jaringan pengisian SPKLU, dan sistem smart microgrid perkotaan.",
      impact: "Mendorong percepatan dekarbonisasi ibukota menuju target emisi nol bersih 2060."
    },
    {
      id: "waste-to-energy-pulau-tinggi",
      name: "Pilot Project Waste-to-Energy Pulau Tinggi",
      scale: "Skala Kepulauan Terpencil",
      focusArea: "Pembangkit Berbasis Sampah Biomassa",
      description:
        "Proyek percontohan pemanfaatan sampah padat menjadi energi listrik di Pulau Tinggi hasil kerja sama ITPLN dan PLN UIW Bangka Belitung untuk menyelesaikan masalah sampah sekaligus memasok daya pulau kecil.",
      impact: "Menghapuskan ketergantungan pembangkit diesel solar di pulau terluar."
    },
    {
      id: "laboratorium-keselamatan-nuklir",
      name: "Pusat Kajian Teknologi Energi Nuklir & BAPETEN",
      scale: "Skala Nasional",
      focusArea: "Ketahanan Energi Bebas Emisi Lanjutan",
      description:
        "Kolaborasi akademis bersama Badan Pengawas Tenaga Nuklir (BAPETEN) dalam riset keselamatan PLTN generasi IV (SMR - Small Modular Reactor) sebagai komplemen beban dasar energi terbarukan.",
      impact: "Mempersiapkan kapasitas insinyur nasional dalam menyambut transisi energi masa depan."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Peningkatan Anggaran & Pendanaan Riset Terapan Industri",
      description:
        "Alokasi dana riset kompetitif internal dan pendampingan program Kedaireka Matching Fund untuk mendorong dosen mendaftarkan paten dan hak kekayaan intelektual (HKI) berbasis industri."
    },
    {
      title: "Kebijakan Standar Laboratorium & Sertifikasi Fasilitas Berkelanjutan",
      description:
        "Pemberlakuan audit K3 laboratorium secara berkala, peremajaan peralatan instrumentasi modern, dan penjaminan keselamatan radiasi serta tegangan tinggi."
    },
    {
      title: "Kebijakan Akses Fasilitas Prototipe untuk Mahasiswa & Startup Binaan",
      description:
        "Pembukaan jam operasional laboratorium rekayasa, CNC, dan fabrikasi PCB bagi mahasiswa yang sedang mengikuti kompetisi karya ilmiah dan pengembangan produk kewirausahaan."
    }
  ]
};

