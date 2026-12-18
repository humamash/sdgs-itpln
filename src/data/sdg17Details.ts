export interface GlobalPartnershipItem {
  id: string;
  title: string;
  partnerScope: string;
  partnerEntities: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface CollaborativePlatformItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG17FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  partnerships: GlobalPartnershipItem[];
  platforms: CollaborativePlatformItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG17_OFFICIAL_DATA: SDG17FullData = {
  goalNumber: 17,
  unMandateTitle: "Strengthen the means of implementation and revitalize the Global Partnership for Sustainable Development",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 17 menegaskan bahwa Tujuan Pembangunan Berkelanjutan hanya dapat dicapai melalui kemitraan global dan kolaborasi lintas sektor yang kuat dan inklusif. Institut Teknologi PLN (ITPLN) memposisikan diri sebagai simpul kemitraan strategis (strategic hub) yang menghubungkan pemerintah (Kementerian ESDM, LLDIKTI, Pemprov DKI), industri energi (PLN Group), organisasi non-pemerintah, lembaga riset internasional (University of Melbourne, Monash, Queensland, IAE Korea), serta masyarakat dalam mengakselerasi transisi energi dan keberlanjutan.",
  universityProgramSummary:
    "Jejaring kolaborasi SDG 17 ITPLN diwujudkan melalui MoU trilateral internasional bersama 3 universitas terkemuka Australia (University of Melbourne, Monash University, Queensland University), kerjasama teknologi energi bersih dengan NEC Power dan Institute for Advance Engineering (IAE) Korea, sinergi pengelolaan sampah Waste-to-Energy bersama Dinas Lingkungan Hidup DKI, publikasi Laporan SDGs tahunan berkelanjutan, aliansi beasiswa bersama APERTI BUMN & PLN EPI, serta edukasi percepatan ekosistem Electric Vehicle (EV) nasional.",

  partnerships: [
    {
      id: "mou-australian-universities",
      title: "MoU Riset Transisi Energi & Pendidikan Bersama 3 Universitas Top Australia",
      partnerScope: "Kemitraan Pendidikan & Riset Global",
      partnerEntities: "The University of Melbourne, Monash University, The University of Queensland & PT PLN",
      description:
        "Perjanjian kerja sama strategis internasional antara PLN, ITPLN, dan konsorsium tiga perguruan tinggi terkemuka Australia dalam pertukaran dosen/peneliti, program gelar ganda (double degree), dan riset bersama teknologi dekarbonisasi sistem tenaga listrik.",
      highlights: [
        "Kolaborasi transfer pengetahuan riset integrasi EBT dan penyimpanan energi baterai",
        "Peluang beasiswa pascasarjana bagi dosen muda dan talenta teknik terbaik ITPLN di Australia",
        "Publikasi bersama pada jurnal bereputasi tinggi Q1 dan pertukaran data iklim energi"
      ],
    },
    {
      id: "kemitraan-nec-power-iae-korea",
      title: "Kolaborasi Rekayasa Energi Bersih dengan NEC Power & IAE Korea",
      partnerScope: "Hilirisasi Riset Industri Internasional",
      partnerEntities: "NEC Power, Institute for Advance Engineering (IAE) Korea Selatan & ITPLN",
      description:
        "Kerja sama teknologi terapan dalam perancangan sistem pembangkit mikrohidro, otomasi gardu cerdas, dan mitigasi emisi gas buang pembangkit melalui pertukaran pakar teknis dan pengujian prototipe industri.",
      highlights: [
        "Kuliah umum langsung bersama insinyur senior NEC Power dan peneliti utama IAE",
        "Pengembangan prototipe laboratorium otomasi daya dan digital substation IEC 61850",
        "Peningkatan daya saing lulusan insinyur ITPLN di pasar tenaga kerja internasional"
      ],
    },
    {
      id: "sinergi-dlh-dki-waste-to-energy",
      title: "Kemitraan Pengelolaan Sampah Kota & Waste-to-Energy Center",
      partnerScope: "Kolaborasi Pemerintah Daerah & Kebijakan Lingkungan",
      partnerEntities: "Dinas Lingkungan Hidup (DLH) Kota Jakarta Barat & ITPLN",
      description:
        "Sinergi operasional antara universitas dan otoritas lingkungan hidup pemerintah daerah dalam mengkaji teknologi konversi sampah perkotaan menjadi energi listrik (*waste-to-energy*) guna mengatasi krisis darurat sampah di ibukota.",
      highlights: [
        "Kunjungan kerja lapangan DLH ke fasilitas reaktor Waste to Energy Center Kampus Duri Kosambi",
        "Uji komposisi sampah perkotaan (WTEC) untuk formulasi bahan bakar briket pelet biomassa",
        "Penyusunan modul sosialisasi pemilahan sampah 3R bagi rukun warga di Jakarta Barat"
      ],
    }
  ],

  platforms: [
    {
      id: "sdg-reporting-center",
      name: "SDGs Center ITPLN & Publikasi Laporan Keberlanjutan Tahunan",
      type: "Platform Transparansi & Akuntabilitas Dampak",
      description:
        "Unit kerja khusus yang memantau, mendokumentasikan, dan mempublikasikan Laporan Kinerja SDGs ITPLN secara periodik (Laporan SDGs 2021, 2022, hingga Laporan Keberlanjutan Terintegrasi 2026) untuk audit publik dan THE Impact Rankings.",
      impact: "Menjamin seluruh aktivitas kampus terukur secara saintifik sesuai 17 sasaran PBB."
    },
    {
      id: "konsorsium-aperti-bumn",
      name: "Aliansi Perguruan Tinggi Badan Usaha Milik Negara (APERTI BUMN)",
      type: "Konsorsium Pendidikan Tinggi & Industri Nasional",
      description:
        "Jaringan kolaborasi strategis antara universitas naungan BUMN di Indonesia (ITPLN, Telkom University, Universitas Pertamina, IT Telkom, dll) untuk penyelarasan riset nasional dan penyaluran beasiswa putra-putri berprestasi.",
      impact: "Memperkuat integrasi antara riset kampus dan kebutuhan strategis korporasi energi negara."
    },
    {
      id: "pusat-edukasi-ev-sdgs",
      name: "Inisiatif Edukasi Percepatan Ekosistem Kendaraan Listrik (EV) Nasional",
      type: "Platform Dialog Lintas Sektor & Edukasi Publik",
      description:
        "Wadah kolaborasi sivitas akademika, produsen otomotif listrik, PLN, dan komunitas masyarakat untuk mengedukasi publik mengenai urgensi elektrifikasi transportasi demi pencapaian agenda SDGs 2030.",
      impact: "Mendorong percepatan migrasi kendaraan fosil ke transportasi listrik bebas emisi."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Kemitraan Terbuka Multi-Stakeholder (Open Partnership Framework)",
      description:
        "Pedoman resmi universitas yang mempermudah mekanisme kerja sama riset, pertukaran data, dan hilirisasi paten dengan organisasi kemasyarakatan, LSM lingkungan, dan industri swasta."
    },
    {
      title: "Kebijakan Alokasi Dana Pendampingan Kemitraan (Co-Funding Policy)",
      description:
        "Komitmen institut untuk menyediakan dana padanan (*matching fund*) terhadap setiap program riset kolaboratif yang didanai oleh lembaga internasional maupun industri mitra."
    },
    {
      title: "Mandat Keterlibatan Sivitas dalam Forum Internasional UN SDSN",
      description:
        "Dukungan penuh bagi dosen dan mahasiswa untuk mempresentasikan studi kasus keberlanjutan energi ITPLN dalam konferensi global United Nations Sustainable Development Solutions Network."
    }
  ]
};

