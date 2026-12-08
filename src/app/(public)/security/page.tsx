import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("security.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

export default async function SecurityPage() {
    const t = await getTranslations("security");
    const strong = (chunks: React.ReactNode) => <strong>{chunks}</strong>;
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

            <div className="space-y-8">
                <div className="bg-primary/5 p-6 rounded-xl border border-primary/20">
                    <h2 className="text-xl font-bold mb-2">{t("e2e.title")}</h2>
                    <p className="text-sm">{t("e2e.p1")}</p>
                    <p className="text-sm mt-2 text-muted-foreground">{t.rich("e2e.p2", { strong })}</p>
                </div>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("how.title")}</h2>
                    <div className="space-y-4 text-sm text-muted-foreground">
                        {(["rsa", "aes", "pbkdf2"] as const).map((k) => (
                            <div key={k} className="p-4 border rounded-md">
                                <h3 className="font-semibold text-foreground mb-1">{t(`how.${k}.title`)}</h3>
                                <p>{t(`how.${k}.body`)}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("zk.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("zk.intro")}</p>
                    <ul className="list-disc pl-6 space-y-1 text-sm text-muted-foreground">
                        {(["p1", "p2", "p3", "p4", "p5"] as const).map((k) => (
                            <li key={k}>{t(`zk.${k}`)}</li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("threat.title")}</h2>
                    <p className="text-muted-foreground mb-4">{t("threat.intro")}</p>
                    <h3 className="font-semibold mt-4 mb-2">{t("threat.protectTitle")}</h3>
                    <ul className="list-disc pl-6 space-y-1 text-sm text-muted-foreground">
                        {(["protect1", "protect2", "protect3"] as const).map((k) => (
                            <li key={k}>{t(`threat.${k}`)}</li>
                        ))}
                    </ul>
                    <h3 className="font-semibold mt-4 mb-2">{t("threat.limitTitle")}</h3>
                    <ul className="list-disc pl-6 space-y-1 text-sm text-muted-foreground">
                        <li>{t("threat.limit1")}</li>
                        <li>{t.rich("threat.limit2", { strong })}</li>
                        <li>{t("threat.limit3")}</li>
                        <li>{t("threat.limit4")}</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("ai.title")}</h2>
                    <div className="bg-amber-500/10 p-4 rounded-md border border-amber-500/30">
                        <p className="text-sm text-muted-foreground">{t.rich("ai.body", { strong })}</p>
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("open.title")}</h2>
                    <p className="text-muted-foreground text-sm">{t("open.body")}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">{t("best.title")}</h2>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        {(["b1", "b2", "b3", "b4", "b5"] as const).map((k) => (
                            <li key={k}>{t(`best.${k}`)}</li>
                        ))}
                    </ul>
                </section>

            </div>
          </div>
        </div>
    );
}
