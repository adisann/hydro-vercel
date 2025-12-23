"use server";

import { askHydroponicsAssistant, type HydroponicsAssistantInput } from "@/ai/flows/hydroponics-assistant-chatbot";
import { detectPlantDisease, DetectPlantDiseaseInput } from "@/ai/flows/plant-disease-detection";

export async function runAskChatbot(input: HydroponicsAssistantInput) {
  "use server";
  console.log("[Actions] RAW INPUT:", JSON.stringify(input));
  console.log("[Actions] typeof input:", typeof input);
  console.log("[Actions] input.question:", input.question);
  console.log("[Actions] Object.keys:", Object.keys(input || {}));

  try {
    const result = await askHydroponicsAssistant(input);
    console.log("[Actions] Got result:", result.answer?.substring(0, 50));
    return result;
  } catch (error: any) {
    console.error("[Actions] Error:", error.message);
    return { answer: `Error: ${error.message}` };
  }
}

export async function runDetectPlantDisease(input: DetectPlantDiseaseInput) {
  "use server";
  try {
    const result = await detectPlantDisease(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message || "Gagal menganalisis gambar." };
  }
}
