"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "next-intl";

export default function ProtectedError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    const t = useTranslations("appError");

    useEffect(() => {
        import("@sentry/nextjs").then(Sentry => Sentry.captureException(error));
    }, [error]);

    return (
        <div className="flex h-[80vh] items-center justify-center p-6">
            <Card className="w-full max-w-md border-destructive/50">
                <CardHeader>
                    <div className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        <CardTitle>{t("title")}</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        {t("body")}
                    </p>
                </CardContent>
                <CardFooter className="gap-2">
                    <Button onClick={reset} variant="outline">
                        {t("retry")}
                    </Button>
                    <Button variant="ghost" onClick={() => window.location.href = "/dashboard"}>
                        {t("goDashboard")}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
