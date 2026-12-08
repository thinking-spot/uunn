import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { articles, getArticleBySlug, getCategoryById } from "@/data/education";
import type { Locale } from "@/i18n/config";
import { ArticleLayout } from "@/components/education/ArticleLayout";

export function generateStaticParams() {
    return articles.map((article) => ({
        slug: article.slug,
    }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const locale = (await getLocale()) as Locale;
    const article = getArticleBySlug(slug, locale);
    if (!article) return {};

    const category = getCategoryById(article.category, locale);
    const t = await getTranslations("education");

    return {
        title: `${article.title} | ${t("titleSuffix")}`,
        description: article.description,
        openGraph: {
            title: article.title,
            description: article.description,
            type: "article",
            section: category?.title,
        },
        twitter: {
            card: "summary",
            title: article.title,
            description: article.description,
        },
    };
}

export default async function EducationArticlePage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const article = getArticleBySlug(slug, (await getLocale()) as Locale);

    if (!article) {
        notFound();
    }

    return <ArticleLayout article={article} />;
}
