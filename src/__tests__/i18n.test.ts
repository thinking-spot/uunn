import { describe, it, expect } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { isLocale, matchAcceptLanguage, locales } from '@/i18n/config';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(tree)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof value === 'string') out[path] = value;
        else Object.assign(out, flatten(value, path));
    }
    return out;
}

/** `{name}` arguments and `<tag>` rich-text tags a message uses, sorted. */
function tokens(message: string): string[] {
    const args = [...message.matchAll(/\{(\w+)/g)].map((m) => `{${m[1]}}`);
    const tags = [...message.matchAll(/<\/?(\w+)>/g)].map((m) => `<${m[1]}>`);
    return [...new Set([...args, ...tags])].sort();
}

const catalogs: Record<string, Record<string, string>> = {
    en: flatten(en as Tree),
    es: flatten(es as Tree),
};

describe('message catalogs', () => {
    for (const locale of locales.filter((l) => l !== 'en')) {
        describe(locale, () => {
            it('has exactly the same keys as English', () => {
                const enKeys = Object.keys(catalogs.en).sort();
                const keys = Object.keys(catalogs[locale]).sort();
                expect(keys.filter((k) => !enKeys.includes(k))).toEqual([]); // extra
                expect(enKeys.filter((k) => !keys.includes(k))).toEqual([]); // missing
            });

            it('uses the same {arguments} and <tags> as English in every message', () => {
                const mismatches = Object.keys(catalogs.en)
                    .filter((k) => k in catalogs[locale])
                    .filter((k) => tokens(catalogs.en[k]).join() !== tokens(catalogs[locale][k]).join());
                expect(mismatches).toEqual([]);
            });

            it('has no empty messages', () => {
                const empty = Object.entries(catalogs[locale]).filter(([, v]) => v.trim() === '');
                expect(empty).toEqual([]);
            });
        });
    }
});

describe('locale detection', () => {
    it('recognizes supported locales only', () => {
        expect(isLocale('en')).toBe(true);
        expect(isLocale('es')).toBe(true);
        expect(isLocale('fr')).toBe(false);
        expect(isLocale(undefined)).toBe(false);
    });

    it('matches the highest-quality supported language', () => {
        expect(matchAcceptLanguage('es-MX,es;q=0.9,en;q=0.8')).toBe('es');
        expect(matchAcceptLanguage('fr-FR,fr;q=0.9,es;q=0.5,en;q=0.4')).toBe('es');
        expect(matchAcceptLanguage('en-US,en;q=0.9,es;q=0.8')).toBe('en');
    });

    it('ignores q=0 and returns null when nothing matches', () => {
        expect(matchAcceptLanguage('es;q=0, fr')).toBeNull();
        expect(matchAcceptLanguage('de,fr')).toBeNull();
        expect(matchAcceptLanguage(null)).toBeNull();
        expect(matchAcceptLanguage('')).toBeNull();
    });
});
