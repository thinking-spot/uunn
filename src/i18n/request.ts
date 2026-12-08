import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { defaultLocale, isLocale, LOCALE_COOKIE, matchAcceptLanguage, type Locale } from './config';
import en from '../messages/en.json';

type Messages = Record<string, unknown>;

function isPlainObject(v: unknown): v is Messages {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Overlay `override` onto `base`, so any key missing from a translation falls
 * back to English instead of rendering a raw key. Lets us ship a locale
 * partially translated without broken pages.
 */
function withFallback(base: Messages, override: Messages): Messages {
    const out: Messages = { ...base };
    for (const [key, value] of Object.entries(override)) {
        const existing = out[key];
        out[key] = isPlainObject(existing) && isPlainObject(value) ? withFallback(existing, value) : value;
    }
    return out;
}

async function resolveLocale(): Promise<Locale> {
    const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (isLocale(fromCookie)) return fromCookie;
    // First visit: use the browser's language. The server already receives this header.
    return matchAcceptLanguage((await headers()).get('accept-language')) ?? defaultLocale;
}

export default getRequestConfig(async () => {
    const locale = await resolveLocale();
    const messages =
        locale === defaultLocale
            ? (en as Messages)
            : withFallback(en as Messages, (await import(`../messages/${locale}.json`)).default as Messages);
    return { locale, messages };
});
