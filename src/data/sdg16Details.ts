export interface GovernanceItem {
  id: string;
  title: string;
  category: string;
  provider: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface InstitutionalPillarItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG16FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  governancePrograms: GovernanceItem[];
  institutionalPillars: InstitutionalPillarItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG16_OFFICIAL_DATA: SDG16FullData = {
  goalNumber: 16,
  unMandateTitle: "Promote peaceful and inclusive societies for sustainable development, provide access to justice for all and build effective, accountable and inclusive institutions at all levels",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 16 berfokus pada terciptanya masyarakat yang damai, adil, dan inklusif, penjaminan akses keadilan bagi semua, serta pembangunan institusi yang efektif, akuntabel, dan transparan di semua tingkatan. Institut Teknologi PLN (ITPLN) menegakkan tata kelola perguruan tinggi yang bersih (Good University Governance) melalui Statuta ITPLN 2020, sistem pemilihan senat dan perwakilan mahasiswa yang demokratis, kepatuhan Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001, perlindungan kebebasan mimbar akademik, serta kontribusi aktif rektor dan dosen sebagai dewan penasihat teknis energi bagi pemerintah dan DPR-RI.",
  universityProgramSummary:
    "Landasan SDG 16 ITPLN mencakup Pemilihan Senat Akademik yang representatif dan demokratis (Elected representation), kebebasan berserikat Badan Eksekutif Mahasiswa (BEM KBM ITPLN), sinergi keamanan bersama aparat penegak hukum dan pemangku kepentingan lokal (Polsek, Koramil, Kelurahan), komitmen tegas anti-korupsi dan anti-penyuapan (SMAP ISO 37001), Pedoman Kebebasan Mimbar Akademik 2020, kontribusi Rektor di Dewan Riset Nasional (DRN), pembuatan standardisasi Smart Meter untuk PT PLN (Persero), serta audiensi kebijakan regulasi energi dengan DPR-RI.",

  governancePrograms: [
    {
      id: "penasihat-energi-drn-dpr",
      title: "Kontribusi Penasihat Teknis Nasional di DRN & Dialog Kebijakan DPR-RI",
      category: "Nasihat Ahli untuk Pembuat Kebijakan (Policy Outreach)",
      provider: "Rektorat ITPLN & Komisi Teknis Energi Dewan Riset Nasional",
      description:
        "Keterlibatan pimpinan dan dosen pakar ITPLN dalam memberikan pertimbangan strategis kepada Dewan Riset Nasional (DRN) serta berdialog langsung dengan Komisi VII DPR-RI mengenai peta jalan transisi energi, tarif tenaga listrik berkeadilan, dan kemandirian teknologi nasional.",
      highlights: [
        "Keanggotaan resmi pimpinan universitas di Komisi Teknis Energi Dewan Riset Nasional",
        "Pemberian pandangan akademis dan masukan naskah akademik regulasi energi di DPR-RI",
        "Penyusunan rekomendasi mitigasi hambatan teknis dekarbonisasi utilitas listrik nasional"
      ],
    },
    {
      id: "sinergi-aparat-penegak-hukum",
      title: "Sinergi Keamanan & Ketertiban Bersama Aparat Penegak Hukum",
      category: "Keterlibatan Pemangku Kepentingan Lokal (Stakeholder Engagement)",
      provider: "Bagian Keamanan Kampus ITPLN, Polsek Cengkareng & Koramil",
      description:
        "Kerja sama terstruktur antara ITPLN dengan Kepolisian, TNI, dan aparat pemerintahan kelurahan Duri Kosambi untuk menjaga kondusivitas lingkungan, pencegahan kriminalitas, peredaran narkoba, serta penanganan konflik horizontal secara damai.",
      highlights: [
        "Koordinasi intelijen terpadu untuk mendeteksi dini potensi gangguan keamanan warga",
        "Sosialisasi tertib hukum dan bahaya narkotika pada masa orientasi mahasiswa",
        "Forum musyawarah berkala bersama tokoh masyarakat dan aparat wilayah sekitar kampus"
      ],
    },
    {
      id: "demokrasi-bem-mahasiswa",
      title: "Badan Eksekutif Mahasiswa (BEM) & Perwakilan Mahasiswa Berdaulat",
      category: "Partisipasi Mahasiswa & Demokrasi Kampus",
      provider: "Komisi Pemilihan Umum Mahasiswa (KPUM) & BEM KBM ITPLN",
      description:
        "Penyelenggaraan pemilihan umum raya mahasiswa tahunan secara langsung, umum, bebas, dan rahasia (Luber-Jurdil) untuk memilih Presiden Mahasiswa dan Dewan Perwakilan Mahasiswa sebagai mitra kritis dan solutif pimpinan universitas.",
      highlights: [
        "Jaminan hak bersuara dan menyalurkan aspirasi bagi seluruh mahasiswa aktif",
        "Pengelolaan anggaran kegiatan kemahasiswaan yang transparan dan dapat diaudit",
        "Ruang advokasi pembebasan/keringanan biaya kuliah bagi rekan mahasiswa yang terdampak krisis"
      ],
    }
  ],

  institutionalPillars: [
    {
      id: "smap-iso-37001",
      name: "Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001",
      type: "Integritas & Anti-Korupsi Institusi",
      description:
        "Pemberlakuan sertifikasi SMAP ISO 37001 yang mewajibkan uji kelayakan (*due diligence*) terhadap seluruh mitra pengadaan barang/jasa, penolakan gratifikasi uang pelicin, serta sanksi pemutusan kerja dan pelaporan pidana bagi oknum yang terbukti korupsi.",
      impact: "Menciptakan birokrasi kampus yang berintegritas tinggi, akuntabel, dan bebas pemerasan."
    },
    {
      id: "senat-akademik-terpilih",
      name: "Senat Akademik ITPLN & Keterwakilan Dosen Terpilih",
      type: "Badan Tata Kelola Normatif Tertinggi",
      description:
        "Lembaga kolegial pengambil keputusan akademik tertinggi yang terdiri dari Rektor, Wakil Rektor, Dekan Fakultas, Direktur Program, dan anggota perwakilan dosen yang dipilih secara demokratis oleh sivitas fakultas.",
      impact: "Menjamin proses pengambilan keputusan strategis dilakukan secara transparan dan berimbang."
    },
    {
      id: "kebebasan-mimbar-akademik",
      name: "Kebijakan Otonomi Keilmuan & Kebebasan Mimbar Akademik",
      type: "Perlindungan Hak Kebebasan Berpendapat",
      description:
        "Pedoman Akademik ITPLN yang menjamin perlindungan hukum bagi dosen dan mahasiswa dalam menyampaikan pandangan keilmuan, mengkritisi kebijakan energi, mempublikasikan temuan riset, dan menyelenggarakan forum ilmiah terbuka tanpa sensor otoritarian.",
      impact: "Membina budaya ilmiah yang kritis, jujur, objektif, dan berorientasi kebenaran faktual."
    }
  ],

  keyPolicies: [
    {
      title: "Statuta Institut Teknologi PLN 2020 (Dokumen Hukum Tertinggi)",
      description:
        "Pedoman konstitusional utama yang mengatur struktur organisasi, sistem akuntabilitas manajerial, etika dosen dan pegawai, serta hak-kewajiban seluruh sivitas akademika Menara PLN."
    },
    {
      title: "Sistem Pengaduan Pelanggaran Rahasia (Whistleblowing System ITPLN)",
      description:
        "Kanal pengaduan daring terenkripsi yang memungkinkan sivitas atau publik melaporkan dugaan korupsi, kecurangan nilai, konflik kepentingan, atau pelanggaran etik dengan kerahasiaan identitas terjamin."
    },
    {
      title: "Kepatuhan Regulasi Keterbukaan Informasi & Audit Finansial Publik",
      description:
        "Kewajiban audit laporan keuangan tahunan oleh Kantor Akuntan Publik (KAP) independen bereputasi serta publikasi kinerja akademik secara periodik ke Kemendikbudristek."
    }
  ]
};

