'use server';

import { cookies } from 'next/headers';
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from '@/i18n/config';

/** Persist the visitor's language choice. Stores only the language code. */
export async function setLocaleAction(locale: string): Promise<{ ok: boolean }> {
    if (!isLocale(locale)) return { ok: false };
    (await cookies()).set(LOCALE_COOKIE, locale, {
        path: '/',
        maxAge: LOCALE_COOKIE_MAX_AGE,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
    });
    return { ok: true };
}
