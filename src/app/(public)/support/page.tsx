import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("support.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

export default async function SupportPage() {
    const t = await getTranslations("support");
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

            <div className="grid gap-8">
                <section>
                    <h2 className="text-xl font-bold mb-4">{t("gettingStarted")}</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Link href="/education" className="block p-4 border rounded-lg hover:border-primary transition-colors">
                            <h3 className="font-semibold">{t("organizing101")}</h3>
                            <p className="text-xs text-muted-foreground mt-1">{t("organizing101Body")}</p>
                        </Link>
                        <Link href="/how-it-works" className="block p-4 border rounded-lg hover:border-primary transition-colors">
                            <h3 className="font-semibold">{t("howItWorks")}</h3>
                            <p className="text-xs text-muted-foreground mt-1">{t("howItWorksBody")}</p>
                        </Link>
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("troubleshooting")}</h2>
                    <div className="space-y-4">
                        <details className="p-4 border rounded-lg">
                            <summary className="font-medium cursor-pointer">{t("lostPasswordQ")}</summary>
                            <p className="mt-2 text-sm text-muted-foreground">{t("lostPasswordA")}</p>
                        </details>
                        <details className="p-4 border rounded-lg">
                            <summary className="font-medium cursor-pointer">{t("expiredQ")}</summary>
                            <p className="mt-2 text-sm text-muted-foreground">{t("expiredA")}</p>
                        </details>
                    </div>
                </section>

                <section className="bg-muted p-6 rounded-xl text-center">
                    <h2 className="font-semibold mb-2">{t("stillNeedHelp")}</h2>
                    <p className="text-sm text-muted-foreground mb-4">{t("supportTeam")}</p>
                    <a href="mailto:support@uunn.app" className="inline-block bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90">
                        {t("contact")}
                    </a>
                </section>
            </div>
          </div>
        </div>
    );
}
