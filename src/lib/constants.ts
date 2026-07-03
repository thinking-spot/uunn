// --- Rate Limits ---

export const RATE_LIMITS = {
    MESSAGES: { max: 30, windowMs: 60_000 },
    JOIN_REQUESTS: { max: 5, windowMs: 3_600_000 },
    ALLIANCE_REQUESTS: { max: 5, windowMs: 3_600_000 },
} as const;

// --- Storage Keys ---

export const STORAGE_KEYS = {
    PRIVATE_KEY: 'uunn_private_key',
    PUBLIC_KEY: 'uunn_public_key',
} as const;
