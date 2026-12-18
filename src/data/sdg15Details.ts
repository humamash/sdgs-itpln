export interface TerrestrialProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface LandConservationItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG15FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  landPrograms: TerrestrialProgramItem[];
  conservationFacilities: LandConservationItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG15_OFFICIAL_DATA: SDG15FullData = {
  goalNumber: 15,
  unMandateTitle: "Protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification, and halt and reverse land degradation and halt biodiversity loss",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 15 bertekad melindungi, memulihkan, dan mempromosikan pemanfaatan berkelanjutan ekosistem daratan, mengelola hutan secara lestari, menghentikan degradasi lahan, serta membendung kepunahan keanekaragaman hayati. Institut Teknologi PLN (ITPLN) berkontribusi melalui kebijakan Green Campus, riset rantai pasok biomassa ramah lingkungan tanpa deforestasi, reklamasi lahan kritis menggunakan material stabilisasi FABA, serta konservasi daerah tangkapan air dan penanaman vegetasi pelindung tanah di desa binaan.",
  universityProgramSummary:
    "Langkah konkret SDG 15 ITPLN tercermin dalam penegakan SK Green Campus 2020 untuk konservasi kanopi pohon dan resapan biopori di Menara PLN, riset pemanfaatan biomassa ranting pangkasan kota dan limbah pertanian (bukan kayu hutan alam) untuk ko-firing PLTU, formulasi geopolimer FABA untuk remediasi dan stabilisasi tanah bekas tambang, aksi penanaman pohon buah dan konservasi mata air perdesaan di Sumedang dan Lebak, serta larangan penggunaan pestisida kimia beracun di lanskap universitas.",

  landPrograms: [
    {
      id: "biomassa-tanpa-deforestasi",
      title: "Riset Standarisasi Pasokan Biomassa Non-Deforestasi untuk Ko-Firing",
      provider: "Fakultas Teknologi dan Bisnis Energi (FTBE) ITPLN & PT PLN Nusantara Power",
      category: "Keberlanjutan Ekosistem Hutan & Bioenergi",
      description:
        "Pengembangan rantai pasok biomassa energi berbasis limbah serbuk gergaji kayu industri, sekam padi, dan sampah pelet kota untuk menggantikan batu bara tanpa merusak tegakan hutan primer.",
      highlights: [
        "Verifikasi ketat asal-usul biomassa bersertifikasi lacak-balak lestari",
        "Pemanfaatan lahan kritis tandus untuk penanaman tanaman energi (kaliandra merah)",
        "Pengurangan emisi karbon pembangkit termal sekaligus mencegah deforestasi ilegal"
      ]
    },
    {
      id: "rehabilitasi-lahan-faba",
      title: "Riset Stabilisasi Lahan Rusak & Reklamasi Tambang Berbasis FABA",
      provider: "Laboratorium Mekanika Tanah & Rekayasa Material ITPLN",
      category: "Pemulihan Lahan Kritis (Land Restoration)",
      description:
        "Pemanfaatan senyawa silika-alumina pada Fly Ash dan Bottom Ash terakreditasi untuk menetralkan keasaman tanah bekas tambang, meningkatkan kepadatan tanah labil, dan memperbaiki struktur hara tanaman revegetasi.",
      highlights: [
        "Uji netralisasi air asam tambang (AAT) menggunakan lapisan dasar geopolimer",
        "Peningkatan daya dukung tanah untuk penanaman kembali pohon endemik lokal",
        "Aplikasi ekonomi sirkular yang mengubah produk samping pembakaran menjadi agen restorasi"
      ]
    },
    {
      id: "konservasi-mata-air-sumedang",
      title: "PKM Konservasi Daerah Tangkapan Air & Penghijauan di Tanjungsari Sumedang",
      provider: "Tim Pengabdian Kepada Masyarakat FKET & FTBE ITPLN",
      category: "Konservasi Tanah & Tata Air Perdesaan",
      description:
        "Program penanaman bibit pohon berakar dalam penahan erosi dan pembuatan rorak resapan air di lereng bukit sekitar Pondok Pesantren Khoiru Ummah, Desa Margajaya, Tanjungsari, Sumedang guna mencegah longsor dan menjaga kelestarian debit mata air warga.",
      highlights: [
        "Penanaman ratusan bibit pohon keras produktif (bambu, aren, dan tanaman buah)",
        "Edukasi konservasi lereng terasering ramah lingkungan bagi santri dan masyarakat tani",
        "Pengamanan pasokan air tanah alami untuk kebutuhan domestik dan pertanian perdesaan"
      ],
    }
  ],

  conservationFacilities: [
    {
      id: "arboretum-kanopi-kampus",
      name: "Ruang Terbuka Hijau & Kanopi Hayati Kampus Duri Kosambi",
      type: "Konservasi Keanekaragaman Hayati Perkotaan",
      description:
        "Area konservasi pohon rindang di dalam kampus Menara PLN yang menampung puluhan spesies pohon peneduh, tanaman penyerap timbal udara, serta menjadi habitat burung gereja dan serangga penyerbuk perkotaan.",
      impact: "Menurunkan efek pulau panas (*urban heat island*) dan melestarikan biodiversitas lokal."
    },
    {
      id: "jaringan-lubang-biopori-sumur",
      name: "Jaringan Ratusan Lubang Resapan Biopori & Sumur Resapan",
      type: "Infrastruktur Konservasi Air Tanah & Kesuburan",
      description:
        "Instalasi lubang biopori silinder di sekeliling taman kampus yang diisi serasah dedaunan kering untuk memicu aktivitas cacing tanah, menyuburkan lapisan humus, dan memaksimalkan infiltrasi air hujan ke dalam akuifer.",
      impact: "Mencegah genangan air hujan permukaan dan mengisi kembali cadangan air tanah Jakarta Barat."
    }
  ],

  keyPolicies: [
    {
      title: "SK Green Campus 2020 tentang Perlindungan Ruang Terbuka Hijau Kampus",
      description:
        "Ketentuan wajib mempertahankan minimal 30% luas lahan kampus sebagai ruang terbuka hijau bervegetasi dan larangan penebangan pohon pelindung tanpa izin tertulis pimpinan universitas."
    },
    {
      title: "Kebijakan Lanskap Ramah Lingkungan Bebas Pestisida Kimia Sintetik",
      description:
        "Penggunaan kompos organik hasil olahan mandiri untuk pemupukan taman kampus dan larangan pemakaian pestisida herbisida kimia sintetik yang dapat merusak mikrobioma tanah."
    },
    {
      title: "Standar Verifikasi Keberlanjutan Pasokan Bahan Bakar Nabati",
      description:
        "Prinsip operasional riset dan laboratorium yang mewajibkan seluruh bahan bakar biomassa berasal dari limbah terbarukan yang tidak mengonversi kawasan hutan lindung atau gambut."
    }
  ]
};

