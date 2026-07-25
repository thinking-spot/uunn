import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Shield, Users, FileText, Lock, Eye, Code, ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { DemoVideo } from "@/components/DemoVideo";

export const metadata: Metadata = {
    title: "Start a Union | A Free, Secure App",
    description: "A simple, secure way to create a union with anyone. E2E encrypted, open source, free for everyone. organize, vote, act, together.",
    openGraph: {
        title: "Start a Union | A Free, Secure App | uunn",
        description: "A simple, secure way to create a union with anyone. E2E encrypted, open source, free for everyone. organize, vote, act, together.",
        type: "website",
    },
    twitter: {
        card: "summary",
        title: "Start a Union | A Free, Secure App | uunn",
        description: "A simple, secure way to create a union with anyone. E2E encrypted, open source, free for everyone. organize, vote, act, together.",
    },
};

export default function LandingPage() {
    return (
        <div className="flex flex-col flex-1">
            <header className="px-4 lg:px-6 h-14 flex items-center">
                <Link className="flex items-center justify-center" href="#">
                    <Image src="/logo.png" alt="uunn" width={28} height={28} />
                </Link>
                <nav className="ml-auto flex gap-4 sm:gap-6">
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
                        Login
                    </Link>
                    <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login?signup=1">
                        Get Started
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
                                    <span className="text-primary">uunn</span> <br />your union starts here
                                </h1>
                                <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
                                    Encrypted, pseudonymous organizing for you and your coworkers. Talk it out, take a vote, and act together — without your employer watching.
                                </p>
                            </div>
                            <div className="space-x-4">
                                <Link
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    href="/login?signup=1"
                                >
                                    Start Organizing
                                </Link>
                                <Link
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    href="/how-it-works"
                                >
                                    See How It Works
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
                                <h2 className="text-xl font-bold">Private by Design</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Messages are encrypted on your device before they leave it. No email, no phone number, no real name — ever.
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <Users className="h-12 w-12 text-primary" />
                                <h2 className="text-xl font-bold">Decide Together</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Run secure votes and polls, track commitments, and know where your coworkers stand before you act.
                                </p>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-center">
                                <FileText className="h-12 w-12 text-primary" />
                                <h2 className="text-xl font-bold">From Talk to Action</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Turn conversations into petitions, grievances, and demand letters with built-in drafting tools.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How It Works */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <h2 className="text-3xl font-bold tracking-tighter text-center mb-12">How It Works</h2>
                        <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">1</div>
                                <h3 className="text-lg font-semibold">Create a Union</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Pick a pseudonym and a password — that&apos;s the whole signup. Your union is live in seconds.
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">2</div>
                                <h3 className="text-lg font-semibold">Invite Coworkers</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Share a secure invite link, in person or off-platform. Encryption keys are exchanged automatically.
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center space-y-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">3</div>
                                <h3 className="text-lg font-semibold">Organize Together</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Message privately, vote on what matters, draft your demands, and act as one.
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
                                <h2 className="text-3xl font-bold tracking-tighter">Built for Security</h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Organizing is legal. Retaliation still happens. uunn is built so there&apos;s nothing to leak: your messages and documents are encrypted on your device before they leave it, and we can&apos;t read them — so nobody can pressure us into handing them over.
                                </p>
                                <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                                    <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> End-to-end AES-256 encryption for every message and document</li>
                                    <li className="flex items-center gap-2"><Eye className="h-4 w-4 text-primary" /> Zero-knowledge servers — we store ciphertext, not content</li>
                                    <li className="flex items-center gap-2"><Code className="h-4 w-4 text-primary" /> Open source, so you can verify it instead of trusting us</li>
                                </ul>
                                <Link href="/security" className="inline-flex items-center text-sm text-primary hover:underline">
                                    Learn about our security model <ArrowRight className="ml-1 h-4 w-4" />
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
                        <h2 className="text-3xl font-bold tracking-tighter text-center mb-12">Why Workers Trust uunn</h2>
                        <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">No Tracking</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No analytics, no ad trackers, no data sold. We collect the bare minimum it takes to run the service.
                                </p>
                            </div>
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">Pseudonymous Accounts</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    A username and password is all it takes. Your real identity never enters the system, so it can never leave it.
                                </p>
                            </div>
                            <div className="p-6 rounded-lg border bg-background">
                                <h3 className="font-semibold mb-2">Free & Open Source</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Free for every worker, forever. The code is public — anyone can inspect it and hold us to our word.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="w-full py-16 md:py-24 lg:py-32">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4 text-center">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Ready to organize?</h2>
                            <p className="mx-auto max-w-[500px] text-gray-500 dark:text-gray-400">
                                Join workers everywhere building power in their workplaces. Free, encrypted, and built for you.
                            </p>
                            <Link
                                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                href="/login?signup=1"
                            >
                                Get Started — It&apos;s Free
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Contact */}
                <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
                    <div className="container px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4 text-center mb-8">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Message <span className="text-primary">uunn</span></h2>
                            <p className="mx-auto max-w-[600px] text-gray-500 dark:text-gray-400">
                                Questions, feedback, or something broken? Send us a note — anonymously, of course.
                            </p>
                        </div>
                        <ContactForm />
                    </div>
                </section>
            </main>

        </div>
    );
}
