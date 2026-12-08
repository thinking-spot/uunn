import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default async function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const t = await getTranslations("footer");
    return (
        <div className="flex flex-col flex-1 w-full min-h-screen bg-background">
            <main className="flex flex-col flex-1 w-full overflow-y-auto">
                {children}
            </main>
            <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
                <div className="flex items-center gap-2">
                    <Link href="/"><Image src="/logo.png" alt="uunn" width={30} height={30} /></Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        &copy; 2026 uunn. {t("openSource")}
                    </p>
                </div>
                <nav className="sm:ml-auto flex items-center gap-4 sm:gap-6">
                    <Link
                        className="text-xs hover:underline underline-offset-4"
                        href="/privacy"
                    >
                        {t("privacy")}
                    </Link>
                    <Link
                        className="text-xs hover:underline underline-offset-4"
                        href="/security"
                    >
                        {t("security")}
                    </Link>
                    <Link
                        className="text-xs hover:underline underline-offset-4"
                        href="/how-it-works"
                    >
                        {t("howItWorks")}
                    </Link>
                    <Link
                        className="text-xs hover:underline underline-offset-4"
                        href="/education"
                    >
                        {t("education")}
                    </Link>
                    <Link
                        className="text-xs hover:underline underline-offset-4"
                        href="/about"
                    >
                        {t("about")}
                    </Link>
                    <LanguageSwitcher />
                </nav>
            </footer>
        </div>
    );
}
