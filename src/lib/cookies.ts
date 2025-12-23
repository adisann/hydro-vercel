/**
 * Cookie utilities for persisting diagnosis and chat context
 */

// Cookie names
export const DIAGNOSIS_COOKIE = 'hydrobot_diagnosis';
export const CHAT_HISTORY_COOKIE = 'hydrobot_chat_history';

// Types
export interface DiagnosisData {
    diseaseName: string;
    symptoms: string;
    severity: string;
    treatmentAdvice: string;
    timestamp: number;
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

/**
 * Set a cookie with optional expiry (default 1 day)
 */
export function setCookie(name: string, value: string, days: number = 1): void {
    if (typeof window === 'undefined') return;

    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

/**
 * Get a cookie value
 */
export function getCookie(name: string): string | null {
    if (typeof window === 'undefined') return null;

    const nameEQ = `${name}=`;
    const cookies = document.cookie.split(';');

    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(nameEQ)) {
            return decodeURIComponent(cookie.substring(nameEQ.length));
        }
    }
    return null;
}

/**
 * Delete a cookie
 */
export function deleteCookie(name: string): void {
    if (typeof window === 'undefined') return;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

/**
 * Save diagnosis to cookie
 */
export function saveDiagnosis(diagnosis: Omit<DiagnosisData, 'timestamp'>): void {
    const data: DiagnosisData = {
        ...diagnosis,
        timestamp: Date.now()
    };
    setCookie(DIAGNOSIS_COOKIE, JSON.stringify(data), 7); // 7 days expiry
}

/**
 * Get diagnosis from cookie
 */
export function getDiagnosis(): DiagnosisData | null {
    const data = getCookie(DIAGNOSIS_COOKIE);
    if (!data) return null;

    try {
        return JSON.parse(data);
    } catch {
        return null;
    }
}

/**
 * Clear diagnosis
 */
export function clearDiagnosis(): void {
    deleteCookie(DIAGNOSIS_COOKIE);
}

/**
 * Chunk and limit chat history for context window
 * Uses a simple token estimation (4 chars ≈ 1 token)
 * Keeps the most recent messages within token limit
 */
export function chunkChatHistory(
    messages: ChatMessage[],
    maxTokens: number = 2000
): ChatMessage[] {
    const estimateTokens = (msg: ChatMessage) => Math.ceil(msg.content.length / 4);

    let totalTokens = 0;
    const chunkedMessages: ChatMessage[] = [];

    // Process from newest to oldest
    for (let i = messages.length - 1; i >= 0; i--) {
        const msg = messages[i];
        const tokens = estimateTokens(msg);

        if (totalTokens + tokens > maxTokens) {
            break;
        }

        totalTokens += tokens;
        chunkedMessages.unshift(msg);
    }

    return chunkedMessages;
}

/**
 * Format messages for display/debugging
 */
export function formatChatForContext(messages: ChatMessage[]): string {
    return messages
        .map(m => `${m.role === 'user' ? 'USER' : 'ASISTEN'}: ${m.content}`)
        .join('\n');
}
