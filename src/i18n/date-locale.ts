'use client';

import { useLocale } from 'next-intl';
import type { Locale as DateFnsLocale } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { es } from 'date-fns/locale/es';
import type { Locale } from './config';

const dateFnsLocales: Record<Locale, DateFnsLocale> = { en: enUS, es };

/** The date-fns locale object for the active language. Pass as `{ locale }`. */
export function useDateFnsLocale(): DateFnsLocale {
    const locale = useLocale() as Locale;
    return dateFnsLocales[locale] ?? enUS;
}
