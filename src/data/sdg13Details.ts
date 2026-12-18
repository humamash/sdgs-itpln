export interface ClimateActionProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface ClimateInfrastructureItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG13FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  climatePrograms: ClimateActionProgramItem[];
  climateInfrastructures: ClimateInfrastructureItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG13_OFFICIAL_DATA: SDG13FullData = {
  goalNumber: 13,
  unMandateTitle: "Take urgent action to combat climate change and its impacts",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 13 menuntut aksi nyata yang mendesak untuk mengatasi perubahan iklim global beserta dampaknya terhadap ketahanan pangan, ketersediaan air, dan kelangsungan ekosistem. Institut Teknologi PLN (ITPLN) menempatkan aksi iklim pada inti Tri Dharma Perguruan Tinggi melalui perumusan peta jalan Net Zero Emission (NZE) 2060, penyelenggaraan Seminar Nasional Energi Bersih (SNEKTI), pemantauan jejak karbon kampus, serta perancangan konsep Smart Energy City bersama Pemprov DKI.",
  universityProgramSummary:
    "Aksi nyata SDG 13 ITPLN berfokus pada Seminar Nasional Energi & Ketenagalistrikan (SNEKTI) bertema transisi energi ramah lingkungan, perumusan konsep Smart Energy City untuk akselerasi dekarbonisasi perkotaan DKI Jakarta, riset mitigasi gas rumah kaca (GRK) pembangkit termal melalui ko-firing biomassa, operasional Microgrid PLTS 1.25 MWp untuk memangkas emisi operasional kampus, serta komitmen kampus menuju Net Zero Emission 2060.",

  climatePrograms: [
    {
      id: "snekti-transisi-energi-bersih",
      title: "Seminar Nasional Energi dan Ketenagalistrikan (SNEKTI)",
      provider: "Lembaga Penelitian dan Pengabdian Masyarakat (LPPM) ITPLN",
      category: "Kajian Kebijakan & Mitigasi Emisi Karbon",
      description:
        "Forum ilmiah tahunan yang mempertemukan akademisi, regulator Kementerian ESDM, Dewan Energi Nasional (DEN), dan PT PLN (Persero) untuk membedah inovasi teknologi rendah karbon dan percepatan pemenuhan target NZE 2060.",
      highlights: [
        "Publikasi puluhan artikel ilmiah terindeks tentang reduksi emisi CO2 sektor ketenagalistrikan",
        "Rekomendasi teknis integrasi pembangkit EBT intermiten ke jaringan transmisi interkoneksi",
        "Pemberian penghargaan karya tulis inovasi dekarbonisasi mahasiswa"
      ],
    },
    {
      id: "smart-energy-city-dki",
      title: "Cetak Biru Dekarbonisasi Perkotaan (Smart Energy City DKI)",
      provider: "Rektorat ITPLN & Dinas Tenaga Kerja, Transmigrasi dan Energi DKI Jakarta",
      category: "Adaptasi & Mitigasi Iklim Perkotaan",
      description:
        "Kerja sama perancangan strategi transisi energi wilayah metropolitan Jakarta guna mempercepat pemanfaatan panel surya atap gedung komersial, stasiun pengisian kendaraan listrik (SPKLU), dan sistem pendingin hemat energi.",
      highlights: [
        "Audit potensi reduksi emisi karbon dari elektrifikasi armada transportasi publik",
        "Perumusan standar teknis keselamatan instalasi PLTS atap gedung perkantoran",
        "Edukasi masyarakat perkotaan mengenai efisiensi energi rumah tangga"
      ],
    },
    {
      id: "edukasi-iklim-mahasiswa",
      title: "Gerakan Mahasiswa Peduli Iklim & Kampanye Net Zero Emission",
      provider: "Kementerian Lingkungan Hidup BEM KBM ITPLN",
      category: "Aksi Partisipatif Sivitas & Komunitas",
      description:
        "Inisiatif sosialisasi perubahan iklim, aksi penanaman pohon mangrove di pesisir utara Jakarta, serta kompetisi video kreatif mitigasi jejak karbon harian generasi muda.",
      highlights: [
        "Penghitungan jejak karbon personal (*carbon footprint*) bagi sivitas kampus",
        "Aksi penanaman ribuan bibit pohon penyerap karbon bersama komunitas lokal",
        "Advokasi pengurangan konsumsi energi listrik berlebih di lingkungan asrama dan lab"
      ]
    }
  ],

  climateInfrastructures: [
    {
      id: "living-lab-plts-offset",
      name: "Sistem PLTS Kampus Duri Kosambi 1.25 MWp",
      type: "Fasilitas Pengurangan Emisi Karbon Langsung",
      description:
        "Pembangkit listrik tenaga surya atap dan terestrial yang memangkas emisi karbon kampus hingga ratusan ton CO2 ekuivalen per tahun sekaligus berfungsi sebagai laboratorium penelitian transisi energi.",
      impact: "Menghasilkan energi bersih terbarukan untuk memasok kebutuhan listrik harian universitas."
    },
    {
      id: "stasiun-pemantauan-cuaca",
      name: "Stasiun Cuaca Otomatis & Pemantau Radiasi Surya (AWS ITPLN)",
      type: "Infrastruktur Data Adaptasi Iklim",
      description:
        "Perangkat sensor meteorologi otomatis untuk mengukur radiasi solar, kecepatan angin, kelembaban, dan suhu udara guna keperluan prakiraan pembangkitan EBT dan riset mikroklimat.",
      impact: "Menyediakan data iklim presisi tinggi untuk optimalisasi produksi daya hijau."
    },
    {
      id: "pusat-studi-dekarbonisasi",
      name: "Pusat Studi Dekarbonisasi & Transisi Energi ITPLN",
      type: "Pusat Unggulan Iptek (PUI)",
      description:
        "Lembaga riset terpadu yang memfokuskan kajian pada teknologi penangkapan dan penyimpanan karbon (CCUS), ko-firing biomassa, dan standardisasi perdagangan karbon nasional.",
      impact: "Menghasilkan rekomendasi kebijakan iklim yang berbasis bukti ilmiah bagi pemerintah dan BUMN."
    }
  ],

  keyPolicies: [
    {
      title: "Komitmen Dekarbonisasi Kampus Menuju Net Zero Emission 2060",
      description:
        "Kebijakan institusi untuk secara bertahap mengganti seluruh konsumsi energi fosil kampus dengan energi baru terbarukan dan kendaraan dinas listrik pada tahun 2035."
    },
    {
      title: "Standar Audit Energi Gedung Kampus Berkelanjutan (Energy Efficiency Policy)",
      description:
        "Kewajiban audit efisiensi termal dan kelistrikan pada seluruh gedung Menara PLN dengan implementasi sistem otomasi pencahayaan dan pendingin AC pintar."
    },
    {
      title: "Kebijakan Integrasi Kurikulum Perubahan Iklim & Keberlanjutan",
      description:
        "Kewajiban seluruh program studi sarjana dan diploma untuk memasukkan modul mitigasi perubahan iklim, audit karbon, dan teknologi hijau dalam mata kuliah wajib."
    }
  ]
};

