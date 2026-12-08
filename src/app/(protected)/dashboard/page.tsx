'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUnion } from "@/context/UnionContext";
import { useAuth } from "@/context/AuthContext";
import { getDashboardStatsAction, getAdminPendingItemsAction, getUnionActivityAction, type ActivityItem } from "@/lib/union-actions";
import { formatDistanceToNow } from "date-fns";
import { decryptContent } from "@/lib/crypto";
import { aadFor } from "@/lib/aad";
import { getUnionKey } from "@/lib/client-crypto";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Vote, FileText, Users, MessageSquare, ArrowRight, Loader2, Plus, Compass, KeyRound, BookOpen, Inbox, UserPlus, ShieldCheck, History } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useDateFnsLocale } from "@/i18n/date-locale";

type DashboardStats = {
  activeVotes: number;
  recentDocs: { id: string, title: string, updated_at: string }[];
  memberCount: number;
};

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const { activeUnion } = useUnion();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadStats = async () => {
    if (!activeUnion) return;
    setLoading(true);
    const { stats } = await getDashboardStatsAction(activeUnion.id);
    if (!stats) {
      setLoading(false);
      return;
    }

    // Decrypt document titles client-side (H4). Falls back to plaintext for
    // legacy rows or when the union key is unavailable.
    let unionKey: CryptoKey | null = null;
    try { unionKey = await getUnionKey(activeUnion.encryptionKey); } catch { unionKey = null; }

    const recentDocs = await Promise.all(
      (stats.recentDocs as Array<{ id: string; title: string; title_blob?: string | null; title_iv?: string | null; union_id?: string; updated_at: string }>).map(async (d) => {
        let title = d.title;
        if (unionKey && d.title_blob && d.title_iv && d.union_id) {
          try {
            title = await decryptContent(d.title_blob, d.title_iv, unionKey, aadFor.documentTitle(d.union_id, d.id));
          } catch { /* keep placeholder */ }
        }
        return { id: d.id, title, updated_at: d.updated_at };
      })
    );

    setStats({ ...stats, recentDocs });
    setLoading(false);
  };

  useEffect(() => {
    if (activeUnion) {
      // loadStats sets a loading flag, then fetches.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadStats();
    }
  }, [activeUnion]);

  if (!activeUnion) {
    return <OnboardingEmptyState />;
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
          {t("title", { name: activeUnion.name })}
        </h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </header>

      <AdminInbox />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Active Votes Card */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("activeVotes")}</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "-" : stats?.activeVotes}</div>
            <p className="text-xs text-muted-foreground">
              {t("votesSummary", { count: stats?.activeVotes ?? 0 })}
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/votes" className="w-full">
              <Button variant="outline" size="sm" className="w-full">
                {stats?.activeVotes ? t("voteNow") : t("createVote")} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Members Card */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("members")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "-" : stats?.memberCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("registeredMembers")}
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/members" className="w-full">
              <Button variant="outline" size="sm" className="w-full">
                {t("manage")} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Documents Shortcut */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("documents")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "-" : stats?.recentDocs.length}</div>
            <p className="text-xs text-muted-foreground">{t("recentUpdates")}</p>
          </CardContent>
          <CardFooter>
            <Link href="/documents" className="w-full">
              <Button variant="outline" size="sm" className="w-full">
                {t("viewDocs")} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Chat Shortcut */}
        <Card className="hover:border-primary/50 transition-colors bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("messages")}</CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{t("secureChat")}</div>
            <p className="text-xs text-muted-foreground">
              {t("e2e")}
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/messages" className="w-full">
              <Button className="w-full">
                {t("openChat")} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>


      {/* Recent Documents + Activity + Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{t("recentDocsTitle")}</CardTitle>
            <CardDescription>{t("recentDocsDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
            ) : (
              <div className="space-y-4">
                {stats?.recentDocs.length === 0 ? (
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">{t("noDocs")}</p>
                    <Link href="/documents" className="text-primary hover:underline inline-block">
                      {t("draftFirst")}
                    </Link>
                  </div>
                ) : (
                  stats?.recentDocs.map(doc => (
                    <div key={doc.id} className="flex items-center justify-between border-b last:border-0 pb-2 last:pb-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{doc.title}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-muted-foreground">{new Date(doc.updated_at).toLocaleDateString(locale)}</span>
                        <Link href={`/documents/${doc.id}`}>
                          <Button variant="ghost" size="icon" className="h-6 w-6"><ArrowRight className="h-3 w-3" /></Button>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <ActivityCard unionId={activeUnion.id} />

        <Card>
          <CardHeader>
            <CardTitle>{t("quickActions")}</CardTitle>
            <CardDescription>{t("quickActionsDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/votes" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" /> {t("newPoll")}
              </Button>
            </Link>
            <Link href="/documents" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" /> {t("newDoc")}
              </Button>
            </Link>
            <Link href="/unions" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" /> {t("inviteMembers")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

type ActivityT = ReturnType<typeof useTranslations<"dashboard.activity">>;

function describeActivity(item: ActivityItem, t: ActivityT): string {
  const actor = item.actorUsername || t('someone');
  const target = item.targetLabel || '';
  switch (item.kind) {
    case 'member_joined': {
      // joinViaSecureInviteAction composes the targetLabel as
      // "<joiner> (invited by <inviter>)" — preserve the parenthetical
      // when actor == joiner (a self-join via secure invite). Plain
      // self-joins via invite code carry target == actor and render as
      // "X joined the union". Admin-accepted join requests have a
      // different actor (the admin) and render as "Admin added X".
      // The stored label is English, so the "invited by" part is parsed
      // out here and re-rendered in the active language.
      if (!target) return t('joined', { actor });
      if (target === actor) return t('joined', { actor });
      if (target.startsWith(`${actor} (`)) {
        const invitedBy = /^\((?:invited by )(.+)\)$/.exec(target.slice(actor.length).trim());
        if (invitedBy) return t('joinedInvitedBy', { actor, inviter: invitedBy[1] });
        return t('joinedSuffix', { actor, suffix: target.slice(actor.length).trim() });
      }
      return t('added', { actor, target });
    }
    case 'member_removed':
      return t('removed', { actor, target: target || t('aMember') });
    case 'member_promoted':
      return t('promoted', { actor, target: target || t('aMember') });
    case 'vote_opened':
      return t('voteOpened', { actor });
    case 'vote_closed':
      return t('voteClosed', { actor });
    case 'document_created':
      return t('documentCreated', { actor });
    case 'alliance_accepted':
      return target ? t('allianceAccepted', { target }) : t('allianceAcceptedNoTarget');
    case 'alliance_dissolved':
      return target ? t('allianceDissolved', { target }) : t('allianceDissolvedNoTarget');
    default:
      return t('unknown', { actor, kind: item.kind });
  }
}

function ActivityCard({ unionId }: { unionId: string }) {
  const t = useTranslations("dashboard.activity");
  const dateLocale = useDateFnsLocale();
  const [items, setItems] = useState<ActivityItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    getUnionActivityAction(unionId, 8).then((res) => {
      if (cancelled) return;
      setItems(res.items ?? []);
    }).catch(() => { /* silent */ });
    return () => { cancelled = true; };
  }, [unionId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="h-4 w-4 text-muted-foreground" />
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {items === null ? (
          <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="space-y-3 text-sm">
            {items.map((it) => (
              <li key={it.id} className="flex items-start justify-between gap-3 border-b last:border-0 pb-2 last:pb-0">
                <span className="text-foreground">{describeActivity(it, t)}</span>
                <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                  {formatDistanceToNow(new Date(it.createdAt), { addSuffix: true, locale: dateLocale })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

type AdminPending = {
  joinRequests: { id: string; unionId: string; unionName: string; username: string; createdAt: string }[];
  allianceRequests: { id: string; ourUnionId: string; ourUnionName: string; otherUnionName: string }[];
};

function AdminInbox() {
  const t = useTranslations("dashboard.inbox");
  const [pending, setPending] = useState<AdminPending | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAdminPendingItemsAction().then((res) => {
      if (cancelled) return;
      // `getAdminPendingItemsAction` never returns an error in practice, but
      // be defensive — the action's typed return is the success shape only.
      setPending({
        joinRequests: res.joinRequests ?? [],
        allianceRequests: res.allianceRequests ?? [],
      });
    }).catch(() => { /* silent — banner just won't show */ });
    return () => { cancelled = true; };
  }, []);

  if (!pending) return null;
  const total = pending.joinRequests.length + pending.allianceRequests.length;
  if (total === 0) return null;

  return (
    <Card className="mb-8 border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Inbox className="h-4 w-4 text-primary" />
          {t("title")}
          <span className="ml-1 text-xs font-normal text-muted-foreground">({total})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {pending.joinRequests.map((req) => (
          <div key={req.id} className="flex items-center justify-between gap-3 rounded-md border bg-card p-3 text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <UserPlus className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t.rich("wantsToJoin", { username: req.username, unionName: req.unionName, strong: (c) => <strong>{c}</strong> })}
              </span>
            </div>
            <Link href="/members">
              <Button variant="outline" size="sm">{t("review")}</Button>
            </Link>
          </div>
        ))}
        {pending.allianceRequests.map((req) => (
          <div key={req.id} className="flex items-center justify-between gap-3 rounded-md border bg-card p-3 text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t.rich("proposedAlliance", { otherUnion: req.otherUnionName, ourUnion: req.ourUnionName, strong: (c) => <strong>{c}</strong> })}
              </span>
            </div>
            <Link href="/unions?tab=allied">
              <Button variant="outline" size="sm">{t("review")}</Button>
            </Link>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function OnboardingEmptyState() {
  const t = useTranslations("dashboard.onboarding");
  const { user } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    // Push to the public /join/[code] flow; if the user happens to be logged
    // in (they are, on this page), it'll resolve the union and let them join.
    router.push(`/join/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-in fade-in duration-500">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {user?.displayName ? t("welcomeNamed", { name: user.displayName }) : t("welcome")}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("notInUnion")}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:border-primary/50 transition-colors flex flex-col">
          <CardHeader>
            <Plus className="h-6 w-6 text-primary mb-2" />
            <CardTitle className="text-lg">{t("startTitle")}</CardTitle>
            <CardDescription>
              {t("startBody")}
            </CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <Link href="/unions?tab=create" className="w-full">
              <Button className="w-full">{t("createButton")} <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="hover:border-primary/50 transition-colors flex flex-col">
          <CardHeader>
            <KeyRound className="h-6 w-6 text-primary mb-2" />
            <CardTitle className="text-lg">{t("inviteTitle")}</CardTitle>
            <CardDescription>
              {t("inviteBody")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoinByCode} className="space-y-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t("invitePlaceholder")}
                aria-label={t("invitePlaceholder")}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button type="submit" variant="outline" className="w-full" disabled={!code.trim()}>
                {t("continue")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors flex flex-col">
          <CardHeader>
            <Compass className="h-6 w-6 text-primary mb-2" />
            <CardTitle className="text-lg">{t("findTitle")}</CardTitle>
            <CardDescription>
              {t("findBody")}
            </CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <Link href="/unions?tab=discover" className="w-full">
              <Button variant="outline" className="w-full">
                {t("browse")} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <div className="mt-8 rounded-lg border bg-muted/30 p-4 flex items-start gap-3 text-sm">
        <BookOpen className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="text-muted-foreground">
          <p>
            {t.rich("learn", {
              how: (c) => <Link href="/how-it-works" className="text-foreground underline hover:no-underline">{c}</Link>,
              edu: (c) => <Link href="/education" className="text-foreground underline hover:no-underline">{c}</Link>,
              sec: (c) => <Link href="/security" className="text-foreground underline hover:no-underline">{c}</Link>,
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
