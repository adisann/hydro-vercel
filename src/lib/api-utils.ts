/**
 * Utility functions for API resilience
 */

/**
 * Retry a function with exponential backoff
 */
export async function withRetry<T>(
    fn: () => Promise<T>,
    options: {
        maxRetries?: number;
        baseDelayMs?: number;
        maxDelayMs?: number;
        onRetry?: (attempt: number, error: Error) => void;
    } = {}
): Promise<T> {
    const {
        maxRetries = 3,
        baseDelayMs = 1000,
        maxDelayMs = 10000,
        onRetry
    } = options;

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));

            if (attempt === maxRetries) {
                break;
            }

            // Calculate delay with exponential backoff and jitter
            const delay = Math.min(
                baseDelayMs * Math.pow(2, attempt) + Math.random() * 1000,
                maxDelayMs
            );

            if (onRetry) {
                onRetry(attempt + 1, lastError);
            }

            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    throw lastError;
}

/**
 * Rate limiter using a simple token bucket algorithm
 */
export class RateLimiter {
    private tokens: number;
    private lastRefill: number;
    private readonly maxTokens: number;
    private readonly refillRate: number; // tokens per second

    constructor(maxTokens: number = 10, refillRate: number = 1) {
        this.maxTokens = maxTokens;
        this.tokens = maxTokens;
        this.refillRate = refillRate;
        this.lastRefill = Date.now();
    }

    async acquire(): Promise<boolean> {
        this.refill();

        if (this.tokens >= 1) {
            this.tokens -= 1;
            return true;
        }

        return false;
    }

    private refill(): void {
        const now = Date.now();
        const elapsed = (now - this.lastRefill) / 1000;
        const tokensToAdd = elapsed * this.refillRate;

        this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
        this.lastRefill = now;
    }
}

/**
 * Global rate limiter for AI requests
 * 10 requests max, refills at 1 request per second
 */
export const aiRateLimiter = new RateLimiter(10, 1);

/**
 * Simple in-memory cache with TTL
 */
export class SimpleCache<T> {
    private cache: Map<string, { value: T; expiry: number }> = new Map();
    private readonly ttlMs: number;

    constructor(ttlSeconds: number = 300) {
        this.ttlMs = ttlSeconds * 1000;
    }

    get(key: string): T | undefined {
        const item = this.cache.get(key);
        if (!item) return undefined;

        if (Date.now() > item.expiry) {
            this.cache.delete(key);
            return undefined;
        }

        return item.value;
    }

    set(key: string, value: T): void {
        this.cache.set(key, {
            value,
            expiry: Date.now() + this.ttlMs
        });
    }

    has(key: string): boolean {
        return this.get(key) !== undefined;
    }
}

/**
 * Cache for chat responses (5 minute TTL)
 */
export const chatCache = new SimpleCache<string>(300);
