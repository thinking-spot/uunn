export interface ArticleSection {
    heading: string;
    content: string;
    type?: "text" | "warning" | "tip" | "checklist" | "example";
    items?: string[];
}

export interface EducationArticle {
    slug: string;
    title: string;
    description: string;
    category: CategoryId;
    icon: string;
    readingTime: string;
    sections: ArticleSection[];
    relatedSlugs?: string[];
    actionItems?: string[];
}

export type CategoryId =
    | "know-your-rights"
    | "how-to-organize"
    | "legal-aid"
    | "templates";

export interface Category {
    id: CategoryId;
    title: string;
    description: string;
    icon: string;
}

export const categories: Category[] = [
    {
        id: "know-your-rights",
        title: "Know Your Rights",
        description:
            "Understand the legal protections that support your right to organize.",
        icon: "Shield",
    },
    {
        id: "how-to-organize",
        title: "How to Organize",
        description:
            "Step-by-step guides for building power in your workplace.",
        icon: "Users",
    },
    {
        id: "legal-aid",
        title: "Legal Aid",
        description:
            "Find lawyers, file charges, and protect yourself legally.",
        icon: "Scale",
    },
    {
        id: "templates",
        title: "Templates",
        description:
            "Ready-to-use documents for petitions, demand letters, and more.",
        icon: "FileText",
    },
];

// Article imports
import { nlraSection7 } from "./articles/nlra-section-7";
import { concertedActivity } from "./articles/concerted-activity";
import { retaliationProtections } from "./articles/retaliation-protections";
import { weingartenRights } from "./articles/weingarten-rights";
import { buildingAnOrganizingCommittee } from "./articles/building-an-organizing-committee";
import { mappingYourWorkplace } from "./articles/mapping-your-workplace";
import { havingOrganizingConversations } from "./articles/having-organizing-conversations";
import { goingPublic } from "./articles/going-public";
import { findingProBonoLawyers } from "./articles/finding-pro-bono-lawyers";
import { filingAnNlrbCharge } from "./articles/filing-an-nlrb-charge";
import { whatToDoIfFired } from "./articles/what-to-do-if-fired";
import { petitionTemplates } from "./articles/petition-templates";
import { authorizationCards } from "./articles/authorization-cards";
import { demandLetters } from "./articles/demand-letters";
import { unionConstitution } from "./articles/union-constitution";
import { informalVsFormalUnions } from "./articles/informal-vs-formal-unions";

export const articles: EducationArticle[] = [
    nlraSection7,
    concertedActivity,
    retaliationProtections,
    weingartenRights,
    buildingAnOrganizingCommittee,
    mappingYourWorkplace,
    havingOrganizingConversations,
    informalVsFormalUnions,
    goingPublic,
    findingProBonoLawyers,
    filingAnNlrbCharge,
    whatToDoIfFired,
    petitionTemplates,
    authorizationCards,
    demandLetters,
    unionConstitution,
];

/**
 * Localized content. English lives in ./articles; a translation lives in ./es
 * and only replaces text (title, description, section text, ...). Structure
 * — slug, category, icon, related links, and each section's type and number
 * of items — always comes from the English article, so a translation can't
 * drift structurally. Anything not yet translated falls back to English.
 */
import type { Locale } from "@/i18n/config";
import { articleTranslations, categoryTranslations } from "./es";

export interface SectionTranslation {
    heading: string;
    content: string;
    items?: string[];
}

export interface ArticleTranslation {
    title: string;
    description: string;
    readingTime: string;
    sections: SectionTranslation[];
    actionItems?: string[];
}

const translations: Partial<Record<Locale, Record<string, ArticleTranslation>>> = {
    es: articleTranslations,
};
const categoryText: Partial<Record<Locale, Record<CategoryId, { title: string; description: string }>>> = {
    es: categoryTranslations,
};

function localize(article: EducationArticle, locale: Locale): EducationArticle {
    const tr = translations[locale]?.[article.slug];
    if (!tr) return article;
    return {
        ...article,
        title: tr.title,
        description: tr.description,
        readingTime: tr.readingTime,
        sections: article.sections.map((section, i) => {
            const t = tr.sections[i];
            return t ? { ...section, heading: t.heading, content: t.content, items: t.items ?? section.items } : section;
        }),
        actionItems: tr.actionItems ?? article.actionItems,
    };
}

export function getArticles(locale: Locale = "en"): EducationArticle[] {
    return articles.map((a) => localize(a, locale));
}

export function getCategories(locale: Locale = "en"): Category[] {
    return categories.map((c) => ({ ...c, ...categoryText[locale]?.[c.id] }));
}

export function getArticleBySlug(slug: string, locale: Locale = "en"): EducationArticle | undefined {
    const article = articles.find((a) => a.slug === slug);
    return article ? localize(article, locale) : undefined;
}

export function getArticlesByCategory(categoryId: CategoryId, locale: Locale = "en"): EducationArticle[] {
    return getArticles(locale).filter((a) => a.category === categoryId);
}

export function getCategoryById(id: CategoryId, locale: Locale = "en"): Category | undefined {
    return getCategories(locale).find((c) => c.id === id);
}
