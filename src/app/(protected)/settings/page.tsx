'use client';

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUnion } from "@/context/UnionContext";
import { getUnion } from "@/lib/client-actions/unions";
import { updateUnionSettingsAction as updateUnionSettings } from "@/lib/union-actions";
import { getUserProfileAction, updateUserProfileAction, deleteAccountAction } from "@/lib/actions";
import { signOut } from "next-auth/react";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";

import { Loader2, Save, User, Settings, Trash2, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { STORAGE_KEYS } from "@/lib/constants";
import { RecoverySettings } from "@/components/RecoverySettings";
import { useLocale, useTranslations } from "next-intl";
import { useErrorText } from "@/i18n/use-error-text";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

// --- Profile Settings Tab ---
function ProfileSettings() {
    const t = useTranslations("settingsPage.profile");
    const locale = useLocale();
    const errText = useErrorText();
    const { user } = useAuth();
    const { activeUnion } = useUnion();

    const [username, setUsername] = useState("");
    const [joinedAt, setJoinedAt] = useState("");
    const [role, setRole] = useState("");
    const [location, setLocation] = useState("");
    const [preferredContact, setPreferredContact] = useState("");
    const [notificationEmail, setNotificationEmail] = useState("");

    const [loading, setLoading] = useState(false);
    const [initLoading, setInitLoading] = useState(true);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    useEffect(() => {
        getUserProfileAction().then(result => {
            if (result.profile) {
                setUsername(result.profile.username);
                setJoinedAt(result.profile.created_at);
                setLocation(result.profile.location || "");
                setPreferredContact(result.profile.preferred_contact || "");
                setNotificationEmail(result.profile.notification_email || "");
            }
            setInitLoading(false);
        });
    }, []);

    useEffect(() => {
        setRole(activeUnion?.role === "admin" ? t("admin") : t("member"));
    }, [activeUnion, t]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const result = await updateUserProfileAction(location, preferredContact, notificationEmail);
            if (result.error) {
                toast.error(errText(result.error));
            } else {
                toast.success(t("saved"));
            }
        } catch {
            toast.error(t("saveFailed"));
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        setDeleteLoading(true);
        try {
            const result = await deleteAccountAction();
            if (result.error) {
                toast.error(errText(result.error));
                setDeleteLoading(false);
                return;
            }
            // Clear crypto keys and sign out
            const { clearKeys } = await import("@/lib/key-store");
            clearKeys();
            sessionStorage.removeItem(STORAGE_KEYS.PRIVATE_KEY);
            sessionStorage.removeItem(STORAGE_KEYS.PUBLIC_KEY);
            await signOut({ redirect: true, redirectTo: "/login" });
        } catch {
            toast.error(t("deleteFailed"));
            setDeleteLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t("description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {initLoading ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
                ) : (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("username")}</label>
                            <input disabled className="w-full p-2 border rounded bg-muted" value={username} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("joined")}</label>
                            <input disabled className="w-full p-2 border rounded bg-muted" value={joinedAt ? new Date(joinedAt).toLocaleDateString(locale) : ""} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("adminStatus")}</label>
                            <input disabled className="w-full p-2 border rounded bg-muted" value={activeUnion ? role : t("noUnion")} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium block">{t("language")}</label>
                            <LanguageSwitcher />
                            <p className="text-xs text-muted-foreground">{t("languageHint")}</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("location")}</label>
                            <input
                                className="w-full p-2 border rounded"
                                placeholder={t("locationPlaceholder")}
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">{t("locationHint")}</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("contact")}</label>
                            <input
                                className="w-full p-2 border rounded"
                                placeholder={t("contactPlaceholder")}
                                value={preferredContact}
                                onChange={e => setPreferredContact(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">{t("contactHint")}</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("email")}</label>
                            <input
                                className="w-full p-2 border rounded"
                                type="email"
                                placeholder={t("emailPlaceholder")}
                                value={notificationEmail}
                                onChange={e => setNotificationEmail(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                {t.rich("emailHint", { strong: (c) => <strong>{c}</strong> })}
                            </p>
                        </div>
                    </>
                )}
            </CardContent>
            <CardFooter className="flex justify-between border-t pt-4">
                <Button onClick={handleSave} disabled={loading || initLoading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    {t("save")}
                </Button>
                <div>
                    {!showDeleteConfirm ? (
                        <Button
                            variant="outline"
                            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={initLoading}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t("delete")}
                        </Button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-destructive">{t("sure")}</span>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleDeleteAccount}
                                disabled={deleteLoading}
                            >
                                {deleteLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("yesDelete")}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                {t("cancel")}
                            </Button>
                        </div>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
}

// --- Union Settings Tab ---
function UnionSettings() {
    const t = useTranslations("settingsPage.union");
    const errText = useErrorText();
    const { activeUnion, refreshUnions } = useUnion();

    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(true);

    const [loading, setLoading] = useState(false);
    const [initLoading, setInitLoading] = useState(false);

    useEffect(() => {
        if (activeUnion) {
            setInitLoading(true);
            getUnion(activeUnion.id).then(u => {
                if (u) {
                    setLocation(u.location || "");
                    setDescription(u.description || "");
                    setIsPublic(u.isPublic !== false);
                }
                setInitLoading(false);
            });
        }
    }, [activeUnion]);

    const handleSave = async () => {
        if (!activeUnion) return;
        setLoading(true);
        try {
            const { error } = await updateUnionSettings(activeUnion.id, {
                location,
                description,
                is_public: isPublic
            });
            if (error) {
                toast.error(errText(error));
            } else {
                toast.success(t("saved"));
                refreshUnions();
            }
        } catch {
            toast.error(t("saveFailed"));
        } finally {
            setLoading(false);
        }
    };

    if (!activeUnion) {
        return (
            <Card>
                <CardContent className="p-8">
                    <p className="text-muted-foreground">{t("selectUnion")}</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("title")}</CardTitle>
                <CardDescription>{t.rich("description", { name: activeUnion.name, strong: (c) => <strong>{c}</strong> })}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {initLoading ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
                ) : (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("name")}</label>
                            <input disabled className="w-full p-2 border rounded bg-muted" value={activeUnion.name} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("location")}</label>
                            <input
                                className="w-full p-2 border rounded"
                                placeholder={t("locationPlaceholder")}
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">{t("locationHint")}</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t("descriptionLabel")}</label>
                            <textarea
                                className="w-full p-2 border rounded min-h-[100px]"
                                placeholder={t("descriptionPlaceholder")}
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-2 p-4 border rounded bg-secondary/10">
                            <input
                                type="checkbox"
                                id="public-toggle"
                                className="h-4 w-4"
                                checked={isPublic}
                                onChange={e => setIsPublic(e.target.checked)}
                            />
                            <label htmlFor="public-toggle" className="text-sm font-medium cursor-pointer">
                                {t("public")}
                            </label>
                        </div>
                    </>
                )}
            </CardContent>
            <CardFooter className="justify-end border-t pt-4">
                <Button onClick={handleSave} disabled={loading || initLoading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    {t("save")}
                </Button>
            </CardFooter>
        </Card>
    );
}

// --- Recovery Tab Wrapper ---
function RecoveryTab() {
    const [recoverySetUp, setRecoverySetUp] = useState<boolean | null>(null);

    const refresh = () => {
        getUserProfileAction().then(r => {
            if (r.profile) setRecoverySetUp(Boolean(r.profile.recovery_set_up));
        });
    };

    useEffect(() => { refresh(); }, []);

    if (recoverySetUp === null) {
        return (
            <Card>
                <CardContent className="flex justify-center p-8">
                    <Loader2 className="animate-spin" />
                </CardContent>
            </Card>
        );
    }

    return <RecoverySettings recoverySetUp={recoverySetUp} onRecoveryChanged={refresh} />;
}

// --- Settings Page ---
export default function SettingsPage() {
    const t = useTranslations("settingsPage");
    return (
        <div className="p-4 md:p-8 max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight mb-8">{t("title")}</h1>

            <Tabs defaultValue="profile">
                <TabsList className="mb-6">
                    <TabsTrigger value="profile">
                        <User className="mr-2 h-4 w-4" />
                        {t("tabProfile")}
                    </TabsTrigger>
                    <TabsTrigger value="recovery">
                        <KeyRound className="mr-2 h-4 w-4" />
                        {t("tabRecovery")}
                    </TabsTrigger>
                    <TabsTrigger value="union">
                        <Settings className="mr-2 h-4 w-4" />
                        {t("tabUnion")}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                    <ProfileSettings />
                </TabsContent>

                <TabsContent value="recovery">
                    <RecoveryTab />
                </TabsContent>

                <TabsContent value="union">
                    <UnionSettings />
                </TabsContent>
            </Tabs>
        </div>
    );
}
