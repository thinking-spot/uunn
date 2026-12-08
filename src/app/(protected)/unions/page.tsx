"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Users, ArrowRightLeft, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
    searchUnionsAction,
    requestJoinUnionAction,
    getPendingAllianceRequestsAction,
    respondToAllianceRequestAction
} from "@/lib/union-actions"; // Direct server actions
import {
    createUnion,
    joinUnion,
    requestAlliance,
    getAlliedUnions,
    getUnion,
    Union
} from "@/lib/client-actions/unions";
import { distributeAllianceKeys } from "@/lib/client-actions/alliances";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import ProtectedRoute from "@/components/ProtectedRoute";

import { useUnion } from "@/context/UnionContext";
import { useTranslations } from "next-intl";
import { useErrorText } from "@/i18n/use-error-text";

type SearchResult = { id: string; name: string; location?: string | null; description?: string | null; member_count?: { count: number }[] };
type PendingAllianceRequest = { requestId: string; union: { id: string; name: string } };

const VALID_TABS = new Set(["my-unions", "join", "create", "discover", "allied"]);

export default function UnionsPage() {
    const t = useTranslations("unionsPage");
    const errText = useErrorText();
    const { user } = useAuth();
    const searchParams = useSearchParams();
    const tabParam = searchParams.get("tab");
    const initialTab = tabParam && VALID_TABS.has(tabParam) ? tabParam : "my-unions";
    const { unions, activeUnion, refreshUnions, setActiveUnion } = useUnion();
    const [alliedUnions, setAlliedUnions] = useState<Union[]>([]);
    // loading is handled by UnionContext for unions, but we might want local loading for actions
    const [actionLoading, setActionLoading] = useState(false);

    // Form States
    const [joinCode, setJoinCode] = useState("");
    const [createName, setCreateName] = useState("");
    const [createLocation, setCreateLocation] = useState("");
    const [createDescription, setCreateDescription] = useState("");
    const [allianceCode, setAllianceCode] = useState("");
    const [selectedUnionId, setSelectedUnionId] = useState("");

    useEffect(() => {
        if (unions.length > 0) {
            setSelectedUnionId(unions[0].id);
            loadAllies(unions[0].id);
        }
    }, [unions]);

    const loadAllies = async (unionId: string) => {
        try {
            const allies = await getAlliedUnions(unionId);
            setAlliedUnions(allies);
        } catch (error) {
            console.error("Failed to load allies:", error);
            toast.error(t("toast.loadAlliesFailed"));
        }
    };

    const handleCreate = async () => {
        if (!createName || !user) return;
        setActionLoading(true);
        try {
            const newUnionId = await createUnion(createName, user.uid, createLocation || undefined, createDescription || undefined);
            setCreateName("");
            setCreateLocation("");
            setCreateDescription("");
            toast.success(t("toast.created"));
            await refreshUnions();
            // Force set active union to the new one
            const newUnion = await getUnion(newUnionId);
            if (newUnion) setActiveUnion(newUnion);
        } catch (error) {
            toast.error(t("toast.createError", { message: errText(error) }));
        } finally {
            setActionLoading(false);
        }
    };

    const handleJoin = async () => {
        if (!joinCode || !user) return;
        setActionLoading(true);
        try {
            const newUnionId = await joinUnion(joinCode, user.uid);
            setJoinCode("");
            toast.success(t("toast.joined"));
            await refreshUnions();
            // Force set active union to the new one
            const newUnion = await getUnion(newUnionId);
            if (newUnion) setActiveUnion(newUnion);
        } catch (error) {
            toast.error(t("toast.joinError", { message: errText(error) }));
        } finally {
            setActionLoading(false);
        }
    };

    const handleRequestAlliance = async () => {
        if (!allianceCode || !selectedUnionId) return;
        try {
            await requestAlliance(selectedUnionId, allianceCode);
            setAllianceCode("");
            toast.success(t("toast.allianceSent"));
        } catch (error) {
            toast.error(t("toast.allianceError", { message: errText(error) }));
        }
    };

    // Discovery State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchLocation, setSearchLocation] = useState("");
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);

    const handleSearch = async () => {
        setSearching(true);
        try {
            const { unions, error } = await searchUnionsAction(searchQuery, searchLocation);
            if (unions) setSearchResults(unions);
            else if (error) toast.error(t("toast.searchFailed"));
        } finally {
            setSearching(false);
        }
    };

    const handleRequestJoin = async (unionId: string) => {
        if (!confirm(t("toast.confirmJoin"))) return;
        try {
            const { error } = await requestJoinUnionAction(unionId);
            if (error) toast.error(errText(error));
            else toast.success(t("toast.requestSent"));
        } catch {
            toast.error(t("toast.requestFailed"));
        }
    };

    return (
        <ProtectedRoute>
            <div className="p-4 md:p-8 max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{t("title")}</h1>
                        <p className="text-sm md:text-base text-muted-foreground">{t("subtitle")}</p>
                    </div>
                </div>

                <Tabs defaultValue={initialTab} className="w-full">
                    <div className="overflow-x-auto pb-2 -mx-4 px-4 md:px-0 md:mx-0">
                        <TabsList className="mb-6 md:mb-8 inline-flex w-auto min-w-full md:min-w-0 justify-start">
                            <TabsTrigger value="my-unions" className="whitespace-nowrap">{t("tabMy")}</TabsTrigger>
                            <TabsTrigger value="join" className="whitespace-nowrap">{t("tabJoin")}</TabsTrigger>
                            <TabsTrigger value="create" className="whitespace-nowrap">{t("tabCreate")}</TabsTrigger>
                            <TabsTrigger value="discover" className="whitespace-nowrap">{t("tabDiscover")}</TabsTrigger>
                            <TabsTrigger value="allied" className="whitespace-nowrap">{t("tabAllied")}</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="my-unions">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {unions.map(union => (
                                <div key={union.id} className="rounded-xl border bg-card p-6 shadow-sm">
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                            {union.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg">{union.name}</h3>
                                            <div className="flex items-center text-xs text-muted-foreground">
                                                <Users className="mr-1 h-3 w-3" />
                                                {t("memberCount", { count: union.memberCount })}
                                            </div>
                                        </div>
                                    </div>
                                    {union.location && (
                                        <p className="text-xs text-muted-foreground mb-1">📍 {union.location}</p>
                                    )}
                                    {union.description && (
                                        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{union.description}</p>
                                    )}
                                    {union.role === 'admin' && (
                                        <p className="text-xs text-muted-foreground mb-2">
                                            {t.rich("inviteLives", {
                                                link: (c) => <Link href="/members" className="text-primary hover:underline">{c}</Link>,
                                            })}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="join">
                        {/* ... existing join content ... */}
                        <div className="max-w-md mx-auto mt-12 p-6 border rounded-xl bg-card">
                            <h3 className="text-lg font-semibold mb-4">{t("joinTitle")}</h3>
                            <div className="space-y-4">
                                <input
                                    placeholder={t("joinPlaceholder")}
                                    className="w-full p-2 border rounded-md"
                                    value={joinCode}
                                    onChange={(e) => setJoinCode(e.target.value)}
                                />
                                <button
                                    onClick={handleJoin}
                                    className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium hover:bg-primary/90"
                                >
                                    {t("joinButton")}
                                </button>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="create">
                        <div className="max-w-md mx-auto mt-12 p-6 border rounded-xl bg-card">
                            <h3 className="text-lg font-semibold mb-4">{t("createTitle")}</h3>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="create-name" className="text-sm font-medium block mb-1">
                                        {t("unionName")}
                                    </label>
                                    <input
                                        id="create-name"
                                        placeholder={t("unionNamePlaceholder")}
                                        className="w-full p-2 border rounded-md"
                                        maxLength={200}
                                        value={createName}
                                        onChange={(e) => setCreateName(e.target.value)}
                                        aria-describedby="create-name-help"
                                    />
                                    <p id="create-name-help" className="text-xs text-muted-foreground mt-1">
                                        {createName.length > 0
                                            ? t("charCount", { count: createName.length })
                                            : t("nameRequired")}
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="create-location" className="text-sm font-medium block mb-1">
                                        {t("location")} <span className="text-muted-foreground font-normal">{t("optional")}</span>
                                    </label>
                                    <input
                                        id="create-location"
                                        placeholder={t("locationPlaceholder")}
                                        className="w-full p-2 border rounded-md"
                                        maxLength={200}
                                        value={createLocation}
                                        onChange={(e) => setCreateLocation(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="create-description" className="text-sm font-medium block mb-1">
                                        {t("description")} <span className="text-muted-foreground font-normal">{t("optional")}</span>
                                    </label>
                                    <textarea
                                        id="create-description"
                                        placeholder={t("descriptionPlaceholder")}
                                        className="w-full p-2 border rounded-md min-h-[80px]"
                                        maxLength={2000}
                                        value={createDescription}
                                        onChange={(e) => setCreateDescription(e.target.value)}
                                        aria-describedby="create-desc-help"
                                    />
                                    <p id="create-desc-help" className="text-xs text-muted-foreground mt-1">
                                        {t("descCharCount", { count: createDescription.length })}
                                    </p>
                                </div>
                                <button
                                    onClick={handleCreate}
                                    disabled={actionLoading || !createName.trim()}
                                    className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {actionLoading ? t("creating") : t("createButton")}
                                </button>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="discover">
                        <div className="max-w-4xl mx-auto space-y-8">
                            {/* Search Section */}
                            <div className="space-y-4">
                                <h3 className="text-xl font-semibold">{t("browseTitle")}</h3>
                                <div className="flex flex-col md:flex-row gap-4">
                                    <input
                                        placeholder={t("searchName")}
                                        className="flex-1 p-3 border rounded-lg bg-background"
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                    />
                                    <input
                                        placeholder={t("searchLocation")}
                                        className="flex-1 md:max-w-xs p-3 border rounded-lg bg-background"
                                        value={searchLocation}
                                        onChange={e => setSearchLocation(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                    />
                                    <button
                                        onClick={handleSearch}
                                        disabled={searching}
                                        className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium"
                                    >
                                        {searching ? t("searching") : t("search")}
                                    </button>
                                </div>
                            </div>

                            {/* Results */}
                            <div className="grid gap-4 md:grid-cols-2">
                                {searchResults.length === 0 && !searching ? (
                                    <div className="col-span-2 text-center py-12 text-muted-foreground border-dashed border rounded-xl">
                                        {t("useSearch")}
                                    </div>
                                ) : (
                                    searchResults.map((u) => (
                                        <div key={u.id} className="border rounded-xl p-6 bg-card flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-lg">{u.name}</h4>
                                                {u.location && (
                                                    <div className="text-sm text-muted-foreground mb-1">📍 {u.location}</div>
                                                )}
                                                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{u.description || t("noDescription")}</p>
                                                <div className="mt-4 flex items-center gap-2 text-xs font-medium bg-secondary/50 w-fit px-2 py-1 rounded">
                                                    <Users className="h-3 w-3" />
                                                    {t("membersBadge", { count: u.member_count?.[0]?.count || 0 })}
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <button
                                                    onClick={() => handleRequestJoin(u.id)}
                                                    className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90"
                                                >
                                                    {t("requestInvite")}
                                                </button>
                                                {unions.length > 0 && (
                                                    <button
                                                        onClick={async () => {
                                                            if (!selectedUnionId) {
                                                                toast.error(t("toast.selectFirst"));
                                                                return;
                                                            }
                                                            if (!confirm(t("toast.confirmAlliance", { name: u.name }))) return;
                                                            try {
                                                                await requestAlliance(selectedUnionId, u.id);
                                                                toast.success(t("toast.allianceSent"));
                                                            } catch (error) {
                                                                toast.info(t("toast.allianceFailed", { message: errText(error) }));
                                                            }
                                                        }}
                                                        className="border border-primary text-primary px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/5"
                                                    >
                                                        {t("requestAlliance")}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Legacy Alliance Request (Still useful for direct codes) */}
                            <div className="mt-12 pt-8 border-t">
                                <h3 className="text-md font-medium mb-4 flex items-center gap-2">
                                    <ArrowRightLeft className="h-4 w-4" />
                                    {t("directCodeTitle")}
                                </h3>
                                <div className="flex flex-col md:flex-row gap-4 max-w-2xl">
                                    <select
                                        value={selectedUnionId}
                                        onChange={(e) => setSelectedUnionId(e.target.value)}
                                        className="p-2 border rounded-md"
                                    >
                                        {unions.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                    </select>
                                    <input
                                        placeholder={t("targetCodePlaceholder")}
                                        className="flex-1 p-2 border rounded-md"
                                        value={allianceCode}
                                        onChange={(e) => setAllianceCode(e.target.value)}
                                    />
                                    <button
                                        onClick={handleRequestAlliance}
                                        className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md font-medium"
                                    >
                                        {t("connect")}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="allied">
                        <div className="max-w-4xl mx-auto space-y-8">
                            {/* Pending Alliance Requests */}
                            <PendingAllianceRequests unionId={activeUnion?.id} />

                            <h3 className="text-lg font-semibold mb-4">{t("alliedTitle")}</h3>
                            {alliedUnions.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-12 text-center">
                                    <ShieldCheck className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
                                    <p className="text-muted-foreground">{t("noAlliances")}</p>
                                </div>
                            ) : (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {alliedUnions.map(ally => (
                                        <AlliedUnionCard
                                            key={ally.id}
                                            ally={ally}
                                            canRepair={activeUnion?.role === 'admin'}
                                            onDissolved={() => activeUnion && loadAllies(activeUnion.id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </ProtectedRoute>
    );
}

function AlliedUnionCard({ ally, canRepair, onDissolved }: { ally: Union; canRepair: boolean; onDissolved: () => void }) {
    const t = useTranslations("unionsPage");
    const errText = useErrorText();
    const [repairing, setRepairing] = useState(false);
    const [repaired, setRepaired] = useState(false);
    const [dissolving, setDissolving] = useState(false);

    const handleRepair = async () => {
        if (!ally.allianceId) return;
        setRepairing(true);
        try {
            const { distributeAllianceKeys } = await import("@/lib/client-actions/alliances");
            await distributeAllianceKeys(ally.allianceId);
            setRepaired(true);
            toast.success(t("toast.repairedOk"));
        } catch (e) {
            const reason = e instanceof Error ? errText(e) : t("toast.unknownError");
            toast.error(t("toast.repairFailed", { message: reason }));
        } finally {
            setRepairing(false);
        }
    };

    const handleDissolve = async () => {
        if (!ally.allianceId) return;
        // Confirm explicitly — this irreversibly deletes the encrypted alliance
        // channel and all its message history (CASCADE on AllianceMessages).
        const ok = window.confirm(t("toast.confirmEnd", { name: ally.name }));
        if (!ok) return;
        setDissolving(true);
        try {
            const { dissolveAllianceAction } = await import("@/lib/union-actions");
            const result = await dissolveAllianceAction(ally.allianceId);
            if ('error' in result && result.error) {
                toast.error(errText(result.error));
                setDissolving(false);
                return;
            }
            toast.success(t("toast.ended", { name: ally.name }));
            onDissolved();
        } catch (e) {
            toast.error(t("toast.dissolveFailed", { message: e instanceof Error ? errText(e) : t("toast.unknownError") }));
            setDissolving(false);
        }
    };

    return (
        <div className="p-4 border rounded-lg bg-card space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold">
                        {ally.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <div className="font-medium truncate">{ally.name}</div>
                        <div className="text-xs text-muted-foreground">{t("allianceActive")}</div>
                    </div>
                </div>
                <div className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full font-medium shrink-0">
                    {t("partners")}
                </div>
            </div>
            {canRepair && ally.allianceId && (
                <div className="border-t pt-3 space-y-2">
                    <button
                        onClick={handleRepair}
                        disabled={repairing || repaired || dissolving}
                        className="w-full text-xs text-muted-foreground hover:text-foreground py-1.5 rounded border border-dashed hover:border-solid transition-all flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                        {repairing && <Loader2 className="h-3 w-3 animate-spin" />}
                        {repaired
                            ? t("repaired")
                            : repairing
                                ? t("repairing")
                                : t("repair")}
                    </button>
                    <p className="text-[10px] text-muted-foreground px-1">
                        {t("repairHint")}
                    </p>
                    <button
                        onClick={handleDissolve}
                        disabled={dissolving || repairing}
                        className="w-full text-xs text-destructive hover:bg-destructive/5 py-1.5 rounded border border-dashed border-destructive/40 hover:border-destructive transition-all flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                        {dissolving && <Loader2 className="h-3 w-3 animate-spin" />}
                        {dissolving ? t("ending") : t("endAlliance")}
                    </button>
                    <p className="text-[10px] text-muted-foreground px-1">
                        {t("endHint")}
                    </p>
                </div>
            )}
        </div>
    );
}

function PendingAllianceRequests({ unionId }: { unionId?: string }) {
    const t = useTranslations("unionsPage");
    const errText = useErrorText();
    const [requests, setRequests] = useState<PendingAllianceRequest[]>([]);

    useEffect(() => {
        if (unionId) load();
    }, [unionId]);

    const load = async () => {
        if (!unionId) return;
        const { requests: data } = await getPendingAllianceRequestsAction(unionId);
        if (data) setRequests(data);
    };

    const handleRespond = async (id: string, accept: boolean) => {
        // Accepting commits the alliance row first; key distribution happens
        // client-side after. If distribution fails the alliance exists but
        // can't be used — retry with backoff before giving up, and surface a
        // recoverable error if all retries fail.
        try {
            await respondToAllianceRequestAction(id, accept);
        } catch {
            toast.error(t("toast.responseFailed"));
            load();
            return;
        }

        if (!accept) {
            toast.success(t("toast.denied"));
            load();
            return;
        }

        toast.info(t("toast.settingUp"));
        let lastError: unknown = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await distributeAllianceKeys(id);
                toast.success(t("toast.established"));
                load();
                return;
            } catch (e) {
                lastError = e;
                if (attempt < 3) {
                    await new Promise(r => setTimeout(r, 500 * attempt));
                }
            }
        }
        const reason = lastError instanceof Error ? errText(lastError) : t("toast.unknownError");
        toast.error(t("toast.setupFailed", { reason }), { duration: 10_000 });
        load();
    };

    if (requests.length === 0) return null;

    return (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">
            <h3 className="font-semibold text-yellow-800 mb-2">{t("pendingTitle")}</h3>
            <div className="space-y-2">
                {requests.map(req => (
                    <div key={req.requestId} className="flex items-center justify-between bg-white p-3 rounded border border-yellow-100">
                        <span className="font-medium">{req.union.name} <span className="text-xs font-normal text-muted-foreground mr-2">{t("wantsToConnect")}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => handleRespond(req.requestId, false)} className="text-sm px-3 py-1 text-red-600 hover:bg-red-50 rounded">{t("deny")}</button>
                            <button onClick={() => handleRespond(req.requestId, true)} className="text-sm px-3 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90">{t("accept")}</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

