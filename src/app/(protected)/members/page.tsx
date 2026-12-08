"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users, UserPlus, Copy, ShieldCheck, ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";

import { useState, useEffect } from "react";
import { getPendingJoinRequestsAction, respondToJoinRequestAction, getUnionMembersAction, promoteMemberAction } from "@/lib/union-actions";
import { removeMemberAndRotateKey, createSecureInvite, refreshInviteKey } from "@/lib/client-actions/unions";
import { fingerprintFromJson } from "@/lib/key-fingerprint";
import { rowsOf } from "@/lib/db-rows";
import { useUnion } from "@/context/UnionContext";
import { useAuth } from "@/context/AuthContext";
import { Check, X, ShieldAlert, ShieldPlus, UserMinus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { useErrorText } from "@/i18n/use-error-text";

type JoinRequest = { id: string; created_at: string; user?: { username?: string } | null };
type MemberRow = { id: string; username: string; role: string; joinedAt: string; publicKey: string | null; fingerprint?: string | null };

export default function MembersPage() {
    const t = useTranslations("membersPage");
    const locale = useLocale();
    const errText = useErrorText();
    const roleLabel = (role: string) => (role === "admin" ? t("roleAdmin") : role === "member" ? t("roleMember") : role);
    const { activeUnion } = useUnion();
    const { user } = useAuth();
    const [requests, setRequests] = useState<JoinRequest[]>([]);
    const [members, setMembers] = useState<MemberRow[]>([]);
    const [membersLoading, setMembersLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [respondingTo, setRespondingTo] = useState<string | null>(null);
    const [memberQuery, setMemberQuery] = useState("");
    type SortKey = 'username' | 'role' | 'joinedAt';
    type SortDir = 'asc' | 'desc';
    const [sortKey, setSortKey] = useState<SortKey>('joinedAt');
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const PAGE_SIZE = 25;
    const [page, setPage] = useState(0);

    const isAdmin = activeUnion?.role === 'admin';

    const filteredMembers = memberQuery.trim()
        ? members.filter(m => m.username?.toLowerCase().includes(memberQuery.trim().toLowerCase()))
        : members;

    const sortedMembers = [...filteredMembers].sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1;
        if (sortKey === 'username') return (a.username || '').localeCompare(b.username || '') * dir;
        if (sortKey === 'role') return (a.role || '').localeCompare(b.role || '') * dir;
        // joinedAt
        const at = new Date(a.joinedAt || 0).getTime();
        const bt = new Date(b.joinedAt || 0).getTime();
        return (at - bt) * dir;
    });

    const pageCount = Math.max(1, Math.ceil(sortedMembers.length / PAGE_SIZE));
    // Clamp the page in case filter/sort changes shrink the list.
    const safePage = Math.min(page, pageCount - 1);
    const pagedMembers = sortedMembers.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

    // Reset to page 0 when the filter or sort changes — the user is asking
    // for a new view of the data, current page index is no longer meaningful.
    useEffect(() => { setPage(0); }, [memberQuery, sortKey, sortDir]);

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            // Sensible defaults per column: newest joins first, A→Z for names.
            setSortDir(key === 'joinedAt' ? 'desc' : 'asc');
        }
    };
    const ariaSortFor = (key: SortKey): 'ascending' | 'descending' | 'none' =>
        sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';

    useEffect(() => {
        if (activeUnion) {
            loadMembers();
            if (isAdmin) loadRequests();
        }
    }, [activeUnion]);

    const loadMembers = async () => {
        if (!activeUnion) return;
        setMembersLoading(true);
        const result = await getUnionMembersAction(activeUnion.id);
        if (result.members) {
            // Compute key fingerprints client-side (H8). Done here rather
            // than on the server so admins can verify the value locally
            // against an out-of-band channel without trusting the server.
            const withFingerprints = await Promise.all(
                result.members.map(async (m) => ({
                    ...m,
                    fingerprint: await fingerprintFromJson(m.publicKey),
                }))
            );
            setMembers(withFingerprints);
        }
        setMembersLoading(false);
    };

    const loadRequests = async () => {
        if (!activeUnion) return;
        const { requests: data } = await getPendingJoinRequestsAction(activeUnion.id);
        if (data) setRequests(rowsOf<JoinRequest>(data));
    };

    const handleRespond = async (requestId: string, accept: boolean) => {
        setRespondingTo(requestId);
        try {
            const { error } = await respondToJoinRequestAction(requestId, accept);
            if (error) toast.error(errText(error));
            else {
                toast.success(accept ? t("approved") : t("denied"));
                loadRequests();
                if (accept) loadMembers();
            }
        } catch {
            toast.error(t("errorRespond"));
        } finally {
            setRespondingTo(null);
        }
    };

    const handlePromote = async (memberId: string, username: string) => {
        if (!activeUnion) return;
        if (!confirm(t("confirmPromote", { name: username }))) return;
        setActionLoading(memberId + '-promote');
        try {
            const result = await promoteMemberAction(activeUnion.id, memberId);
            if (result.error) toast.error(errText(result.error));
            else {
                toast.success(t("nowAdmin", { name: username }));
                loadMembers();
            }
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemove = async (memberId: string, username: string) => {
        if (!activeUnion) return;
        if (!confirm(t("confirmRemove", { name: username }))) return;
        setActionLoading(memberId + '-remove');
        try {
            await removeMemberAndRotateKey(activeUnion.id, memberId);
            toast.success(t("removed", { name: username }));
            loadMembers();
        } catch {
            toast.error(t("removeFailed"));
        } finally {
            setActionLoading(null);
        }
    };

    const copyInviteCode = () => {
        if (!activeUnion?.inviteCode) return;
        navigator.clipboard.writeText(activeUnion.inviteCode)
            .then(() => toast.success(t("codeCopied")))
            .catch(() => toast.error(t("copyFailedManual")));
    };

    if (!activeUnion) {
        return <div className="p-8 text-center text-muted-foreground">{t("selectUnion")}</div>;
    }

    return (
        <ProtectedRoute>
            <div className="p-4 md:p-8 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
                        <p className="text-muted-foreground">
                            {membersLoading ? t('loading') : t.rich('countIn', { count: members.length, name: activeUnion.name, strong: (c) => <strong>{c}</strong> })}
                        </p>
                    </div>
                </div>

                {/* Invite Section — admin-only (invite code grants key escrow access) */}
                {isAdmin && activeUnion.inviteCode && (
                <Card className="mb-8 border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <UserPlus className="h-5 w-5" /> {t("inviteTitle")}
                        </CardTitle>
                        <CardDescription>
                            {t("inviteDescription")}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <InvitationsPanel unionId={activeUnion.id} />
                        <div>
                            <label className="block text-xs text-muted-foreground mb-1">
                                {t("inviteCodeAdvanced")}
                            </label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 flex items-center gap-2 p-2 bg-muted rounded border font-mono text-sm">
                                    <span className="truncate">{activeUnion.inviteCode}</span>
                                </div>
                                <Button variant="outline" size="sm" onClick={copyInviteCode} title={t("copyInviteCode")}>
                                    <Copy className="h-4 w-4 mr-1" /> {t("copy")}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {t.rich("pasteHint", { strong: (c) => <strong>{c}</strong> })}
                            </p>
                        </div>
                        <RefreshInviteKeyButton unionId={activeUnion.id} />
                    </CardContent>
                </Card>
                )}

                <Tabs defaultValue="list" className="w-full">
                    <TabsList className="mb-6">
                        <TabsTrigger value="list" className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            {t("tabList")}
                        </TabsTrigger>
                        {isAdmin && (
                            <TabsTrigger value="requests" className="flex items-center gap-2">
                                <ShieldAlert className="h-4 w-4" />
                                {t("tabRequests")}
                                {requests.length > 0 && (
                                    <span className="ml-1 bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0.5 rounded-full">
                                        {requests.length}
                                    </span>
                                )}
                            </TabsTrigger>
                        )}
                    </TabsList>

                    <TabsContent value="list">
                        {!membersLoading && members.length > 8 && (
                            <div className="mb-3">
                                <input
                                    type="search"
                                    value={memberQuery}
                                    onChange={(e) => setMemberQuery(e.target.value)}
                                    placeholder={t("filterPlaceholder", { count: members.length })}
                                    aria-label={t("filterLabel")}
                                    className="flex h-9 w-full sm:w-72 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>
                        )}
                        <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                            {membersLoading ? (
                                <div className="flex items-center justify-center p-12">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : sortedMembers.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">
                                    {memberQuery.trim() ? t("noMatch", { query: memberQuery }) : t("noMembers")}
                                </div>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b text-left text-sm text-muted-foreground">
                                            <th scope="col" aria-sort={ariaSortFor('username')} className="p-4 font-medium">
                                                <SortHeader label={t("colUsername")} active={sortKey === 'username'} dir={sortDir} onClick={() => toggleSort('username')} />
                                            </th>
                                            <th scope="col" aria-sort={ariaSortFor('role')} className="p-4 font-medium">
                                                <SortHeader label={t("colRole")} active={sortKey === 'role'} dir={sortDir} onClick={() => toggleSort('role')} />
                                            </th>
                                            <th scope="col" aria-sort={ariaSortFor('joinedAt')} className="p-4 font-medium hidden md:table-cell">
                                                <SortHeader label={t("colJoined")} active={sortKey === 'joinedAt'} dir={sortDir} onClick={() => toggleSort('joinedAt')} />
                                            </th>
                                            {isAdmin && <th scope="col" className="p-4 font-medium text-right">{t("colActions")}</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pagedMembers.map((member) => {
                                            const isPromoting = actionLoading === member.id + '-promote';
                                            const isRemoving = actionLoading === member.id + '-remove';
                                            const isSelf = member.id === user?.uid;

                                            return (
                                                <tr key={member.id} className="border-b last:border-0">
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                                                                {member.username.substring(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <span className="font-medium">{member.username}</span>
                                                                {isSelf && <span className="text-xs text-muted-foreground ml-1">{t("you")}</span>}
                                                                {member.fingerprint && (
                                                                    <div
                                                                        className="text-[10px] font-mono text-muted-foreground mt-0.5"
                                                                        title={t("fingerprintTitle")}
                                                                    >
                                                                        🔑 {member.fingerprint}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                                            member.role === 'admin'
                                                                ? 'bg-primary/10 text-primary'
                                                                : 'bg-muted text-muted-foreground'
                                                        }`}>
                                                            {roleLabel(member.role)}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-sm text-muted-foreground hidden md:table-cell">
                                                        {new Date(member.joinedAt).toLocaleDateString(locale)}
                                                    </td>
                                                    {isAdmin && (
                                                        <td className="p-4 text-right">
                                                            {!isSelf && (
                                                                <div className="flex items-center justify-end gap-1">
                                                                    {member.role !== 'admin' && (
                                                                        <Button
                                                                            size="sm"
                                                                            variant="ghost"
                                                                            onClick={() => handlePromote(member.id, member.username)}
                                                                            disabled={isPromoting}
                                                                            title={t("promoteTitle", { name: member.username })}
                                                                            aria-label={t("promoteTitle", { name: member.username })}
                                                                        >
                                                                            {isPromoting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldPlus className="h-4 w-4" />}
                                                                        </Button>
                                                                    )}
                                                                    <Button
                                                                        size="sm"
                                                                        variant="ghost"
                                                                        className="text-destructive hover:text-destructive"
                                                                        onClick={() => handleRemove(member.id, member.username)}
                                                                        disabled={isRemoving}
                                                                        title={t("removeTitle", { name: member.username })}
                                                                        aria-label={t("removeTitle", { name: member.username })}
                                                                    >
                                                                        {isRemoving ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserMinus className="h-4 w-4" />}
                                                                    </Button>
                                                                </div>
                                                            )}
                                                        </td>
                                                    )}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                            {!membersLoading && sortedMembers.length > PAGE_SIZE && (
                                <div className="flex items-center justify-between gap-3 p-4 border-t text-sm">
                                    <span className="text-muted-foreground">
                                        {t("showing", { from: safePage * PAGE_SIZE + 1, to: Math.min((safePage + 1) * PAGE_SIZE, sortedMembers.length), total: sortedMembers.length })}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={safePage === 0}
                                            onClick={() => setPage(p => Math.max(0, p - 1))}
                                            aria-label={t("previousPage")}
                                        >
                                            {t("previous")}
                                        </Button>
                                        <span className="text-muted-foreground tabular-nums">
                                            {t("pageOf", { page: safePage + 1, total: pageCount })}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={safePage >= pageCount - 1}
                                            onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
                                            aria-label={t("nextPage")}
                                        >
                                            {t("next")}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    {isAdmin && (
                        <TabsContent value="requests">
                            <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
                                <h3 className="font-semibold mb-4">{t("pendingTitle")}</h3>
                                {requests.length === 0 ? (
                                    <p className="text-muted-foreground text-sm">{t("noPending")}</p>
                                ) : (
                                    <div className="space-y-3">
                                        {requests.map(req => {
                                            const isResponding = respondingTo === req.id;
                                            return (
                                                <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                                                            {(req.user?.username || "??").substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{req.user?.username || t("unknownUser")}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {t("requested", { date: new Date(req.created_at).toLocaleDateString(locale) })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleRespond(req.id, false)}
                                                            disabled={isResponding}
                                                        >
                                                            {isResponding ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
                                                            {t("deny")}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleRespond(req.id, true)}
                                                            disabled={isResponding}
                                                        >
                                                            {isResponding ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
                                                            {t("approve")}
                                                        </Button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    )}
                </Tabs>
            </div>
        </ProtectedRoute>
    );
}

function SortHeader({
    label, active, dir, onClick,
}: {
    label: string;
    active: boolean;
    dir: 'asc' | 'desc';
    onClick: () => void;
}) {
    const Icon = !active ? ChevronsUpDown : dir === 'asc' ? ArrowUp : ArrowDown;
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 -ml-1 px-1 py-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
            {label}
            <Icon className="h-3 w-3" aria-hidden="true" />
        </button>
    );
}

function InvitationsPanel({ unionId }: { unionId: string }) {
    const t = useTranslations("membersPage.invite");
    const errText = useErrorText();
    // The URL only exists in this component's memory after generation — the
    // private key fragment isn't stored server-side and can't be re-derived,
    // so once the user navigates away the link is gone (single-use anyway).
    const [link, setLink] = useState<string | null>(null);
    const [generating, setGenerating] = useState(false);

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const url = await createSecureInvite(unionId);
            setLink(url);
        } catch (e) {
            toast.error(t("failed", { message: e instanceof Error ? errText(e) : t("unknownError") }));
        } finally {
            setGenerating(false);
        }
    };

    const copy = () => {
        if (!link) return;
        navigator.clipboard.writeText(link)
            .then(() => toast.success(t("linkCopied")))
            .catch(() => toast.error(t("copyLinkFailed")));
    };

    if (link) {
        return (
            <div className="space-y-2">
                <label className="block text-sm font-medium">{t("linkLabel")}</label>
                <div className="flex gap-2">
                    <input
                        readOnly
                        value={link}
                        onFocus={(e) => e.currentTarget.select()}
                        className="flex-1 min-w-0 bg-background border rounded px-2 py-1.5 text-xs truncate font-mono"
                        aria-label={t("linkLabel")}
                    />
                    <Button size="sm" onClick={copy}>
                        <Copy className="h-3.5 w-3.5 mr-1" /> {t("copy")}
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                    {t("linkHint")}
                </p>
                <button
                    type="button"
                    onClick={() => { setLink(null); handleGenerate(); }}
                    className="text-xs text-primary hover:underline"
                >
                    {t("another")}
                </button>
            </div>
        );
    }

    return (
        <Button onClick={handleGenerate} disabled={generating} className="w-full">
            {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
            {t("generate")}
        </Button>
    );
}

function RefreshInviteKeyButton({ unionId }: { unionId: string }) {
    const t = useTranslations("membersPage.invite");
    const errText = useErrorText();
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const handleRefresh = async () => {
        setLoading(true);
        try {
            await refreshInviteKey(unionId);
            toast.success(t("refreshed"));
            setDone(true);
        } catch (e) {
            toast.error(t("refreshFailed", { message: errText(e) }));
        } finally {
            setLoading(false);
        }
    };

    if (done) {
        return (
            <div className="text-xs text-center text-emerald-600 font-medium py-1">
                {t("upToDate")}
            </div>
        );
    }

    return (
        <button
            onClick={handleRefresh}
            disabled={loading}
            className="w-full text-xs text-muted-foreground hover:text-foreground py-1.5 rounded border border-dashed hover:border-solid transition-all flex items-center justify-center gap-1 disabled:opacity-50"
        >
            {loading ? t("updating") : t("refresh")}
        </button>
    );
}
