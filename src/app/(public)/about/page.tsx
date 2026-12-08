import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("about.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

const PRINCIPLES = ["p1", "p2", "p3", "p4"] as const;

export default async function AboutPage() {
    const t = await getTranslations("about");
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-6">{t("title")}</h1>

            <div className="prose prose-slate dark:prose-invert max-w-none">
                <p className="text-xl leading-relaxed mb-8">{t("lead")}</p>

                <h2>{t("whatTitle")}</h2>
                <p>{t("whatBody")}</p>

                <h2>{t("missionTitle")}</h2>
                <p>{t("missionBody")}</p>

                <h2>{t("principlesTitle")}</h2>
                <ul className="list-disc pl-6 space-y-2">
                    {PRINCIPLES.map((p) => (
                        <li key={p}>{t.rich(p, { strong: (chunks) => <strong>{chunks}</strong> })}</li>
                    ))}
                </ul>

                <h2>{t("whoTitle")}</h2>
                <p>{t("whoBody")}</p>
            </div>
          </div>
        </div>
    );
}
