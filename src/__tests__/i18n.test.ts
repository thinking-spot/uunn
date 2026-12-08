import { describe, it, expect } from 'vitest';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { isLocale, matchAcceptLanguage, locales } from '@/i18n/config';
import { errorKey, localizeErrorMessage } from '@/i18n/errors';
import { IntlMessageFormat } from 'intl-messageformat';
import { TEMPLATES } from '@/lib/document-templates';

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

/** Index of the `}` matching the `{` at `open`. */
function closeOf(message: string, open: number): number {
    let depth = 0;
    for (let i = open; i < message.length; i++) {
        if (message[i] === '{') depth++;
        else if (message[i] === '}' && --depth === 0) return i;
    }
    return message.length;
}

/**
 * `{name}` arguments and `<tag>` rich-text tags a message uses, sorted.
 * For `{n, plural, one {...} other {...}}` only the argument name and the
 * arguments inside the option texts count, not the translated option words.
 */
function tokens(message: string): string[] {
    const found: string[] = [];
    for (let i = 0; i < message.length; i++) {
        if (message[i] !== '{') continue;
        const end = closeOf(message, i);
        const inner = message.slice(i + 1, end);
        const name = /^\s*(\w+)/.exec(inner)?.[1];
        if (name) found.push(`{${name}}`);
        if (/^\s*\w+\s*,\s*(plural|select|selectordinal)\s*,/.test(inner)) {
            // Recurse into each option body: `one {...}`.
            let j = inner.indexOf(',', inner.indexOf(',') + 1) + 1;
            while (j < inner.length) {
                if (inner[j] === '{') {
                    const optEnd = closeOf(inner, j);
                    found.push(...tokens(inner.slice(j + 1, optEnd)));
                    j = optEnd;
                }
                j++;
            }
        }
        i = end;
    }
    for (const m of message.matchAll(/<\/?(\w+)>/g)) found.push(`<${m[1]}>`);
    return [...new Set(found)].sort();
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

describe('error message localization', () => {
    const lookupFor = (locale: 'en' | 'es') => (key: string) =>
        (catalogs[locale] as Record<string, string>)[`errors.${key}`];

    it('translates a known message and passes unknown ones through', () => {
        expect(localizeErrorMessage('Not authenticated', lookupFor('es'))).toBe('No has iniciado sesión');
        expect(localizeErrorMessage('Something unlisted', lookupFor('es'))).toBe('Something unlisted');
    });

    it('translates "Head: detail" and comma-joined messages', () => {
        const out = localizeErrorMessage('Failed to create invite: Not authorized — admin only', lookupFor('es'));
        expect(out).toBe('No se pudo crear la invitación: No tienes autorización: solo administradores');
        expect(localizeErrorMessage('Title too long, Invalid ID format', lookupFor('es'))).toBe(
            'El título es demasiado largo, Formato de ID no válido',
        );
    });

    it('keeps English output identical to the original message text', () => {
        expect(localizeErrorMessage('Not authorized — members only', lookupFor('en'))).toBe('Not authorized — members only');
    });

    it('has a translation for every message the server and client libs can return', () => {
        const root = path.resolve(__dirname, '..', 'lib');
        const files = [
            'union-actions.ts', 'actions.ts', 'vote-actions.ts', 'document-actions.ts',
            'alliance-actions.ts', 'recovery-actions.ts', 'message-actions.ts', 'contact-actions.ts',
            'client-actions/unions.ts', 'client-actions/votes.ts', 'client-actions/alliances.ts',
            'client-actions/documents.ts',
        ];
        const found = new Set<string>();
        const structured = /(?:error:\s*|throw new Error\(\s*)(["'`])((?:(?!\1).)*)\1/g;
        const returned = /return\s+(["'])([A-Z][^"']*)\1\s*;/g;
        for (const f of files) {
            const src = readFileSync(path.join(root, f), 'utf8');
            for (const m of src.matchAll(structured)) {
                // For `Head: ${detail}` the head is what's translated.
                found.add(m[2].includes('${') ? m[2].split(':')[0] : m[2]);
            }
            if (f === 'actions.ts' || f === 'recovery-actions.ts') {
                for (const m of src.matchAll(returned)) found.add(m[2]);
            }
        }
        const validation = readFileSync(path.join(root, 'validation.ts'), 'utf8');
        for (const m of validation.matchAll(/"([A-Z][^"]*)"/g)) found.add(m[1]);

        const missing = [...found]
            .filter((msg) => /[A-Za-z]{3}/.test(msg))
            .filter((msg) => !(`errors.${errorKey(msg)}` in catalogs.en) && !msg.endsWith(': '))
            .sort();
        expect(missing).toEqual([]);
    });
});

describe('message syntax', () => {
    for (const locale of locales) {
        it(`every ${locale} message is valid ICU MessageFormat`, () => {
            const broken: string[] = [];
            for (const [key, message] of Object.entries(catalogs[locale])) {
                try {
                    new IntlMessageFormat(message, locale);
                } catch (e) {
                    broken.push(`${key}: ${(e as Error).message}`);
                }
            }
            expect(broken).toEqual([]);
        });
    }
});

describe('document templates', () => {
    for (const locale of locales) {
        it(`${locale}: every template has all its strings and renders without a missing key`, () => {
            const cat = catalogs[locale];
            const lookup = (key: string) => {
                if (!(key in cat)) throw new Error(`missing message: ${key}`);
                return cat[key];
            };
            for (const tpl of TEMPLATES) {
                expect(lookup(`templates.${tpl.id}.label`)).toBeTruthy();
                expect(lookup(`templates.${tpl.id}.description`)).toBeTruthy();
                for (const field of tpl.fields) {
                    lookup(`templates.${tpl.id}.fields.${field.id}.label`);
                    lookup(`templates.${tpl.id}.fields.${field.id}.placeholder`);
                }
                const md = tpl.generateMarkdown('Title', {}, {
                    t: (key, values) => new IntlMessageFormat(lookup(`templates.${tpl.id}.md.${key}`), locale).format(values) as string,
                    c: (key, values) => new IntlMessageFormat(lookup(`templates.common.${key}`), locale).format(values) as string,
                    date: '1/1/2026',
                });
                expect(md).toContain('Title');
            }
        });
    }
});
