import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ForgotPasswordFlow } from "./ForgotPasswordFlow";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("forgotPassword.meta");
    return { title: t("title"), description: t("description") };
}

export default function ForgotPasswordPage() {
    return <ForgotPasswordFlow />;
}
