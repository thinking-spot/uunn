'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Globe } from 'lucide-react';
import { locales, localeNames, isLocale } from '@/i18n/config';
import { setLocaleAction } from '@/lib/locale-actions';

/**
 * Language picker. Options are shown in each language's own name (never
 * translated) so people can always find theirs. The choice is stored in a
 * cookie only. The server action re-renders the page in the new language.
 */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
    const t = useTranslations('language');
    const locale = useLocale();
    const [isPending, startTransition] = useTransition();

    return (
        <label className={`inline-flex items-center gap-1.5 text-xs ${className}`}>
            <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">{t('label')}</span>
            <select
                value={locale}
                disabled={isPending}
                onChange={(e) => {
                    const next = e.target.value;
                    if (!isLocale(next)) return;
                    startTransition(async () => {
                        await setLocaleAction(next);
                    });
                }}
                className="rounded-md border border-input bg-background px-1.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
                {locales.map((l) => (
                    <option key={l} value={l} lang={l}>
                        {localeNames[l]}
                    </option>
                ))}
            </select>
        </label>
    );
}
