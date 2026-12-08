'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { joinSecureInvite } from "@/lib/client-actions/unions";
import { useAuth } from "@/context/AuthContext";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useErrorText } from "@/i18n/use-error-text";

export default function InviteClient({ inviteId, unionName }: { inviteId: string, unionName: string }) {
    const t = useTranslations('inviteClient');
    const errText = useErrorText();
    const [status, setStatus] = useState<'idle' | 'validating' | 'joining' | 'success' | 'error'>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [privateKeyStr, setPrivateKeyStr] = useState('');
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        // 1. Extract Private Key from Hash
        if (typeof window !== 'undefined') {
            const hash = window.location.hash.substring(1); // Remove '#'
            if (!hash) {
                // Reads window.location.hash, so it can only run after mount.
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setStatus('error');
                setErrorMsg(t("missingKey"));
                return;
            }
            try {
                // URL fragment is Base64(JSON(JWK)); decode and validate as JSON,
                // then hand the raw JSON string to joinSecureInvite below.
                const decoded = atob(hash);
                JSON.parse(decoded);
                setPrivateKeyStr(decoded);
                setStatus('validating');
            } catch {
                setStatus('error');
                setErrorMsg(t("corrupted"));
            }
        }
    }, [t]);

    const handleJoin = async () => {
        if (!user) {
            // Redirect to login with return URL
            // Encoded return URL must include the HASH because server ignores hash.
            // Client-side redirect works.
            const returnUrl = encodeURIComponent(`/invite/${inviteId}#${btoa(privateKeyStr)}`);
            router.push(`/login?redirectTo=${returnUrl}`); // Login page needs to handle redirectTo
            return;
        }

        setStatus('joining');
        try {
            await joinSecureInvite(inviteId, privateKeyStr);
            setStatus('success');
            setTimeout(() => {
                router.push('/dashboard');
            }, 1000);
        } catch (e) {
            setStatus('error');
            setErrorMsg(errText(e, t("failedJoin")));
        }
    };

    if (loading) return <div>{t("loading")}</div>;

    if (status === 'error') {
        return (
            <Card className="w-full max-w-md border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive flex items-center gap-2">
                        <XCircle /> {t("errorTitle")}
                    </CardTitle>
                    <CardDescription>{errorMsg}</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button variant="outline" onClick={() => router.push('/')}>{t("goHome")}</Button>
                </CardFooter>
            </Card>
        );
    }

    if (status === 'success') {
        return (
            <Card className="w-full max-w-md border-green-500">
                <CardHeader>
                    <CardTitle className="text-green-600 flex items-center gap-2">
                        <CheckCircle2 /> {t("successTitle")}
                    </CardTitle>
                    <CardDescription>{t("redirecting", { unionName })}</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="text-center">{t("joinTitle", { unionName })}</CardTitle>
                <CardDescription className="text-center">
                    {t("invited")}
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center py-6">
                <div className="bg-muted p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center mb-4 text-2xl">
                    🏢
                </div>
                {user ? (
                    <p className="text-sm text-muted-foreground">
                        {t.rich("joiningAs", {
                            name: user.displayName ?? "",
                            strong: (chunks) => <span className="font-semibold text-foreground">{chunks}</span>,
                        })}
                    </p>
                ) : (
                    <p className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                        {t("mustLogin")}
                    </p>
                )}
            </CardContent>
            <CardFooter>
                <Button
                    className="w-full"
                    size="lg"
                    onClick={handleJoin}
                    disabled={status === 'joining' || status === 'idle'} // Idle means key not parsed yet
                >
                    {status === 'joining' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {user ? t("accept") : t("loginButton")}
                </Button>
            </CardFooter>
        </Card>
    );
}
