/**
 * Locale configuration. Shared by the server (request config, server action),
 * the edge proxy, and client components, so keep this file dependency-free.
 *
 * Locale is stored in a cookie only. There are no URL prefixes. The cookie
 * holds nothing but the language code and is never tied to an account.
 */

export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/** Native names. Never translated, so people can find their own language. */
export const localeNames: Record<Locale, string> = {
    en: 'English',
    es: 'Español',
};

export function isLocale(value: unknown): value is Locale {
    return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/**
 * Pick the best supported locale from an Accept-Language header, honoring
 * q-values. Returns null when nothing matches so the caller can fall back.
 */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
    if (!header) return null;
    const candidates = header
        .split(',')
        .map((part) => {
            const [tag, ...params] = part.trim().split(';');
            const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
            const quality = q ? Number.parseFloat(q.slice(2)) : 1;
            return { base: tag.trim().toLowerCase().split('-')[0], quality: Number.isNaN(quality) ? 0 : quality };
        })
        .filter((c) => c.quality > 0)
        .sort((a, b) => b.quality - a.quality);

    for (const { base } of candidates) {
        if (isLocale(base)) return base;
    }
    return null;
}
