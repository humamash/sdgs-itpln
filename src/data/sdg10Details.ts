export interface EquityProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface DisabilitySupportItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG10FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  equityPrograms: EquityProgramItem[];
  accessibilityServices: DisabilitySupportItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG10_OFFICIAL_DATA: SDG10FullData = {
  goalNumber: 10,
  unMandateTitle: "Reduce inequality within and among countries",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 10 menargetkan pengurangan ketimpangan pendapatan, akses kesempatan, dan perlakuan hukum di dalam maupun antar negara. Institut Teknologi PLN (ITPLN) berkomitmen memastikan setiap individu memiliki akses yang setara terhadap pendidikan tinggi teknik kelas dunia melalui kebijakan penerimaan inklusif, afirmasi putra-putri daerah 3T dan Papua, fasilitas ramah disabilitas, serta perlindungan ketat dari kekerasan seksual dan diskriminasi melalui Satgas PPKS.",
  universityProgramSummary:
    "Langkah strategis SDG 10 ITPLN meliputi kebijakan penerimaan mahasiswa non-diskriminatif (Non-discriminatory admissions policy), program afirmasi beasiswa daerah tertinggal (Program Beasiswa KTI Gemilang PLN EPI & Beasiswa Afirmasi Papua), pembentukan Pejabat Keberagaman (University Diversity Officer), fasilitas dan skema akses ramah disabilitas (Disability access scheme), serta penerbitan SK Rektor No. 0434 tentang Satuan Tugas Pencegahan dan Penanganan Kekerasan Seksual (Satgas PPKS).",

  equityPrograms: [
    {
      id: "beasiswa-kti-gemilang",
      title: "Program Beasiswa KTI Gemilang & Afirmasi Indonesia Timur",
      provider: "Kolaborasi ITPLN & PT PLN Energi Primer Indonesia (PLN EPI)",
      category: "Pemerataan Akses Pendidikan Daerah 3T",
      description:
        "Program beasiswa penuh dan ikatan pembinaan kompetensi bagi generasi muda berprestasi dari wilayah Kawasan Timur Indonesia (KTI) guna mencetak insinyur lokal yang siap membangun kelistrikan di daerah asal mereka.",
      highlights: [
        "Pembiayaan biaya kuliah 100% ditambah tunjangan biaya hidup bulanan",
        "Mentoring akademik intensif untuk memastikan adaptasi kurikulum teknik",
        "Penyediaan jalur magang prioritas di unit pembangkit dan distribusi PLN EPI"
      ],
      sourceUrl: "https://sttpln-my.sharepoint.com/:b:/g/personal/renbang_itpln_ac_id/EVdCJTA-OMxIlXTl2-h8xVwBXTvE12esrlo4mANusLoCRw?e=GVCSvH",
    
    },
    {
      id: "satgas-ppks-itpln",
      title: "Satuan Tugas Pencegahan & Penanganan Kekerasan Seksual (Satgas PPKS)",
      provider: "Rektorat ITPLN & Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi",
      category: "Perlindungan Hak Asasi & Rasa Aman Kampus",
      description:
        "Unit independen tingkat institut yang dibentuk berdasarkan SK 0434 dan Permendikbudristek No. 30/2021 untuk mencegah diskriminasi berbasis gender, menerima aduan kekerasan seksual, serta memberikan pendampingan hukum dan psikologis bagi korban.",
      highlights: [
        "Keanggotaan berimbang antara perwakilan dosen, tenaga kependidikan, dan mahasiswa",
        "Kanal pengaduan rahasia (whistleblowing system) dengan perlindungan identitas korban",
        "Sosialisasi rutin anti-pelecehan seksual pada masa orientasi mahasiswa baru"
      ],
    },
    {
      id: "jalur-afirmasi-santri-dhuafa",
      title: "Jalur Seleksi Afirmasi Santri, Hafidz Quran & Keluarga Prasejahtera",
      provider: "Biro Admisi ITPLN bersama Yayasan Baitul Maal (YBM) PLN",
      category: "Inklusivitas Latar Belakang Sosial & Religi",
      description:
        "Skema penerimaan mahasiswa baru jalur khusus yang memberikan kuota dan beasiswa bagi lulusan pesantren berprestasi serta anak dari keluarga ekonomi kuintil terbawah tanpa memandang latar belakang primordial.",
      highlights: [
        "Bebas biaya uang pangkal (UP3) dan potongan SPP semester",
        "Pemberian asrama mahasiswa dan pembinaan kepemimpinan berkarakter",
        "Pemantauan indeks prestasi kumulatif (IPK) dan konseling akademik berkesinambungan"
      ]
    }
  ],

  accessibilityServices: [
    {
      id: "fasilitas-ramah-disabilitas",
      name: "Infrastruktur Kampus Ramah Disabilitas (Accessible Facilities)",
      type: "Aksesibilitas Fisik Gedung",
      description:
        "Penyediaan ramp kursi roda di lobi utama gedung Menara PLN, lift prioritas dengan penanda braille dan audio, serta toilet khusus difabel di setiap lantai gedung perkuliahan.",
      impact: "Memastikan akses mobilitas yang mandiri, aman, dan setara bagi seluruh sivitas berkebutuhan khusus."
    },
    {
      id: "layanan-pendampingan-difabel",
      name: "Skema Bantuan Pembelajaran Disabilitas (Disability Support Services)",
      type: "Akomodasi Pembelajaran Khusus",
      description:
        "Fasilitas peminjaman perangkat lunak screen reader bagi mahasiswa tunanetra, penyediaan transkrip teks materi kuliah, serta pendampingan asisten saat ujian dan praktikum lab.",
      impact: "Meniadakan hambatan belajar dalam menyelesaikan kurikulum sarjana teknik."
    },
    {
      id: "diversity-officer-office",
      name: "Unit Pejabat Keberagaman Kampus (University Diversity Officer)",
      type: "Konseling & Advokasi Keberagaman",
      description:
        "Pejabat khusus yang bertugas memantau indikator keberagaman etnis, suku, agama, dan gender di kampus serta menyelesaikan perselisihan berbasis prasangka primordial.",
      impact: "Menciptakan lingkungan multikultural yang guyub, toleran, dan saling menghargai."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Penerimaan Mahasiswa Non-Diskriminatif (Non-Discriminatory Admissions)",
      description:
        "Standar operasional penerimaan mahasiswa baru yang secara mutlak melarang diskriminasi berdasarkan suku, agama, ras, gender, kondisi fisik, maupun orientasi politik."
    },
    {
      title: "Kebijakan Akomodasi Khusus Disabilitas (Disability Accommodation Policy)",
      description:
        "Hak resmi bagi mahasiswa atau staf berkebutuhan khusus untuk memperoleh penyesuaian waktu ujian, penempatan ruang kuliah di lantai dasar, dan fleksibilitas penugasan."
    },
    {
      title: "SK Rektor No. 0434 tentang Tata Tertib Kampus Bebas Kekerasan & Intimidasi",
      description:
        "Regulasi hukum kampus yang memuat sanksi tegas hingga pemecatan atau pemberhentian tetap (DO) bagi pelaku perundungan (*bullying*), diskriminasi rasial, maupun pelecehan seksual."
    }
  ]
};

