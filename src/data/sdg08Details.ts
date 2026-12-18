export interface EconomicProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface LaborStandardItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG08FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  workPrograms: EconomicProgramItem[];
  laborStandards: LaborStandardItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG08_OFFICIAL_DATA: SDG08FullData = {
  goalNumber: 8,
  unMandateTitle: "Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 8 menegaskan bahwa pekerjaan layak, penciptaan lapangan kerja, perlindungan sosial, hak-hak pekerja, serta dialog sosial yang sehat adalah fondasi integral Agenda 2030. Di lingkungan Institut Teknologi PLN (ITPLN), komitmen diwujudkan melalui penjaminan upah layak hidup, kesetaraan skala upah tanpa bias gender, perlindungan hak pekerja alih daya (outsourcing), kebebasan berserikat, serta pelatihan kewirausahaan dan keahlian teknik untuk memicu ekonomi sirkular lokal.",
  universityProgramSummary:
    "Fokus SDG 8 ITPLN mencakup kebijakan upah layak (Living Wage) dan evaluasi skala gaji berkeadilan gender, jaminan hak pekerja outsourcing setara, kebebasan berserikat (Employment Practice Unions), pelatihan K3 Listrik & Umum bersertifikasi, serta pengabdian masyarakat untuk kemandirian ekonomi UMKM perdesaan (seperti UMKM Olahan Kentang Mustofa Desa Pasirangin Cileungsi dan kemitraan peningkatan SDM kelistrikan Pemkab Natuna).",

  workPrograms: [
    {
      id: "pemberdayaan-umkm-pasirangin",
      title: "Pelatihan & Pembinaan Produksi Olahan Pangan UMKM Desa Pasirangin",
      provider: "Tim Pengabdian Kepada Masyarakat (PKM) Dosen & Mahasiswa ITPLN",
      category: "Pertumbuhan Ekonomi Lokal & Kewirausahaan",
      description:
        "Program pembinaan kewirausahaan dan mekanisasi teknologi pengolahan pangan bagi warga Desa Pasirangin, Cileungsi untuk memproduksi komoditas bernilai tambah tinggi (Kentang Mustofa) guna meningkatkan pendapatan keluarga secara berkelanjutan.",
      highlights: [
        "Pelatihan standar higienitas pengolahan dan pengemasan produk kedap udara",
        "Pemberian bantuan alat pemotong mekanis untuk meningkatkan efisiensi panen",
        "Edukasi pembukuan finansial sederhana dan strategi pemasaran digital desa"
      ],
    },
    {
      id: "kemitraan-sdm-pemkab-natuna",
      title: "Kemitraan Peningkatan Kualitas SDM Ketenagalistrikan Daerah Terdepan (3T)",
      provider: "Rektorat ITPLN & Pemerintah Kabupaten Natuna",
      category: "Kesiapan Kerja & Sertifikasi Tenaga Ahli",
      description:
        "Kerja sama strategis dalam pendidikan vokasi, pelatihan teknis ketenagalistrikan, serta penyerapan tenaga kerja lokal di wilayah kepulauan perbatasan Natuna guna mendukung keandalan pasokan energi dan ketahanan ekonomi kawasan.",
      highlights: [
        "Skema beasiswa dan pelatihan vokasi khusus putra-putri daerah kepulauan",
        "Transfer teknologi pengoperasian dan pemeliharaan pembangkit EBT pulau terisolir",
        "Peningkatan daya serap tenaga kerja terampil tersertifikasi industri"
      ],
    },
    {
      id: "sertifikasi-k3-ketenagakerjaan",
      title: "Pelatihan & Uji Kompetensi K3 Listrik & K3 Umum Nasional",
      provider: "Pusat Pelatihan K3 & ITPLN Certification Center (ITCC)",
      category: "Keselamatan Kerja & Standar Ketenagakerjaan",
      description:
        "Penyelenggaraan pelatihan Keselamatan dan Kesehatan Kerja (K3) terlisensi bagi mahasiswa tingkat akhir dan profesional industri kelistrikan untuk menciptakan budaya kerja nir-kecelakaan (*zero accident*).",
      highlights: [
        "Sertifikasi keahlian K3 Listrik resmi diakui Kementerian Ketenagakerjaan",
        "Simulasi tanggap darurat bahaya tegangan tinggi dan proteksi kebakaran gardu",
        "Peningkatan employability lulusan dengan sertifikasi kompetensi ganda"
      ],
    }
  ],

  laborStandards: [
    {
      id: "upah-layak-living-wage",
      name: "Kebijakan Upah Layak Hidup (Living Wage Standard)",
      type: "Standar Kompensasi Pegawai",
      description:
        "ITPLN menetapkan standar pengupahan bagi seluruh dosen, tenaga kependidikan, dan tenaga pendukung di atas Upah Minimum Provinsi (UMP) DKI Jakarta dengan jaminan tunjangan kesejahteraan, kesehatan BPJS, dan dana pensiun.",
      impact: "Mewujudkan rasa aman finansial dan kepastian taraf hidup bermartabat bagi sivitas pekerja."
    },
    {
      id: "kebebasan-berserikat",
      name: "Perlindungan Hak Berserikat & Perundingan Bersama",
      type: "Hak Suara & Dialog Sosial",
      description:
        "Institusi secara terbuka mengakui dan memfasilitasi keberadaan serikat pekerja kampus serta badan perwakilan pegawai untuk berdialog konstruktif dengan pimpinan terkait hak kerja, jam kerja, dan kesejahteraan.",
      impact: "Menciptakan iklim kerja harmonis, transparan, dan bebas represi industrial."
    },
    {
      id: "kesetaraan-pekerja-outsourcing",
      name: "Perlindungan Hak Setara Pekerja Alih Daya (Outsourcing)",
      type: "Keadilan Ketenagakerjaan Mitra",
      description:
        "Vendor penyedia jasa tenaga keamanan, kebersihan, dan pemeliharaan wajib mematuhi standar upah layak, perlindungan BPJS Ketenagakerjaan & Kesehatan, serta jam kerja manusiawi sesuai regulasi ketenagakerjaan nasional.",
      impact: "Meniadakan diskriminasi perlakuan kerja bagi seluruh tenaga pendukung ekosistem kampus."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Evaluasi Skala Upah Berkeadilan Gender (Pay Scale Equity)",
      description:
        "Audit berkala struktur dan skala upah untuk memastikan tidak ada disparitas atau kesenjangan gaji antara pekerja perempuan dan laki-laki pada tingkatan kompetensi dan jabatan yang setara."
    },
    {
      title: "Kebijakan Anti-Diskriminasi & Anti-Kerja Paksa (Modern Slavery Policy)",
      description:
        "Komitmen mutlak terhadap penolakan segala bentuk kerja paksa, eksploitasi tenaga kerja muda di bawah umur, maupun diskriminasi berbasis suku, agama, dan gender di seluruh mata rantai kampus."
    },
    {
      title: "Mekanisme Banding & Penyelesaian Perselisihan Kerja (Appeal Process)",
      description:
        "Penyediaan jalur mediasi dan dewan etik independen yang menjamin hak pegawai untuk mengajukan banding atau pelaporan ketidakadilan tanpa ancaman intimidasi atau pemutusan kerja sepihak."
    }
  ]
};

