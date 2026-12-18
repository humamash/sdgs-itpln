export interface ScholarshipItem {
  id: string;
  name: string;
  provider: string;
  category: string;
  description: string;
  benefits: string[];
  sourceUrl?: string;
}

export interface CommunityProgramItem {
  id: string;
  title: string;
  location: string;
  implementer: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG01FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  scholarships: ScholarshipItem[];
  communityPrograms: CommunityProgramItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG01_OFFICIAL_DATA: SDG01FullData = {
  goalNumber: 1,
  unMandateTitle: "End poverty in all its forms everywhere",
  unMandateDescription:
    "Agenda 2030 mengakui bahwa mengentaskan kemiskinan dalam segala bentuk dan dimensinya, termasuk kemiskinan ekstrem, merupakan tantangan global terbesar dan prasyarat mutlak bagi pembangunan berkelanjutan. Institut Teknologi PLN (ITPLN) secara proaktif mengintegrasikan program bantuan finansial, beasiswa afirmasi, dan pengabdian masyarakat bertenaga surya untuk menghapus hambatan ekonomi dalam pendidikan dan akses energi.",
  universityProgramSummary:
    "Program anti-kemiskinan ITPLN berpusat pada dukungan mahasiswa berpenghasilan rendah (Low-income student support), penargetan kuota mahasiswa kuintil ekonomi terbawah, skema cicilan biaya kuliah tanpa bunga, serta bantuan langsung pompa air energi surya bagi komunitas desa prasejahtera.",
  
  scholarships: [
    {
      id: "ybm-pln",
      name: "Beasiswa Cahaya Pintar YBM PLN",
      provider: "Yayasan Baitul Maal (YBM) PT PLN (Persero)",
      category: "Bantuan Dhuafa & Yatim Piatu",
      description:
        "Program rutin setiap semester oleh YBM PLN untuk memberikan bantuan pendidikan kepada anak yatim piatu, dhuafa, dan keluarga prasejahtera guna meningkatkan kualitas pendidikan, mencegah putus sekolah, dan meringankan beban finansial keluarga.",
      benefits: [
        "Pembebasan biaya kuliah semester secara rutin",
        "Tunjangan uang saku & pembinaan kepemimpinan",
        "Disalurkan berkala 2 kali dalam setahun"
      ],
    },
    {
      id: "bidikmisi-kipk",
      name: "Beasiswa Bidikmisi / KIP-Kuliah",
      provider: "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI",
      category: "Afirmasi Mahasiswa Berprestasi 3T",
      description:
        "Bantuan biaya pendidikan penuh bagi calon mahasiswa yang memiliki keterbatasan ekonomi namun berprestasi akademik unggul untuk menempuh pendidikan sarjana di program studi unggulan ITPLN hingga lulus tepat waktu.",
      benefits: [
        "Pembiayaan 100% biaya perkuliahan hingga wisuda",
        "Bantuan biaya hidup bulanan standar pemerintah",
        "Prioritas fasilitas asrama dan mentoring akademik"
      ],
      sourceUrl: "https://bidikmisi.belmawa.ristekdikti.go.id/"
    },
    {
      id: "pemda-papua",
      name: "Beasiswa Unggulan Pemda Papua (Otsus)",
      provider: "Pemerintah Provinsi Papua & ITPLN",
      category: "Kemitraan Otonomi Khusus",
      description:
        "Pemerintah Provinsi Papua mempercayakan 65 putra-putri terbaik Papua (melanjutkan program kemitraan sejak 2017) untuk menempuh pendidikan ketenagalistrikan dan energi terbarukan di kampus #KsatriaPetir ITPLN guna mencetak insinyur energi lokal handal.",
      benefits: [
        "Beasiswa penuh perkuliahan untuk 65 mahasiswa Papua",
        "Peningkatan keahlian SDM bidang energi & kelistrikan",
        "Dukungan biaya hidup dan asrama mahasiswa"
      ],
      sourceUrl: "https://infopmb.itpln.ac.id/65-orang-siswa-baru-beasiswa-penuh-dari-pemda-papua/"
    },
    {
      id: "aperti-bumn",
      name: "Beasiswa APERTI BUMN",
      provider: "Aliansi Perguruan Tinggi BUMN (APERTI BUMN)",
      category: "Beasiswa Penuh BUMN Nasional",
      description:
        "Kontribusi ITPLN bersama anggota APERTI BUMN dalam pembangunan nasional. Memberikan beasiswa penuh 100% sampai lulus bagi putra-putri berprestasi dari seluruh penjuru Indonesia. ITPLN tercatat sebagai institusi yang memberikan kuota beasiswa APERTI BUMN terbanyak.",
      benefits: [
        "Beasiswa 100% penuh selama masa studi normal",
        "Seleksi berbasis nilai rapor dan wawancara daring",
        "Akses magang prioritas di ekosistem BUMN PLN Group"
      ],
      sourceUrl: "https://itpln.ac.id"
    },
    {
      id: "cicilan-kuliah",
      name: "Program Cicilan Uang Kuliah Tanpa Bunga (0%)",
      provider: "Institut Teknologi PLN",
      category: "Fleksibilitas Finansial Mahasiswa Baru",
      description:
        "Program cicilan pembayaran biaya kuliah yang dirancang khusus untuk mempermudah mahasiswa baru dan orang tua dalam membiayai pendidikan tanpa beban biaya awal yang tinggi.",
      benefits: [
        "Skema pembayaran bertahap disesuaikan dengan kondisi keluarga",
        "Tanpa bunga tambahan (0% additional interest)",
        "Proses pengajuan terintegrasi sistem PMB ITPLN"
      ],
      sourceUrl: "https://infopmb.itpln.ac.id"
    },
    {
      id: "dispensasi-ukt",
      name: "Layanan Dispensasi & Advokasi UKT",
      provider: "BEM KBM ITPLN & Rektorat ITPLN",
      category: "Bantuan Finansial Darurat Mahasiswa",
      description:
        "Layanan advokasi dan dispensasi pembayaran Uang Kuliah Tunggal (UKT) oleh Kementerian Advokasi Kesejahteraan Mahasiswa BEM KBM ITPLN bagi mahasiswa aktif yang mengalami hambatan ekonomi mendadak agar terhindar dari cuti terpaksa atau putus kuliah.",
      benefits: [
        "Perpanjangan tenggat waktu pembayaran UKT",
        "Pemberian skema penyesuaian tarif darurat",
        "Pendampingan advokasi resmi kemahasiswaan"
      ],
      sourceUrl: "https://instagram.com/bemkbm_itpln"
    },
    {
      id: "kti-gemilang",
      name: "Beasiswa KTI Gemilang",
      provider: "PT PLN Energi Primer Indonesia (PLN EPI) & ITPLN",
      category: "Afirmasi Kawasan Timur Indonesia",
      description:
        "Program beasiswa strategis hasil kolaborasi ITPLN dan PT PLN EPI untuk memperluas akses pendidikan tinggi teknik bagi putra-putri dari wilayah Indonesia Bagian Timur.",
      benefits: [
        "Dukungan biaya pendidikan tinggi ketenagalistrikan",
        "Pembinaan kesiapan karir industri energi primer",
        "Pemberdayaan talenta muda wilayah kepulauan 3T"
      ],
      sourceUrl: "https://itpln.ac.id"
    }
  ],

  communityPrograms: [
    {
      id: "pkm-sukarame",
      title: "Pemanfaatan Pompa Air Tenaga Surya di Desa Sukarame",
      location: "Desa Sukarame, Kec. Sajira, Kab. Lebak, Banten",
      implementer: "Dosen & Mahasiswa Fakultas Ketenagalistrikan dan Energi Terbarukan (FKET) ITPLN",
      description:
        "Pemasangan sistem pompa air bertenaga sel surya (solar water pump) di sumber mata air warga guna menyalurkan air bersih layak konsumsi ke pemukiman warga desa yang sebelumnya kesulitan akses akibat kekeringan.",
      impact: "Menyediakan akses air bersih stabil bagi ratusan kepala keluarga tanpa biaya listrik bulanan."
    },
    {
      id: "pkm-thumaaninah",
      title: "PLTS Mandiri untuk Penyaluran Air Bersih Pesantren At-Thumaaninah",
      location: "Kompleks Pesantren At-Thumaaninah",
      implementer: "Tim Pengabdian kepada Masyarakat (PKM) ITPLN",
      description:
        "Pemasangan sistem energi surya fotovoltaik untuk operasional pompa air bersih dan sarana sanitasi layak santri serta masyarakat di sekitar lingkungan pesantren.",
      impact: "Meringankan beban operasional pesantren dan menjamin ketersediaan air bersih higienis setiap hari."
    },
    {
      id: "startup-binaan",
      title: "Pendampingan Usaha Rintisan & MoU Kerjasama Desa Mandiri",
      location: "Desa Binaan ITPLN",
      implementer: "Inkubator Bisnis & Technopark ITPLN",
      description:
        "Dukungan pendampingan bagi wirausaha lokal dan start-up desa melalui kesepakatan kerjasama riset energi terbarukan dan pengabdian masyarakat yang disesuaikan dengan potensi ekonomi desa.",
      impact: "Peningkatan kapasitas ekonomi desa dan penciptaan lapangan kerja hijau berbasis energi mandiri."
    }
  ],

  keyPolicies: [
    {
      title: "Target Penerimaan Mahasiswa Kuintil Finansial Terbawah",
      description:
        "ITPLN menetapkan alokasi kuota minimum 20% bagi calon mahasiswa dari kelompok ekonomi 20% terbawah (bottom quintile) melalui jalur beasiswa penuh dan kemitraan CSR institusi."
    },
    {
      title: "Kebijakan Zero Drop-Out Akibat Finansial",
      description:
        "Sistem pendampingan dan deteksi dini bagi mahasiswa yang mengalami kesulitan ekonomi keluarga, difasilitasi skema cicilan tanpa bunga dan bantuan darurat YBM PLN."
    },
    {
      title: "Kerjasama Multipihak Pengentasan Kemiskinan Berbasis Energi",
      description:
        "Penyelarasan program pengabdian masyarakat dosen dengan program TJSL PT PLN (Persero) untuk memadukan elektrifikasi desa terpencil dengan penyediaan air bersih dan ketahanan pangan."
    }
  ]
};

