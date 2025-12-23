'use server';

/**
 * Enhanced chatbot flow with:
 * - Chat history support
 * - RAG knowledge base
 * - Diagnosis context
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { searchKnowledgeBase, formatKnowledgeContext } from '@/lib/knowledge-base';

const HydroponicsAssistantInputSchema = z.object({
  question: z.string().describe('The user question'),
  chatHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })).optional().describe('Previous chat messages'),
  latestDiagnosis: z.object({
    diseaseName: z.string(),
    symptoms: z.string(),
    severity: z.string(),
    treatmentAdvice: z.string()
  }).optional().describe('Latest diagnosis from vision')
});
export type HydroponicsAssistantInput = z.infer<typeof HydroponicsAssistantInputSchema>;

const HydroponicsAssistantOutputSchema = z.object({
  answer: z.string().describe('The AI chatbot response'),
});
export type HydroponicsAssistantOutput = z.infer<typeof HydroponicsAssistantOutputSchema>;

export async function askHydroponicsAssistant(input: HydroponicsAssistantInput): Promise<HydroponicsAssistantOutput> {
  console.log("=== [FLOW] START ===");
  console.log("[FLOW] Question:", input.question);
  console.log("[FLOW] History length:", input.chatHistory?.length || 0);
  console.log("[FLOW] Has diagnosis:", !!input.latestDiagnosis);

  // 1. RAG: Search knowledge base
  const relevantKnowledge = searchKnowledgeBase(input.question, 2);
  const knowledgeContext = formatKnowledgeContext(relevantKnowledge);
  console.log("[FLOW] RAG found:", relevantKnowledge.length, "entries");

  // 2. Format chat history
  let historyContext = '(Ini adalah awal percakapan)';
  if (input.chatHistory && input.chatHistory.length > 0) {
    historyContext = input.chatHistory
      .map(m => `${m.role === 'user' ? 'USER' : 'ASISTEN'}: ${m.content}`)
      .join('\n');
  }

  // 3. Format diagnosis context
  let diagnosisContext = '';
  if (input.latestDiagnosis) {
    diagnosisContext = `
=== 📋 DIAGNOSIS DARI ANALISIS GAMBAR ===
Penyakit: ${input.latestDiagnosis.diseaseName}
Gejala: ${input.latestDiagnosis.symptoms}
Tingkat Keparahan: ${input.latestDiagnosis.severity}
Saran Awal: ${input.latestDiagnosis.treatmentAdvice}
==========================================

PENTING: User memiliki diagnosis aktif. Prioritaskan memberikan informasi terkait penyakit ini jika relevan.
`;
  }

  // 4. Build comprehensive prompt
  const fullPrompt = `Kamu adalah HydroBot, Asisten Hidroponik Expert yang ramah dan berpengetahuan luas.

KEMAMPUAN KAMU:
1. Mengingat SEMUA percakapan sebelumnya
2. Mengakses knowledge base hidroponik
3. Memberikan saran berdasarkan diagnosis gambar

${diagnosisContext}

${knowledgeContext}

=== RIWAYAT PERCAKAPAN ===
${historyContext}
===========================

PERTANYAAN USER: ${input.question}

INSTRUKSI MENJAWAB:
- Jika user tanya tentang percakapan sebelumnya → rangkum RIWAYAT PERCAKAPAN
- Jika ada diagnosis aktif dan relevan → rujuk diagnosis tersebut
- Jika ada info di knowledge base → gunakan sebagai referensi
- Jawab dalam Bahasa Indonesia yang ramah
- Format jawaban dengan bullet points jika perlu
- Maksimal 200 kata

JAWABAN:`;

  const { text } = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: fullPrompt,
  });

  console.log("[FLOW] Response generated, length:", text?.length || 0);

  return { answer: text || 'Maaf, saya tidak bisa menjawab saat ini.' };
}
