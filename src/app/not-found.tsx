import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { CopyX } from "lucide-react";

export default async function NotFound() {
    const t = await getTranslations("notFound");
    return (
        <div className="flex h-[80vh] flex-col items-center justify-center space-y-6 text-center">
            <div className="flex flex-col items-center space-y-2">
                <CopyX className="h-16 w-16 text-muted-foreground" />
                <h1 className="text-4xl font-bold tracking-tight">404</h1>
                <h2 className="text-2xl font-semibold tracking-tight">{t("title")}</h2>
                <p className="text-muted-foreground max-w-sm">{t("body")}</p>
            </div>
            <Button asChild>
                <Link href="/dashboard">{t("back")}</Link>
            </Button>
        </div>
    );
}
