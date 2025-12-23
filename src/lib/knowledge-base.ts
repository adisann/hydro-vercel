/**
 * Hydroponics Knowledge Base
 * Ported from Streamlit app_with_rag.py
 */

export interface KnowledgeEntry {
  title: string;
  category: 'Penyakit' | 'Nutrisi' | 'Hama' | 'Umum';
  content: string;
  keywords: string[];
}

export const HYDROPONICS_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    title: "Busuk Akar (Pythium)",
    category: "Penyakit",
    content: `Gejala: Akar coklat/hitam, lembek, bau busuk, daun layu.
Penyebab: Suhu air > 25°C, oksigen rendah (DO < 4ppm), patogen Pythium.
Solusi:
1. Kuras tandon, sterilkan dengan H2O2 (3%).
2. Gunakan Chiller/Es batu untuk suhu < 24°C.
3. Tambah aerator untuk meningkatkan DO.
4. Gunakan fungisida biologi seperti Trichoderma.`,
    keywords: ["busuk", "akar", "pythium", "coklat", "hitam", "lembek", "bau"]
  },
  {
    title: "Tip Burn (Terbakar Ujung)",
    category: "Nutrisi",
    content: `Gejala: Ujung daun muda kering/gosong, tepi daun coklat.
Penyebab: Defisiensi Kalsium akibat transpirasi terhambat (udara panas/lembab).
Solusi:
1. Pasang kipas angin untuk meningkatkan airflow.
2. Cek dan sesuaikan pH ke 5.8-6.2.
3. Tambahkan Ca(NO3)2 atau kalsium klorida.
4. Turunkan kelembapan berlebih.`,
    keywords: ["tip burn", "gosong", "ujung", "kalsium", "daun", "kering"]
  },
  {
    title: "Kutu Daun (Aphids)",
    category: "Hama",
    content: `Gejala: Daun keriting, ada serangga kecil hijau/hitam bergerombol, embun madu.
Solusi:
1. Semprot pestisida nabati (Minyak Nimba/Bawang Putih) sore hari.
2. Gunakan sabun insektisida.
3. Lepas predator alami seperti kumbang coccinellid.
4. Buang daun yang terinfeksi parah.`,
    keywords: ["kutu", "aphid", "keriting", "serangga", "hijau", "hitam"]
  },
  {
    title: "Defisiensi Nitrogen",
    category: "Nutrisi",
    content: `Gejala: Daun tua menguning dari bawah ke atas, pertumbuhan lambat.
Penyebab: Kekurangan N dalam larutan nutrisi, pH terlalu tinggi.
Solusi:
1. Tingkatkan konsentrasi nutrisi A (yang mengandung N).
2. Periksa pH larutan (optimal 5.5-6.5).
3. Ganti larutan nutrisi jika sudah lama.`,
    keywords: ["nitrogen", "kuning", "menguning", "daun tua", "lambat"]
  },
  {
    title: "Defisiensi Kalium",
    category: "Nutrisi",
    content: `Gejala: Tepi daun tua kering/coklat, daun melengkung ke bawah.
Penyebab: Kekurangan K, pH tidak optimal, kelebihan Ca/Mg.
Solusi:
1. Tambahkan KNO3 atau K2SO4.
2. Sesuaikan pH ke 5.5-6.5.
3. Periksa rasio nutrisi.`,
    keywords: ["kalium", "tepi", "coklat", "melengkung", "potassium"]
  },
  {
    title: "Alga/Lumut",
    category: "Penyakit",
    content: `Gejala: Warna hijau pada permukaan nutrisi, bau amis, rockwool hijau.
Penyebab: Cahaya masuk ke reservoir, suhu tinggi, nutrisi terekspos.
Solusi:
1. Tutup reservoir agar tidak tembus cahaya.
2. Gunakan tutup net pot yang rapat.
3. Bersihkan sistem secara berkala.
4. Tambahkan H2O2 dalam dosis kecil.`,
    keywords: ["alga", "lumut", "hijau", "reservoir", "amis"]
  },
  {
    title: "Suhu Air Optimal",
    category: "Umum",
    content: `Suhu air ideal untuk hidroponik: 18-22°C.
- < 18°C: Pertumbuhan akar melambat
- > 25°C: Risiko busuk akar meningkat, DO rendah
Solusi: Gunakan chiller, es batu, atau tempatkan reservoir di tempat teduh.`,
    keywords: ["suhu", "air", "temperatur", "panas", "dingin"]
  },
  {
    title: "pH dan EC Optimal",
    category: "Umum",
    content: `pH optimal: 5.5-6.5 (ideal 5.8-6.2)
EC optimal: 1.5-2.5 mS/cm (tergantung fase)
- Fase vegetatif: EC 1.2-1.8
- Fase generatif: EC 1.8-2.5
Periksa dan kalibrasi alat ukur secara rutin.`,
    keywords: ["ph", "ec", "tds", "nutrisi", "ukur"]
  }
];

/**
 * Simple keyword-based search for RAG context
 * Returns top 2 most relevant entries
 */
export function searchKnowledgeBase(query: string, topK: number = 2): KnowledgeEntry[] {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/);
  
  const scored = HYDROPONICS_KNOWLEDGE_BASE.map(entry => {
    let score = 0;
    
    // Check title match
    if (entry.title.toLowerCase().includes(queryLower)) {
      score += 10;
    }
    
    // Check keyword matches
    for (const keyword of entry.keywords) {
      for (const word of queryWords) {
        if (word.length > 2 && keyword.includes(word)) {
          score += 5;
        }
      }
    }
    
    // Check content matches
    for (const word of queryWords) {
      if (word.length > 2 && entry.content.toLowerCase().includes(word)) {
        score += 2;
      }
    }
    
    return { entry, score };
  });
  
  // Sort by score and return top K
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.entry);
}

/**
 * Format knowledge entries for LLM context
 */
export function formatKnowledgeContext(entries: KnowledgeEntry[]): string {
  if (entries.length === 0) {
    return "";
  }
  
  const formatted = entries.map(e => 
    `### ${e.title} (${e.category})\n${e.content}`
  ).join("\n\n");
  
  return `=== KNOWLEDGE BASE ===\n${formatted}\n======================`;
}
