import { AlertTriangle } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function Disclaimer() {
    const t = await getTranslations("education");
    return (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex gap-3 items-start">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-900 dark:text-amber-200">{t("disclaimer")}</p>
        </div>
    );
}
