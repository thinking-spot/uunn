import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Shield, Users, FileText, Lock, Eye, Code, ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DemoVideo } from "@/components/DemoVideo";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("landing.meta");
    return {
        title: t("title"),
        description: t("description"),
        openGraph: { title: t("ogTitle"), description: t("description"), type: "website" },
        twitter: { card: "summary", title: t("ogTitle"), description: t("description") },
    };
}

export default async function LandingPage() {
    const t = await getTranslations("landing");
    return (
        <div className="flex flex-col flex-1">
            <header className="px-4 lg:px-6 h-14 flex items-center">
                <Link className="flex items-center justify-center" href="#">
                    <Image src="/logo.png" alt="uunn" width={28} height={28} />
                </Link>
                <nav className="ml-auto flex items-center gap-4 sm:gap-6">
                    <LanguageSwitcher />
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
                        {t("nav.login")}
                    </Link>
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login?signup=1">
                        {t("nav.getStarted")}
                    </Link>
                </nav>
            </header>

            <main className="flex-1">
                {/* Hero */}
                <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-primary/5">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4 text-center">
                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                                    <span className="text-primary">uunn</span> <br />{t("hero.tagline")}
                                </h1>
                                <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
                                    {t("hero.subtitle")}
                                </p>
                            </div>
                            <div className="space-x-4">
                                <Link
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    href="/login?signup=1"
                                >
                                    {t("hero.primaryCta")}
                                </Link>
                                <Link
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    href="/how-it-works"
                                >
                                    {t("hero.secondaryCta")}
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Demo video — straddles the hero/features background boundary */}
                <section className="w-full relative">
                    <div className="absolute inset-0 flex flex-col" aria-hidden="true">
                        <div className="h-1/2 bg-primary/5" />
                        <div className="h-1/2" />
                    </div>
                    <div className="relative container px-4 md:px-6">
                        <div className="mx-auto max-w-3xl">
                            <DemoVideo />
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section className="w-full py-12 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6">
                        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <Shield className="h-12 w-12 text-primary" />
                                <h2 className="text-xl font-bold">{t("features.privateTitle")}</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    {t("features.privateBody")}
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <Users className="h-12 w-12 text-primary" />
                                <h2 className="text-xl font-bold">{t("features.decideTitle")}</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    {t("features.decideBody")}
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <FileText className="h-12 w-12 text-primary" />
                                <h2 className="text-xl font-bold">{t("features.actionTitle")}</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    {t("features.actionBody")}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How It Works */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <h2 className="text-3xl font-bold tracking-tighter text-center mb-12">{t("how.title")}</h2>
                        <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">1</div>
                                <h3 className="text-lg font-semibold">{t("how.step1Title")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("how.step1Body")}
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">2</div>
                                <h3 className="text-lg font-semibold">{t("how.step2Title")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("how.step2Body")}
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">3</div>
                                <h3 className="text-lg font-semibold">{t("how.step3Title")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("how.step3Body")}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Security */}
                <section className="w-full py-12 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6 max-w-4xl mx-auto">
                        <div className="flex flex-col md:flex-row items-center gap-8">
                            <div className="flex-1 space-y-4">
                                <h2 className="text-3xl font-bold tracking-tighter">{t("security.title")}</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    {t("security.body")}
                                </p>
                                <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                                    <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> {t("security.point1")}</li>
                                    <li className="flex items-center gap-2"><Eye className="h-4 w-4 text-primary" /> {t("security.point2")}</li>
                                    <li className="flex items-center gap-2"><Code className="h-4 w-4 text-primary" /> {t("security.point3")}</li>
                                </ul>
                                <Link href="/security" className="inline-flex items-center text-sm text-primary hover:underline">
                                    {t("security.learnMore")} <ArrowRight className="ml-1 h-4 w-4" />
                                </Link>
                            </div>
                            <div className="flex-shrink-0">
                                <div className="flex h-32 w-32 items-center justify-center rounded-full bg-primary/10">
                                    <Shield className="h-16 w-16 text-primary" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Trust */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <h2 className="text-3xl font-bold tracking-tighter text-center mb-12">{t("trust.title")}</h2>
                        <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">{t("trust.noTrackingTitle")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("trust.noTrackingBody")}
                                </p>
                            </div>
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">{t("trust.pseudonymousTitle")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("trust.pseudonymousBody")}
                                </p>
                            </div>
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">{t("trust.freeTitle")}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {t("trust.freeBody")}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="w-full py-16 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4 text-center">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">{t("cta.title")}</h2>
                            <p className="mx-auto max-w-[500px] text-gray-500 dark:text-gray-400">
                                {t("cta.body")}
                            </p>
                            <Link
                                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                href="/login?signup=1"
                            >
                                {t("cta.button")}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Contact */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4 text-center mb-8">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">{t.rich("contact.title", { brand: (chunks) => <span className="text-primary">{chunks}</span> })}</h2>
                            <p className="mx-auto max-w-[600px] text-gray-500 dark:text-gray-400">
                                {t("contact.body")}
                            </p>
                        </div>
                        <ContactForm />
                    </div>
                </section>
            </main>

        </div>
    );
}
