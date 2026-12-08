import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("privacy.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

export default async function PrivacyPage() {
    const t = await getTranslations("privacy");
    const strong = (chunks: React.ReactNode) => <strong>{chunks}</strong>;
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">{t("title")}</h1>
            <p className="text-sm text-muted-foreground mb-8">{t("effective")}</p>

            <div className="space-y-8">
                <section>
                    <h2 className="text-xl font-bold mb-4">{t("store.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("store.intro")}</p>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        <li>{t.rich("store.i1", { strong })}</li>
                        <li>{t.rich("store.i2", { strong })}</li>
                        <li>{t.rich("store.i3", { strong })}</li>
                        <li>{t.rich("store.i4", { strong })}</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("dont.title")}</h2>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        <li>{t.rich("dont.i1", { strong })}</li>
                        <li>{t.rich("dont.i2", { strong })}</li>
                        <li>{t.rich("dont.i3", { strong })}</li>
                        <li>{t.rich("dont.i4", { strong })}</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("ip.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("ip.p1")}</p>
                    <p className="text-muted-foreground">{t("ip.p2")}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("local.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("local.intro")}</p>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        <li>{t.rich("local.session", { strong })}</li>
                        <li>{t.rich("local.auth", { strong })}</li>
                        <li>{t.rich("local.language", { strong })}</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("third.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("third.intro")}</p>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        <li>{t.rich("third.supabase", { strong })}</li>
                        <li>{t.rich("third.gemini", { strong })}</li>
                        <li>{t.rich("third.vercel", { strong })}</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("retention.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("retention.body")}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("rights.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("rights.intro")}</p>
                    <div className="p-4 border rounded-md">
                        <h3 className="font-semibold mb-2">{t("rights.deleteTitle")}</h3>
                        <p className="text-xs text-muted-foreground">
                            {t.rich("rights.deleteBody", {
                                link: (chunks) => <Link href="/settings" className="text-primary hover:underline">{chunks}</Link>,
                            })}
                        </p>
                    </div>
                </section>

            </div>
          </div>
        </div>
    );
}
