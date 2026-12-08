import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Shield, Users, FileText, MessageSquare, Vote, Handshake, ArrowRight, Check } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("howItWorks.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

const CREATE_STEPS = ["signup", "create", "invite", "organize"] as const;
const JOIN_POINTS = ["p1", "p2", "p3", "p4"] as const;
const FEATURES = [
    { key: "messaging", Icon: MessageSquare },
    { key: "voting", Icon: Vote },
    { key: "drafting", Icon: FileText },
    { key: "alliances", Icon: Handshake },
] as const;
const SECURE_POINTS = [
    { key: "p1", Icon: Shield },
    { key: "p2", Icon: Users },
    { key: "p3", Icon: Shield },
    { key: "p4", Icon: Shield },
] as const;
const FAQ = ["free", "employer", "email", "e2e", "signal", "multiple"] as const;

export default async function HowItWorksPage() {
    const t = await getTranslations("howItWorks");
    return (
        <div className="w-full px-4 md:px-6 py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-4">{t("title")}</h1>
            <p className="text-xl text-muted-foreground mb-12">{t("lead")}</p>

            {/* Step-by-step: Create a Union */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">{t("create.title")}</h2>
                <div className="space-y-6">
                    {CREATE_STEPS.map((step, i) => (
                        <div key={step} className="flex gap-4 items-start">
                            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                            <div>
                                <h3 className="font-semibold text-lg">{t(`create.${step}.title`)}</h3>
                                <p className="text-muted-foreground text-sm">{t(`create.${step}.body`)}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-6">
                    <Link
                        className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                        href="/login?signup=1"
                    >
                        {t("create.cta")} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>
            </section>

            {/* Join a Union */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">{t("join.title")}</h2>
                <p className="text-muted-foreground mb-4">{t("join.intro")}</p>
                <div className="space-y-3">
                    {JOIN_POINTS.map((p) => (
                        <div key={p} className="flex items-start gap-3">
                            <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                            <p className="text-sm text-muted-foreground">{t(`join.${p}`)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* What You Can Do */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">{t("can.title")}</h2>
                <div className="grid gap-6 md:grid-cols-2">
                    {FEATURES.map(({ key, Icon }) => (
                        <div key={key} className="p-6 rounded-lg border bg-card">
                            <Icon className="h-8 w-8 text-primary mb-3" />
                            <h3 className="font-semibold text-lg mb-2">{t(`can.${key}.title`)}</h3>
                            <p className="text-muted-foreground text-sm">{t(`can.${key}.body`)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Security */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">{t("secure.title")}</h2>
                <div className="bg-primary/5 p-6 rounded-xl border border-primary/20">
                    <p className="text-muted-foreground mb-4">{t("secure.body")}</p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        {SECURE_POINTS.map(({ key, Icon }) => (
                            <li key={key} className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary shrink-0" /> {t(`secure.${key}`)}</li>
                        ))}
                    </ul>
                    <Link href="/security" className="inline-flex items-center text-sm text-primary hover:underline mt-4">
                        {t("secure.link")} <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                </div>
            </section>

            {/* FAQ */}
            <section className="mb-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">{t("faq.title")}</h2>
                <div className="space-y-6">
                    {FAQ.map((item) => (
                        <div key={item}>
                            <h3 className="font-semibold mb-1">{t(`faq.${item}.q`)}</h3>
                            <p className="text-sm text-muted-foreground">{t(`faq.${item}.a`)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="text-center py-8">
                <h2 className="text-3xl font-bold tracking-tighter mb-4">{t("cta.title")}</h2>
                <p className="text-muted-foreground mb-6 max-w-lg mx-auto">{t("cta.body")}</p>
                <div className="space-x-4">
                    <Link
                        className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                        href="/login?signup=1"
                    >
                        {t("cta.primary")}
                    </Link>
                    <Link
                        className="inline-flex h-11 items-center justify-center rounded-md border border-input bg-background px-8 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                        href="/education"
                    >
                        {t("cta.secondary")}
                    </Link>
                </div>
            </section>
          </div>
        </div>
    );
}
