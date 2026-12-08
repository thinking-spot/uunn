import { describe, it, expect } from 'vitest';
import { articles, getArticleBySlug, getArticles, getCategories, categories } from '@/data/education';
import { articleTranslations, categoryTranslations } from '@/data/education/es';

const placeholders = (text: string) => (text.match(/\[[^\]\n]+\]/g) ?? []).length;

describe('education translations (es)', () => {
    it('translates every article and nothing else', () => {
        expect(Object.keys(articleTranslations).sort()).toEqual(articles.map((a) => a.slug).sort());
    });

    it('translates every category', () => {
        expect(Object.keys(categoryTranslations).sort()).toEqual(categories.map((c) => c.id).sort());
    });

    for (const article of articles) {
        describe(article.slug, () => {
            const tr = articleTranslations[article.slug];

            it('keeps the same sections, item counts and action items as English', () => {
                expect(tr.sections).toHaveLength(article.sections.length);
                article.sections.forEach((section, i) => {
                    expect(tr.sections[i].items?.length, `section ${i} items`).toBe(section.items?.length);
                    expect(tr.sections[i].heading.trim(), `section ${i} heading`).not.toBe('');
                    expect(tr.sections[i].content.trim(), `section ${i} content`).not.toBe('');
                });
                expect(tr.actionItems?.length).toBe(article.actionItems?.length);
            });

            it('keeps the [PLACEHOLDERS] in fill-in-the-blank templates', () => {
                article.sections.forEach((section, i) => {
                    expect(placeholders(tr.sections[i].content), `section ${i}`).toBe(placeholders(section.content));
                });
            });

            it('is actually translated, not a copy of the English text', () => {
                expect(tr.title).not.toBe(article.title);
                expect(tr.description).not.toBe(article.description);
            });
        });
    }
});

describe('locale-aware lookup', () => {
    it('returns English by default and Spanish on request, keeping structure', () => {
        const en = getArticleBySlug('nlra-section-7');
        const es = getArticleBySlug('nlra-section-7', 'es');
        expect(en?.title).toBe('NLRA Section 7: Your Right to Organize');
        expect(es?.title).toContain('Sección 7');
        expect(es?.slug).toBe(en?.slug);
        expect(es?.sections.map((s) => s.type)).toEqual(en?.sections.map((s) => s.type));
        expect(es?.relatedSlugs).toEqual(en?.relatedSlugs);
    });

    it('localizes lists and categories', () => {
        expect(getArticles('es')).toHaveLength(articles.length);
        expect(getCategories('es')[0].title).toBe('Conoce tus derechos');
        expect(getCategories('en')[0].title).toBe('Know Your Rights');
    });
});
