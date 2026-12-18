export interface MarineProgramItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl?: string;
}

export interface CoastalConservationItem {
  id: string;
  name: string;
  type: string;
  description: string;
  impact: string;
  sourceUrl?: string;
}

export interface SDG14FullData {
  goalNumber: number;
  unMandateTitle: string;
  unMandateDescription: string;
  officialSourceUrl?: string;
  universityProgramSummary: string;
  marinePrograms: MarineProgramItem[];
  conservationFacilities: CoastalConservationItem[];
  keyPolicies: {
    title: string;
    description: string;
  }[];
}

export const SDG14_OFFICIAL_DATA: SDG14FullData = {
  goalNumber: 14,
  unMandateTitle: "Conserve and sustainably use the oceans, seas and marine resources for sustainable development",
  unMandateDescription:
    "Sustainable Development Goal (SDG) 14 menekankan pentingnya konservasi dan pemanfaatan berkelanjutan samudera, laut, dan sumber daya maritim yang menopang kehidupan lebih dari tiga miliar manusia. Di sektor ketenagalistrikan pesisir dan kelautan, Institut Teknologi PLN (ITPLN) berkontribusi melalui riset energi baru terbarukan arus laut, perlindungan ekosistem kepulauan terpencil dari polusi minyak via proyek Waste-to-Energy, restorasi terumbu karang buatan (artificial reef), serta pencegahan limbah kimia dan plastik mengalir ke laut.",
  universityProgramSummary:
    "Inisiatif SDG 14 ITPLN mencakup penghentian polusi solar pulau terluar melalui percontohan Waste-to-Energy di Pulau Tinggi Bangka Belitung, riset pemanfaatan abu FABA aman lingkungan untuk terumbu karang buatan (Artificial Reef), program aksi bersih pantai dan penanaman mangrove di pesisir utara Jakarta bersama Mahapala ITPLN, riset Pembangkit Listrik Tenaga Arus Laut (PLTAL), serta sistem instalasi pengolahan air limbah (IPAL) ketat untuk mencegah efluen mencemari perairan umum.",

  marinePrograms: [
    {
      id: "waste-to-energy-pesisir-babel",
      title: "Perlindungan Perairan Kepulauan via Waste to Energy di Pulau Tinggi",
      provider: "Kerja Sama Riset ITPLN dan PT PLN UIW Bangka Belitung",
      category: "Perlindungan Ekosistem Laut & Pesisir",
      description:
        "Proyek konversi limbah menjadi energi di Pulau Tinggi guna menghentikan tumpahan solar dari tongkang pengangkut bahan bakar diesel fosil sekaligus mengeliminasi sampah plastik yang hanyut mencemari terumbu karang pulau.",
      highlights: [
        "Penghentian risiko tumpahan minyak (*oil spill*) pengisian genset di laut kepulauan",
        "Pengolahan sampah plastik pantai menjadi fraksi energi terbarukan lokal",
        "Pemberdayaan nelayan pulau terluar melalui pasokan listrik andal dan laut bersih"
      ],
    },
    {
      id: "artificial-reef-faba",
      title: "Riset Konservasi Terumbu Karang Buatan (Artificial Reef) Ramah Lingkungan",
      provider: "Laboratorium Material Maju & Teknik Sipil Kelautan ITPLN",
      category: "Restorasi Habitat Bawah Air",
      description:
        "Pemanfaatan beton geopolimer berbahan Fly Ash & Bottom Ash (FABA) terakreditasi non-B3 untuk mencetak kubus terumbu karang buatan yang ditenggelamkan di sekitar perairan pembangkit pesisir sebagai habitat pemijahan ikan.",
      highlights: [
        "Uji ketahanan material beton geopolimer terhadap salinitas air laut ekstrem",
        "Peningkatan keanekaragaman hayati karang dan kepadatan populasi ikan karang",
        "Kolaborasi monitoring bawah air berkala bersama kelompok nelayan lokal"
      ]
    },
    {
      id: "restorasi-mangrove-pesisir",
      title: "Aksi Restorasi Mangrove & Coastal Cleanup Muara Angke",
      provider: "Mahasiswa Pecinta Alam (Mahapala) & KSR PMI ITPLN",
      category: "Aksi Konservasi Pesisir Terpadu",
      description:
        "Kegiatan rutin tahunan penanaman bibit pohon bakau (*Rhizophora*) dan pembersihan sampah plastik di kawasan suaka pesisir Teluk Jakarta untuk mencegah abrasi dan menjaga habitat biota perairan estuari.",
      highlights: [
        "Penanaman ribuan bibit mangrove pelindung bibir pantai dari gelombang pasang",
        "Pembersihan ratusan kilogram sampah plastik terapung yang membahayakan penyu dan ikan",
        "Edukasi masyarakat pesisir mengenai bahaya mikroplastik bagi rantai makanan laut"
      ]
    }
  ],

  conservationFacilities: [
    {
      id: "lab-energi-arus-laut",
      name: "Fasilitas Riset Turbin Arus Laut & Energi Pasang Surut",
      type: "Laboratorium Hidrodinamika Energi Terbarukan",
      description:
        "Fasilitas pengujian prototipe sudu turbin arus laut skala laboratorium untuk mengevaluasi potensi ekstraksi energi kinetik selat-selat sempit di nusantara tanpa mengganggu jalur migrasi mamalia laut.",
      impact: "Mendukung pasokan listrik bersih kepulauan maritim tanpa emisi gas buang."
    },
    {
      id: "ipal-terpadu-nol-cemaran",
      name: "Sistem IPAL Terpadu Kampus Pencegah Efluen Laut",
      type: "Infrastruktur Perlindungan Kualitas Air",
      description:
        "Instalasi pengolahan air limbah domestik dan laboratorium kampus yang memproses air buangan hingga memenuhi baku mutu lingkungan sebelum dialirkan ke badan air permukaan yang bermuara ke Teluk Jakarta.",
      impact: "Mencegah fenomena eutrofikasi dan menjaga kadar oksigen terlarut di perairan hilir."
    }
  ],

  keyPolicies: [
    {
      title: "Kebijakan Pelarangan Pembuangan Limbah Kimia ke Saluran Perairan",
      description:
        "Standar operasional ketat yang melarang pembuangan pelarut organik, logam berat, dan asam-basa sisa pengujian laboratorium ke bak cuci biasa tanpa netralisasi dan pengolahan limbah B3 berizin."
    },
    {
      title: "Kebijakan Mitigasi Dampak Lingkungan Pembangkit Pesisir (Marine Eco-Protection)",
      description:
        "Pedoman riset dan pengabdian yang mewajibkan seluruh proyek ketenagalistrikan pesisir ITPLN menyertakan analisis dampak terhadap suhu air laut (*thermal discharge*) dan biota karang."
    },
    {
      title: "Dukungan Riset Transisi Armada Kapal Nelayan Listrik (Electric Fishing Boat)",
      description:
        "Inisiatif institusi untuk mengkaji konversi mesin tempel kapal motor nelayan tradisional menggunakan motor listrik bertenaga baterai surya guna memangkas kebocoran solar di laut."
    }
  ]
};

