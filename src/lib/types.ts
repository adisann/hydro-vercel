/**
 * Shared types for chatbot functionality
 * Separated from server actions to avoid export issues
 */

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface DiagnosisData {
    diseaseName: string;
    symptoms: string;
    severity: string;
    treatmentAdvice: string;
}

export interface ChatbotInput {
    question: string;
    chatHistory?: ChatMessage[];
    latestDiagnosis?: DiagnosisData;
}

export interface ChatbotOutput {
    answer: string;
}
