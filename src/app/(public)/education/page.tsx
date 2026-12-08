import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getCategories, getArticlesByCategory } from "@/data/education";
import { ArticleCard } from "@/components/education/ArticleCard";
import { Disclaimer } from "@/components/education/Disclaimer";
import * as Icons from "lucide-react";
import type { Locale } from "@/i18n/config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IconMap = any;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("education.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

export default async function EducationPage() {
    const t = await getTranslations("education");
    const locale = (await getLocale()) as Locale;
    const categories = getCategories(locale);
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-2">{t("title")}</h1>
            <p className="text-xl text-muted-foreground mb-8">{t("subtitle")}</p>

            <Disclaimer />

            <div className="mt-12 grid gap-14">
                {categories.map((category) => {
                    const categoryArticles = getArticlesByCategory(category.id, locale);
                    const Icon = (Icons as IconMap)[category.icon] as
                        | React.ComponentType<{ className?: string }>
                        | undefined;

                    return (
                        <section key={category.id}>
                            <div className="flex items-center gap-3 mb-2">
                                {Icon && <Icon className="h-6 w-6 text-primary" />}
                                <h2 className="text-2xl font-bold">{category.title}</h2>
                            </div>
                            <p className="text-muted-foreground text-sm mb-6 border-b pb-4">
                                {category.description}
                            </p>
                            <div className="grid gap-6 md:grid-cols-2">
                                {categoryArticles.map((article) => (
                                    <ArticleCard key={article.slug} article={article} />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
          </div>
        </div>
    );
}
