export interface WaterProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface WaterConservationFacility {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG06FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  waterPrograms: WaterProgramItem[];
  waterFacilities: WaterConservationFacility[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG06_OFFICIAL_DATA: SDG06FullData = {
  goalNumber: 6,
  unMandateTitle: "Ensure availability and sustainable management of water and sanitation for all",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 6 berkomitmen memastikan ketersediaan dan pengelolaan air bersih serta sanitasi yang berkelanjutan bagi semua orang. Menanggapi Kerangka Akselerasi Global SDG 6 PBB, Institut Teknologi PLN (ITPLN) memadukan rekayasa air hemat energi di dalam kampus (water recycling, free drinking refill stations, sensor tap) dengan pengabdian pompa air bertenaga surya untuk masyarakat di kawasan rawan kekeringan serta riset pemanfaatan PLTA hidro.",
  universityProgramSummary:
    "Inisiatif SDG 6 ITPLN meliputi pengolahan air limbah terpusat (Wastewater Treatment), penyediaan stasiun air minum isi ulang gratis di seluruh gedung kampus, standar bangunan hemat air (keran sensor & dual-flush), daur ulang air limbah untuk penyiraman tanaman, serta aksi pengabdian pompa air tenaga surya di Lebak Banten, Sukadana, dan Pesantren At-Thumaaninah.",

  waterPrograms: [
    {
      id: "pompa-air-surya-komunitas",
      title: "Pemanfaatan Pompa Air Tenaga Surya untuk Air Bersih Perdesaan (PKM)",
      provider: "Fakultas Ketenagalistrikan dan Energi Terbarukan (FKET) ITPLN",
      category: "Akses Air Bersih Masyarakat (Off-Campus Support)",
      description:
        "Program pengabdian masyarakat dosen dan mahasiswa ITPLN dalam merancang dan menginstalasi sistem pompa air mandiri bertenaga panel surya (PLTS) di sumber mata air warga yang terpencil.",
      highlights: [
        "Pemasangan pompa air tenaga surya di Desa Sukarame, Kec. Sajira, Kab. Lebak, Banten",
        "Elektrifikasi pompa air surya masyarakat Dusun Cilatak, Desa Sukadana",
        "Penyaluran air bersih higienis bagi santri dan warga di lingkungan Pesantren At-Thumaaninah"
      ],
    },
    {
      id: "free-drinking-water-campus",
      title: "Penyediaan Air Minum Isi Ulang Gratis (Free Drinking Water Stations)",
      provider: "Manajemen Fasilitas & Biro Umum ITPLN",
      category: "Kesehatan Kampus & Pengurangan Botol Plastik",
      description:
        "ITPLN menyediakan dispenser air minum filtrasi higienis gratis di setiap lantai gedung Menara PLN dan laboratorium, mendorong seluruh civitas akademika membawa botol minum isi ulang (tumbler) sendiri.",
      highlights: [
        "Stasiun isi ulang air minum terpasang di seluruh koridor gedung perkuliahan",
        "Uji berkala kualitas air minum sesuai baku mutu Kementerian Kesehatan",
        "Mengurangi puluhan ribu sampah botol plastik sekali pakai setiap semester"
      ]
    },
    {
      id: "kolaborasi-pln-pemda-sampah-air",
      title: "Kolaborasi Pengelolaan Sampah & Perlindungan Sumber Air Bersih",
      provider: "ITPLN, PT PLN (Persero), dan Pemerintah Daerah",
      category: "Perlindungan Daerah Aliran Sungai & Waduk",
      description:
        "Kemitraan strategis penanganan sampah dan limbah terpadu di kawasan hulu waduk pembangkit dan desa binaan (Desa Tanjungsari) untuk mencegah sedimentasi serta pencemaran air waduk PLTA.",
      highlights: [
        "Pengembangan Tempat Pengolahan Sampah Terpadu (TPST) ramah lingkungan",
        "Pencegahan pencemaran air sungai dan sistem drainase masyarakat",
        "Konservasi daerah tangkapan air dan danau waduk pembangkit listrik"
      ]
    }
  ],

  waterFacilities: [
    {
      id: "wastewater-treatment-campus",
      name: "Instalasi Pengolahan Air Limbah Terpusat (Wastewater Treatment)",
      type: "Pengolahan Limbah Cair Gedung",
      description:
        "Sistem IPAL terintegrasi di kampus Menara PLN yang mengolah limbah cair domestik sebelum dialirkan ke saluran kota, memastikan baku mutu lingkungan terpenuhi.",
      impact: "Mencegah pencemaran air tanah perkotaan dan menjaga ekosistem drainase sekitar kampus."
    },
    {
      id: "water-reuse-policy",
      name: "Kebijakan Daur Ulang Air (Water Reuse Policy & Measurement)",
      type: "Efisiensi Konsumsi Air Gedung",
      description:
        "Pemanfaatan kembali air hasil olahan IPAL non-konsumsi dan air penampungan hujan (rainwater harvesting) untuk penyiraman taman kampus dan pemeliharaan gedung.",
      impact: "Mengurangi pemakaian air tanah bersih hingga 25% untuk kebutuhan non-konsumsi."
    },
    {
      id: "water-conscious-standards",
      name: "Standar Bangunan & Keran Sensor Hemat Air (Water-Conscious Standards)",
      type: "Arsitektur Gedung Hijau",
      description:
        "Penerapan teknologi keran otomatis berbasis sensor gerak, sistem toilet dual-flush hemat debit air, serta penanaman vegetasi taman yang adaptif terhadap kekeringan (water-conscious planting).",
      impact: "Menghemat volume pemakaian air bersih per kapita penghuni kampus secara terukur."
    }
  ],

  keyPolicies: [
    {
      title: "Pelacakan Konsumsi Air Kampus (Water Consumption Tracking)",
      description:
        "Pengukuran rutin volume air masuk (inbound water extracted/treated) dibandingkan dengan jumlah populasi kampus untuk menetapkan target efisiensi tahunan."
    },
    {
      title: "Edukasi Kesadaran Air (Promoting Conscious Water Usage)",
      description:
        "Sosialisasi gerakan hemat air kepada mahasiswa baru dan warga kampus melalui media digital dan rambu hemat air di setiap fasilitas sanitasi."
    },
    {
      title: "Riset Sumber Daya Air & Pembangkit Listrik Tenaga Air (PLTA)",
      description:
        "Keterlibatan Rektor dan pakar hidro ITPLN dalam simposium nasional mengenai peluang, tantangan, dan konservasi hidrologi PLTA di Indonesia."
    }
  ]
};

