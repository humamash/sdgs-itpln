export interface HealthProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface HealthServiceFacility {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG03FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  healthPrograms: HealthProgramItem[];
  healthFacilities: HealthServiceFacility[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG03_OFFICIAL_DATA: SDG03FullData = {
  goalNumber: 3,
  unMandateTitle: "Ensure healthy lives and promote well-being for all at all ages",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 3 bertujuan memastikan kehidupan yang sehat dan mendukung kesejahteraan bagi semua orang di segala usia. Institut Teknologi PLN (ITPLN) secara proaktif menyediakan ekosistem kesehatan terpadu: layanan kesehatan mental sebaya (RELASI), fasilitas olahraga bersama, sentra vaksinasi gratis masyarakat, serta sanitasi air bersih bertenaga surya untuk kesehatan lingkungan pedesaan.",
  universityProgramSummary:
    "Fokus SDG 3 ITPLN mencakup program kesehatan mental mahasiswa (RELASI - Relawan Konsultasi), donor darah rutin 'Give Blood, Save Life', sentra vaksinasi umum bersama Dinkes DKI & IKAEL, kawasan tanpa rokok (Smoke-Free Campus), serta sarana olahraga terbuka bagi kampus dan publik.",

  healthPrograms: [
    {
      id: "relasi-mental-health",
      title: "Program RELASI (Relawan Konsultasi) Kesehatan Mental",
      provider: "Kementerian PSDM & Pemberdayaan Perempuan BEM KBM ITPLN bersama NOBEL Consulting",
      category: "Kesehatan Mental & Konseling Sebaya",
      description:
        "Program pembekalan intensif Peer Counselor (Konselor Sebaya) bagi mahasiswa terpilih untuk mendeteksi dini stres akademik, kecemasan, serta memberikan konseling psikologis melalui Art Therapy (My Secret Box) dan Badan Konseling Mahasiswa Kampus (BKMK).",
      highlights: [
        "Pelatihan teknik konseling sebaya dan case handling terstandarisasi",
        "Penerapan Art Therapy untuk relaksasi dan pemulihan kesehatan mental",
        "Layanan konseling pribadi, akademik, dan karir yang aman dan konfidensial"
      ],
      sourceUrl: "https://itpln.ac.id/id/mta5mq-itpln-peduli-kesehatan-mental.html/",
    
    },
    {
      id: "donor-darah-itpln",
      title: "Donor Darah Rutin 'Give Blood, Save Life'",
      provider: "Korps Sukarela (KSR) PMI ITPLN & Unit Transfusi Darah",
      category: "Aksi Kemanusiaan & Kesehatan Publik",
      description:
        "Kegiatan donor darah massal berkala yang diselenggarakan di kampus Menara PLN untuk memasok ketersediaan darah bagi rumah sakit rujukan dan pasien darurat di wilayah DKI Jakarta dan Banten.",
      highlights: [
        "Penyelenggaraan rutin setiap semester dengan ratusan kantong darah terkumpul",
        "Pemeriksaan kesehatan gratis (tekanan darah, hemoglobin, dan skrining awal)",
        "Kolaborasi aktif bersama Palang Merah Indonesia (PMI)"
      ]
    },
    {
      id: "vaksinasi-kesehatan-publik",
      title: "Sentra Vaksinasi & Layanan Kesehatan Masyarakat",
      provider: "ITPLN, IKAEL, dan Dinas Kesehatan DKI Jakarta",
      category: "Pencegahan Penyakit Menular",
      description:
        "Penyelenggaraan sentra vaksinasi massal gratis di lingkungan kampus ITPLN untuk mahasiswa, dosen, tenaga kependidikan, serta warga masyarakat umum sekitar Cengkareng dan Jakarta Barat.",
      highlights: [
        "Pelayanan vaksinasi gratis untuk ribuan warga dan sivitas akademika",
        "Audiensi pencegahan penyakit menular bersama otoritas kesehatan DKI",
        "Mitigasi protokol kesehatan kampus yang tangguh dan terintegrasi"
      ],
      sourceUrl: "https://listrikindonesia.com/kampus_it-pln_selenggarakan_vaksinasi_tahap_pertama_7904.htm",
    
    }
  ],

  healthFacilities: [
    {
      id: "fasilitas-olahraga",
      name: "Fasilitas Olahraga Kampus untuk Sivitas & Publik",
      type: "Kebugaran Fisik Terbuka",
      description:
        "ITPLN menyediakan prasarana olahraga komprehensif di area kampus yang dapat diakses oleh mahasiswa, dosen, serta masyarakat umum, meliputi lapangan basket, lapangan voli, jogging track, dan jalur sepeda kampus.",
      impact: "Mendukung gaya hidup aktif dan menjaga kebugaran jasmani seluruh sivitas akademika."
    },
    {
      id: "hotline-konseling",
      name: "Unit Konseling & Hotline Kesehatan Mahasiswa",
      type: "Layanan Konseling & Kesehatan Reproduksi",
      description:
        "Unit layanan konseling kampus yang dilengkapi nomor darurat/hotline khusus bagi mahasiswa dan staf untuk konsultasi psikologis, kesehatan reproduksi, serta relasi sosial.",
      impact: "Menjamin akses bantuan konseling yang cepat, bebas stigma, dan inklusif."
    },
    {
      id: "sanitasi-lingkungan",
      name: "Revitalisasi Prasarana Kesehatan Lingkungan (PKM)",
      type: "Pengabdian Kesehatan Masyarakat",
      description:
        "Penyediaan pompa air tenaga surya untuk sanitasi higienis di Sukarame Lebak, Dusun Cilatak, dan Pesantren At-Thumaaninah, serta revitalisasi drainase di Kelurahan Pinang, Tangerang.",
      impact: "Mencegah penyakit akibat air tercemar dan sanitasi buruk di kawasan perdesaan binaan."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Kawasan Tanpa Rokok (Smoke-Free Campus Policy)",
      description:
        "Merujuk pada Pedoman Akademik ITPLN Bab 44 Pasal 3, merokok di area kampus dikategorikan sebagai pelanggaran disiplin sedang guna menjamin udara bersih dan melindungi kesehatan paru-paru seluruh warga kampus."
    },
    {
      title: "Kebijakan Tanggap Darurat Kesehatan & Pandemi",
      description:
        "SOP protokol kesehatan kampus untuk penanganan darurat penyakit menular, fasilitas isolasi sementara, serta jaminan akses pengobatan bagi mahasiswa rantau."
    },
    {
      title: "Program Kebugaran & Olahraga Mingguan Sivitas",
      description:
        "Pemberian waktu khusus kegiatan senam bersama dan bersepeda (Gowes ITPLN) guna menjaga kesehatan kardiovaskular dan produktivitas kerja pegawai."
    }
  ]
};

