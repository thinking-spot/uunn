import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import type { EducationArticle } from "@/data/education";
import { getArticleBySlug, getCategoryById } from "@/data/education";
import { Disclaimer } from "./Disclaimer";
import { SectionRenderer } from "./SectionRenderer";

export async function ArticleLayout({ article }: { article: EducationArticle }) {
    const t = await getTranslations("education");
    const locale = (await getLocale()) as Locale;
    const category = getCategoryById(article.category, locale);
    const relatedArticles = (article.relatedSlugs ?? [])
        .map((slug) => getArticleBySlug(slug, locale))
        .filter(Boolean) as EducationArticle[];

    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <Link
                href="/education"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                {t("back")}
            </Link>

            {category && (
                <p className="text-sm text-primary font-medium mb-2">
                    {category.title}
                </p>
            )}
            <h1 className="text-3xl font-bold mb-2">{article.title}</h1>
            <p className="text-sm text-muted-foreground mb-6">
                {article.readingTime}
            </p>

            <Disclaimer />

            <div className="mt-8 space-y-8">
                {article.sections.map((section, i) => (
                    <SectionRenderer key={i} section={section} />
                ))}
            </div>

            {article.actionItems && article.actionItems.length > 0 && (
                <div className="mt-10 bg-primary/5 border border-primary/20 rounded-xl p-6">
                    <h2 className="text-lg font-bold mb-4">{t("actionItems")}</h2>
                    <ul className="space-y-2">
                        {article.actionItems.map((item, i) => (
                            <li
                                key={i}
                                className="flex gap-2 items-start text-sm"
                            >
                                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {relatedArticles.length > 0 && (
                <div className="mt-10 pt-8 border-t">
                    <h2 className="text-lg font-bold mb-4">
                        {t("related")}
                    </h2>
                    <div className="grid gap-3">
                        {relatedArticles.map((related) => (
                            <Link
                                key={related.slug}
                                href={`/education/${related.slug}`}
                                className="p-4 rounded-lg border hover:border-primary/40 transition-colors block"
                            >
                                <h3 className="font-semibold text-sm">
                                    {related.title}
                                </h3>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {related.description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
          </div>
        </div>
    );
}
