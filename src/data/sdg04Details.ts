export interface EducationProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface AcademicAchievementItem {
  id: string;
  title: string;
  scope: string;
  description: string;
  recognition: string;
  sourceUrl?: string;
}

export interface SDG04FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  educationPrograms: EducationProgramItem[];
  achievements: AcademicAchievementItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG04_OFFICIAL_DATA: SDG04FullData = {
  goalNumber: 4,
  unMandateTitle: "Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 4 berfokus pada pendidikan berkualitas yang inklusif, merata, serta peluang pembelajaran sepanjang hayat (lifelong learning) bagi semua. ITPLN mengimplementasikan kurikulum teknik berstandar internasional IABEE, sertifikasi keinsinyuran PII, pembelajaran langsung bersama industri global, beasiswa afirmasi APERTI BUMN, dan pelatihan vokasi terbuka untuk publik.",
  universityProgramSummary:
    "Keunggulan SDG 4 ITPLN ditandai dengan Akreditasi BAN-PT Unggul & IABEE Internasional, Sekolah Vokasi & ITCC untuk sertifikasi kompetensi publik, kuliah langsung bersama industri (GE Automation Australia, NEC Power, BAPETEN), serta sapu bersih kejuaraan karya ilmiah nasional (PJCI Symposium & National Electrical Power System Competition 2024).",

  educationPrograms: [
    {
      id: "lifelong-learning-vokasi",
      title: "Sekolah Vokasi & ITPLN Certification Center (ITCC)",
      provider: "Sekolah Vokasi ITPLN & Lembaga Sertifikasi Profesi (LSP)",
      category: "Pembelajaran Sepanjang Hayat (Lifelong Learning)",
      description:
        "Pusat pendidikan vokasi dan kursus singkat (short courses) yang terbuka bagi masyarakat umum, alumni, dan teknisi industri untuk meningkatkan keterampilan praktis bidang kelistrikan, K3 listrik, dan otomasi industri.",
      highlights: [
        "Sertifikasi kompetensi K3 Listrik dan Umum terstandarisasi BNSP",
        "Pelatihan konversi dan perakitan Electric Motorcycle bagi mahasiswa dan teknisi",
        "Diseminasi teknologi Smart Meters & smart energy gratis untuk publik melalui Webinar PPSDM KEBTKE"
      ],
      sourceUrl: "https://itcc.itpln.ac.id/",
    
    },
    {
      id: "kuliah-industri-global",
      title: "Program Kuliah Langsung Bersama Industri Global",
      provider: "Kemitraan Industri ITPLN (GE Automation, NEC Power, PLN Group)",
      category: "Link and Match Pendidikan Tinggi",
      description:
        "Integrasi praktisi industri internasional ke dalam ruang kelas perkuliahan ITPLN, memberikan pengalaman mutakhir tentang teknologi jaringan cerdas (smart grid), energi terbarukan, dan sistem otomasi ketenagalistrikan.",
      highlights: [
        "Kuliah umum teknologi energi terbarukan bersama GE Automation Australia",
        "Kerjasama riset dan transfer teknologi bersama NEC Power & Institute for Advance Engineering",
        "Program Magang MBKM Bersertifikat langsung di unit operasional holding PLN Group"
      ]
    },
    {
      id: "education-outreach-beyond",
      title: "Edukasi Robotik & Literasi Digital Komunitas Luar Kampus (PKM)",
      provider: "Dosen & Mahasiswa ITPLN",
      category: "Jangkauan Edukasi Komunitas (Outreach)",
      description:
        "Program pengabdian masyarakat dosen dan mahasiswa ITPLN dalam mentransfer keahlian teknologi ke sekolah-sekolah dan pesantren di sekitar wilayah penyangga ibu kota dan Banten.",
      highlights: [
        "Pelatihan Robotic System bagi santri di Pondok Pesantren Ashiddiqiyah 2 Batu Ceper, Tangerang",
        "Revitalisasi media informasi digital dan website MAN 12 Jakarta",
        "Edukasi transisi energi dan pengembangan Desa Mandiri Energi di Kabupaten Serang"
      ]
    }
  ],

  achievements: [
    {
      id: "pjci-symposium-2024",
      title: "Sapu Bersih Kejuaraan Karya Ilmiah & Poster PJCI Symposium 2024",
      scope: "Nasional",
      description:
        "Delegasi mahasiswa ITPLN memborong gelar juara pada simposium Prakarsa Jaringan Cerdas Indonesia (PJCI) melalui inovasi microgrid dan integrasi PLTS atap cerdas.",
      recognition: "Juara Umum Karya Ilmiah & Poster Smart Grid 2024"
    },
    {
      id: "nepsc-competition-2024",
      title: "Juara 1 National Electrical Power System Competition 2024",
      scope: "Nasional",
      description:
        "Mahasiswa ITPLN meraih peringkat pertama nasional dalam kompetisi analisis keandalan sistem tenaga listrik yang diselenggarakan di Yogyakarta.",
      recognition: "1st Place Winner National Power System Competition"
    },
    {
      id: "anugerah-diktiristek-2023",
      title: "Tiga Besar Anugerah Diktiristek: Kerja Sama Industri Terbaik",
      scope: "Kementerian Pendidikan Tinggi RI",
      description:
        "Pengakuan resmi pemerintah atas kepeloporan ITPLN dalam membangun kemitraan kurikulum terintegrasi, riset matching fund, dan penyerapan lulusan bersama industri BUMN.",
      recognition: "Top 3 Perguruan Tinggi Kerja Sama Industri Terbaik Se-Indonesia"
    }
  ],

  keyPolicies: [
    {
      title: "Kurikulum Berstandar Internasional IABEE & Sertifikasi PII",
      description:
        "Seluruh program studi keteknikan ITPLN mengadopsi Outcome-Based Education (OBE) yang diakreditasi internasional oleh IABEE serta terhubung dengan Sertifikasi Insinyur Profesional Persatuan Insinyur Indonesia (PII)."
    },
    {
      title: "Kebijakan Akses Pembelajaran Terbuka (Lifelong Learning Access)",
      description:
        "Merujuk pada Peraturan Perusahaan Bab 8 Pasal E, ITPLN menyediakan repositori riset digital terbuka, webinar sains berkala, dan fasilitas perpustakaan modern yang dapat diakses oleh civitas dan praktisi luar kampus."
    },
    {
      title: "Kemitraan Pendidikan Universitas Kelas Dunia",
      description:
        "Nota kesepahaman tridharma perguruan tinggi dan program gelar ganda (joint degree/credit transfer) bersama University of Melbourne, Monash University, Queensland University, dan UNITEN Malaysia."
    }
  ]
};

