export interface GenderProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface GenderFacilityPolicy {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG05FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  genderPrograms: GenderProgramItem[];
  facilitiesAndPolicies: GenderFacilityPolicy[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG05_OFFICIAL_DATA: SDG05FullData = {
  goalNumber: 5,
  unMandateTitle: "Achieve gender equality and empower all women and girls",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 5 bertekad mencapai kesetaraan gender dan memberdayakan semua perempuan serta anak perempuan, selaras dengan konvensi CEDAW (Convention on the Elimination of All Forms of Discrimination against Women) dan Deklarasi Beijing. Di sektor teknik ketenagalistrikan yang secara historis didominasi laki-laki, ITPLN memimpin pembongkaran stereotip dengan program afirmasi insinyur perempuan (Women in Energy / STEM), pendampingan karir, fasilitas penitipan anak (childcare), dan cuti maternitas yang terjamin.",
  universityProgramSummary:
    "Langkah progresif ITPLN dalam SDG 5 mencakup skema penerimaan dan afirmasi beasiswa bagi mahasiswi di bidang teknik (Women in STEM & Papua Scholarship), mentoring kepemimpinan perempuan bersama Kementerian Pemberdayaan Perempuan BEM KBM ITPLN, fasilitas daycare / childcare kampus untuk dosen dan mahasiswa, serta kebijakan ketat anti-diskriminasi berbasis UU Ketenagakerjaan No. 13/2003.",

  genderPrograms: [
    {
      id: "women-in-stem-energy",
      title: "Pemberdayaan Insinyur Perempuan (Women in Energy & STEM)",
      provider: "Kementerian Pemberdayaan Perempuan BEM KBM ITPLN & Rektorat",
      category: "Inklusivitas Bidang Teknik (STEM)",
      description:
        "Program khusus untuk mendorong partisipasi aktif mahasiswi dalam disiplin ilmu keteknikan yang selama ini kurang terwakili (underrepresented subjects) seperti teknik tegangan tinggi, sistem tenaga listrik, dan teknik mesin energi.",
      highlights: [
        "Skema bimbingan dan mentoring khusus kepemimpinan insinyur wanita",
        "Penjaringan bakat mahasiswi teknik dalam kompetisi inovasi energi terbarukan",
        "Apresiasi prestasi mahasiswi: Juara 2 Museum Listrik dan Energi Baru Bootcamp"
      ],
    },
    {
      id: "afirmasi-beasiswa-gender",
      title: "Skema Transparansi Gender Penerima Beasiswa Kampus",
      provider: "YBM PLN & Pemda Papua",
      category: "Akses Pendidikan yang Setara",
      description:
        "ITPLN memastikan transparansi data gender dalam alokasi beasiswa pendidikan tinggi, memberikan peluang yang setara bagi siswi-siswi berprestasi dari seluruh penjuru Nusantara dan kawasan 3T.",
      highlights: [
        "Pencantuman kuota gender terbuka pada penerima beasiswa YBM PLN Cahaya Pintar",
        "Keterwakilan mahasiswi dalam program Beasiswa Penuh 65 Siswa Unggul Pemda Papua",
        "Peluang magang dan rekrutmen kerja setara di holding BUMN sektor energi"
      ],
      sourceUrl: "https://infopmb.itpln.ac.id/65-orang-siswa-baru-beasiswa-penuh-dari-pemda-papua/",
    
    },
    {
      id: "mentoring-karir-perempuan",
      title: "Women Mentoring & Professional Leadership Scheme",
      provider: "Ikatan Alumni ITPLN (IKAEL) & Women in Mining and Energy",
      category: "Mentoring Karir & Jejaring Profesional",
      description:
        "Program pendampingan satu lawan satu (one-on-one mentorship) oleh alumni insinyur perempuan terkemuka kepada mahasiswi tingkat akhir untuk mempersiapkan transisi karir ke industri ketenagalistrikan global.",
      highlights: [
        "Sesi sharing tantangan lapangan dan tips kepemimpinan di gardu induk & pembangkit",
        "Pelatihan negosiasi karir, self-advocacy, dan kesiapan sertifikasi insinyur profesional",
        "Pemantauan pelacakan rasio kelulusan sarjana perempuan (tracking graduation rate)"
      ]
    }
  ],

  facilitiesAndPolicies: [
    {
      id: "childcare-at-itpln",
      name: "Fasilitas Penitipan Anak (Childcare & Daycare at ITPLN)",
      type: "Fasilitas Kesejahteraan Ramah Keluarga",
      description:
        "Penyediaan sarana ruang penitipan anak dan ruang laktasi yang higienis di kampus Menara PLN untuk mendukung dosen, tenaga kependidikan, serta mahasiswa yang telah berkeluarga agar dapat menjalankan tugas tridharma tanpa hambatan.",
      impact: "Mendukung keseimbangan kehidupan keluarga dan karir (work-life balance) serta menekan angka putus kuliah ibu muda.",
      sourceUrl: "https://online.fliphtml5.com/qlbfw/qxyu/#p=6",
    
    },
    {
      id: "anti-diskriminasi-cedaw",
      name: "Kebijakan Non-Diskriminasi & Perlindungan Pelapor (Whistleblowing)",
      type: "Perlindungan Hak Asasi & Kesetaraan",
      description:
        "Penerapan standar konvensi internasional CEDAW dan UU RI No. 13/2003 tentang Ketenagakerjaan. ITPLN memiliki mekanisme pelaporan pengaduan pelecehan atau diskriminasi dengan jaminan perlindungan penuh bagi identitas pelapor.",
      impact: "Menciptakan iklim akademik yang aman, bermartabat, dan bebas dari segala bentuk diskriminasi gender.",
      sourceUrl: "https://pih.kemlu.go.id/files/UU_1984_7.pdf",
    
    },
    {
      id: "maternity-paternity-policy",
      name: "Kebijakan Cuti Melahirkan & Cuti Ayah Berbayar",
      type: "Kebijakan Hak Reproduksi & Pengasuhan",
      description:
        "Merujuk pada Peraturan Perusahaan ITPLN Bab 5 Pasal 85, institusi memberikan hak cuti melahirkan (maternity leave) berbayar penuh bagi karyawati serta cuti pendampingan kelahiran anak (paternity leave) bagi staf pria.",
      impact: "Menjamin pemulihan kesehatan ibu dan keterlibatan aktif ayah dalam pengasuhan awal anak."
    }
  ],

  keyPolicies: [
    {
      title: "Target Peningkatan Proporsi Akademisi Perempuan Senior",
      description:
        "ITPLN aktif mendorong keterlibatan dosen perempuan dalam jabatan fungsional lektor kepala dan guru besar (profesor) di bidang rekayasa teknologi kelistrikan dan transisi energi."
    },
    {
      title: "Prosedur Bebas Pelecehan & Satgas PPKS Kampus",
      description:
        "Pembentukan Satuan Tugas Pencegahan dan Penanganan Kekerasan Seksual (Satgas PPKS) independen sesuai Permendikbudristek untuk menangani laporan secara adil dan transparan."
    },
    {
      title: "Perekrutan Dosen & Karyawan Berbasis Kesetaraan Meritokrasi",
      description:
        "Proses rekrutmen dosen tetap dan tenaga kependidikan ITPLN bebas bias gender, menjamin kesempatan yang sama pada jenjang karir struktural kampus."
    }
  ]
};

