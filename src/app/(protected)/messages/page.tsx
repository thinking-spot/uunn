"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Send, ShieldCheck, Lock, Loader2, MessageSquare, ArrowRightLeft, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getUserUnions } from "@/lib/client-actions/unions";
import { useChannelMessages } from "@/hooks/useChannelMessages";
import { getMyAlliancesAction } from "@/lib/alliance-actions";
import { getUnreadCountsAction, markChannelReadAction } from "@/lib/message-actions";
import { unwrapKey, encryptContent, decryptContent } from "@/lib/crypto";
import { aadFor } from "@/lib/aad";
import { getMyPrivateKey } from "@/lib/client-crypto";
import ProtectedRoute from "@/components/ProtectedRoute";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { DecryptedMessage, Channel } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";

export default function MessagesPage() {
    const t = useTranslations("messagesPage");
    const locale = useLocale();
    const { user } = useAuth();
    const [channels, setChannels] = useState<Channel[]>([]);
    const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
    const [textInput, setTextInput] = useState("");
    const [key, setKey] = useState<CryptoKey | null>(null);
    const [mobileChannelOpen, setMobileChannelOpen] = useState(false);
    const [unreadByChannel, setUnreadByChannel] = useState<Record<string, number>>({});
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const channelKey = (type: 'union' | 'alliance', id: string) => `${type}:${id}`;
    const subtitleOf = (ch: Channel) => (ch.type === "alliance" ? t("allianceSubtitle") : t("general"));

    const activeHook = useChannelMessages(activeChannel?.type ?? null, activeChannel?.id ?? null);

    const { messages: rawMessages, loading, sendMessage: sendMessageFn, hasMore, loadingMore, loadMore } = activeHook;

    // Derived State: Decrypted Messages
    const [messages, setMessages] = useState<DecryptedMessage[]>([]);

    // 1. Load channels (unions + alliances)
    useEffect(() => {
        if (!user) return;

        const loadChannels = async () => {
            const [unions, alliances] = await Promise.all([
                getUserUnions(user.uid),
                getMyAlliancesAction()
            ]);

            const unionChannels: Channel[] = unions.map(u => ({
                type: "union" as const,
                id: u.id,
                name: u.name,
                encryptedKey: u.encryptionKey,
                subtitle: "#general"
            }));

            const allianceChannels: Channel[] = (Array.isArray(alliances) ? alliances : []).map((a) => ({
                type: "alliance" as const,
                id: a.allianceId,
                name: a.name,
                encryptedKey: a.encryptedSharedKey,
                subtitle: "Alliance"
            }));

            const all = [...unionChannels, ...allianceChannels];
            setChannels(all);
            if (all.length > 0 && !activeChannel) {
                setActiveChannel(all[0]);
            }
        };

        loadChannels();
    }, [user]);

    // Load + poll unread counts so the sidebar badges drain when the user
    // opens a channel and refill when peers send while they're elsewhere.
    useEffect(() => {
        if (!user) return;
        let cancelled = false;
        const load = async () => {
            const counts = await getUnreadCountsAction();
            if (cancelled) return;
            const flat: Record<string, number> = {};
            for (const [id, n] of Object.entries(counts.unions)) flat[channelKey('union', id)] = n;
            for (const [id, n] of Object.entries(counts.alliances)) flat[channelKey('alliance', id)] = n;
            setUnreadByChannel(flat);
        };
        load();
        const timer = setInterval(load, 30_000);
        return () => { cancelled = true; clearInterval(timer); };
    }, [user]);

    // Mark the active channel read on open / when new messages arrive while
    // the user is looking at it. Zero out the local badge immediately so
    // there's no perceptible lag waiting on the server round-trip.
    useEffect(() => {
        if (!activeChannel) return;
        const k = channelKey(activeChannel.type, activeChannel.id);
        // Zero the badge immediately so it doesn't lag the server round-trip.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUnreadByChannel(prev => (prev[k] ? { ...prev, [k]: 0 } : prev));
        markChannelReadAction(activeChannel.type, activeChannel.id).catch(() => { /* silent */ });
    }, [activeChannel, rawMessages.length]);

    // 2. Import Key when active channel changes
    useEffect(() => {
        if (!activeChannel?.encryptedKey) {
            // No key for this channel: clear any key left from the previous one.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setKey(null);
            return;
        }

        const decryptKey = async () => {
            try {
                const privKey = await getMyPrivateKey();
                const sharedKey = await unwrapKey(activeChannel.encryptedKey, privKey);
                setKey(sharedKey);
            } catch {
                // KeyNotLoadedError or unwrap failure — leave key null. The
                // unlock gate handles the not-loaded case at the layout level.
                setKey(null);
            }
        };
        decryptKey();
    }, [activeChannel]);

    // 3. Decrypt Messages when they change OR key changes
    useEffect(() => {
        if (!key || rawMessages.length === 0) {
            if (rawMessages.length > 0 && !key) {
                // Key not ready yet: show placeholders until decryption can run.
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setMessages(rawMessages.map(m => ({ id: m.id, senderId: m.senderId, senderName: m.senderName, createdAt: m.createdAt, isOptimistic: m.isOptimistic, text: t("encrypted") })));
            } else {
                setMessages([]);
            }
            return;
        }

        const decryptAll = async () => {
            const decrypted = await Promise.all(rawMessages.map(async (m) => {
                const aad = activeChannel?.type === 'alliance'
                    ? aadFor.allianceMessage(activeChannel.id, m.id)
                    : activeChannel
                        ? aadFor.message(activeChannel.id, m.id)
                        : undefined;
                try {
                    const text = await decryptContent(m.ciphertext, m.iv, key, aad);
                    return { id: m.id, senderId: m.senderId, senderName: m.senderName, createdAt: m.createdAt, isOptimistic: m.isOptimistic, text };
                } catch {
                    // Most likely cause: the union key was rotated after this message
                    // was sent (e.g. a member was removed) and we have the new key,
                    // not the one this ciphertext was sealed with. Surface that
                    // explicitly so it doesn't read like a generic crash.
                    return { id: m.id, senderId: m.senderId, senderName: m.senderName, createdAt: m.createdAt, isOptimistic: m.isOptimistic, text: t("cantDecrypt") };
                }
            }));
            setMessages(decrypted);
        };
        decryptAll();
    }, [rawMessages, key, t]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    const handleSend = async () => {
        if (!textInput.trim() || !user || !activeChannel) return;
        if (!key) {
            toast.error(t("noKey"));
            return;
        }

        try {
            const id = crypto.randomUUID();
            const aad = activeChannel.type === 'alliance'
                ? aadFor.allianceMessage(activeChannel.id, id)
                : aadFor.message(activeChannel.id, id);
            const { cipherText, iv } = await encryptContent(textInput, key, aad);
            await sendMessageFn(id, cipherText, iv, user.uid, user.displayName || "Unknown");
            setTextInput("");
        } catch {
            toast.error(t("sendFailed"));
        }
    };

    const hasChannels = channels.length > 0;

    return (
        <ProtectedRoute>
            {!hasChannels ? (
                <div className="flex h-full items-center justify-center p-8 text-center">
                    <div className="max-w-sm">
                        <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                        <h1 className="text-2xl font-bold">{t("emptyTitle")}</h1>
                        <p className="text-muted-foreground mt-2 mb-4">
                            {t("emptyBody")}
                        </p>
                        <Link href="/dashboard">
                            <Button>{t("emptyButton")}</Button>
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="flex h-full">
                    {/* Channel List / Sidebar */}
                    <div className="w-64 border-r bg-card flex-col hidden md:flex">
                        <div className="p-4 border-b font-semibold flex items-center justify-between">
                            <span>{t("title")}</span>
                            <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1">
                            {channels.map(ch => {
                                const isActive = activeChannel?.id === ch.id && activeChannel?.type === ch.type;
                                const unread = unreadByChannel[channelKey(ch.type, ch.id)] || 0;
                                return (
                                    <button
                                        key={`${ch.type}-${ch.id}`}
                                        onClick={() => setActiveChannel(ch)}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors",
                                            isActive ? "bg-accent text-accent-foreground" : "hover:bg-muted",
                                        )}
                                        aria-label={unread > 0 ? t("unreadAria", { name: ch.name, count: unread }) : ch.name}
                                    >
                                        <div className={cn(
                                            "h-10 w-10 rounded-full flex items-center justify-center font-bold shrink-0",
                                            ch.type === "alliance"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-primary/10 text-primary"
                                        )}>
                                            {ch.type === "alliance"
                                                ? <ArrowRightLeft className="h-5 w-5" />
                                                : ch.name.substring(0, 2).toUpperCase()
                                            }
                                        </div>
                                        <div className="overflow-hidden flex-1 min-w-0">
                                            <div className={cn("truncate", unread > 0 && !isActive ? "font-semibold" : "font-medium")}>
                                                {ch.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground truncate">{subtitleOf(ch)}</div>
                                        </div>
                                        {unread > 0 && !isActive && (
                                            <span className="shrink-0 ml-2 min-w-[1.25rem] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold inline-flex items-center justify-center">
                                                {unread > 99 ? '99+' : unread}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col min-w-0">
                        {/* Header */}
                        <div className="border-b bg-card/50">
                            <div className="h-16 flex items-center justify-between px-4 md:px-6 gap-3">
                                <button
                                    className={cn(
                                        "flex items-center gap-3 md:pointer-events-none flex-1 min-w-0 -ml-2 px-2 py-1.5 rounded-lg md:rounded-none",
                                        // Make it clearly tappable on mobile: visible hover state, larger hit
                                        "hover:bg-muted md:hover:bg-transparent",
                                    )}
                                    onClick={() => setMobileChannelOpen(!mobileChannelOpen)}
                                    aria-expanded={mobileChannelOpen}
                                    aria-haspopup="listbox"
                                    aria-label={t("channelAria", { name: activeChannel?.name ?? '' })}
                                >
                                    <div className={cn(
                                        "h-10 w-10 rounded-full flex items-center justify-center font-bold shrink-0",
                                        activeChannel?.type === "alliance"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-primary/10 text-primary"
                                    )}>
                                        {activeChannel?.type === "alliance"
                                            ? <ArrowRightLeft className="h-5 w-5" />
                                            : activeChannel?.name.substring(0, 2).toUpperCase()
                                        }
                                    </div>
                                    <div className="min-w-0 text-left">
                                        <div className="font-bold flex items-center gap-1 truncate">
                                            <span className="truncate">{activeChannel?.name}</span>
                                            <ChevronDown className={cn("h-4 w-4 shrink-0 md:hidden text-muted-foreground transition-transform", mobileChannelOpen && "rotate-180")} />
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                                            <ShieldCheck className="h-3 w-3 text-emerald-600 shrink-0" />
                                            <span className="md:hidden">{t("tapToSwitch")}</span>
                                            {t("e2e")}
                                            {activeChannel?.type === "alliance" && (
                                                <span className="ml-1 text-emerald-600 font-medium">{t("allianceTag")}</span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            </div>

                            {/* Mobile Channel Dropdown */}
                            {mobileChannelOpen && (
                                <div className="md:hidden border-t bg-card p-2 space-y-1 max-h-64 overflow-y-auto">
                                    {channels.map(ch => (
                                        <button
                                            key={`mobile-${ch.type}-${ch.id}`}
                                            onClick={() => { setActiveChannel(ch); setMobileChannelOpen(false); }}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
                                                activeChannel?.id === ch.id && activeChannel?.type === ch.type
                                                    ? "bg-accent text-accent-foreground"
                                                    : "hover:bg-muted"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                                                ch.type === "alliance"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-primary/10 text-primary"
                                            )}>
                                                {ch.type === "alliance"
                                                    ? <ArrowRightLeft className="h-4 w-4" />
                                                    : ch.name.substring(0, 2).toUpperCase()
                                                }
                                            </div>
                                            <div className="overflow-hidden">
                                                <div className="font-medium truncate text-sm">{ch.name}</div>
                                                <div className="text-xs text-muted-foreground truncate">{subtitleOf(ch)}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Messages List */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {hasMore && (
                                <div className="text-center">
                                    <button
                                        onClick={loadMore}
                                        disabled={loadingMore}
                                        className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-full border hover:bg-muted disabled:opacity-50"
                                    >
                                        {loadingMore ? <Loader2 className="h-3 w-3 animate-spin inline mr-1" /> : null}
                                        {loadingMore ? t("loading") : t("loadOlder")}
                                    </button>
                                </div>
                            )}
                            {loading ? (
                                <div className="flex justify-center p-8"><Loader2 className="animate-spin text-muted-foreground" /></div>
                            ) : messages.length === 0 ? (
                                <div className="text-center text-muted-foreground py-12">
                                    <Lock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p>{t("noMessages")}</p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isMe = msg.senderId === user?.uid;
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                            <div className={`max-w-[80%] md:max-w-md ${isMe ? "" : "bg-card border"} rounded-2xl px-4 py-2 shadow-sm ${isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "rounded-tl-none"}`}>
                                                {!isMe && <div className="text-xs font-bold mb-1 opacity-70">{msg.senderName}</div>}
                                                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                                <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                                                    <div className="text-[10px]">
                                                        {msg.createdAt?.seconds ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : t("sending")}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t bg-card/50">
                            <div className="flex items-center gap-2 rounded-xl border bg-background px-4 py-2 focus-within:ring-2 ring-primary/20 transition-all shadow-sm">
                                <input
                                    className="flex-1 bg-transparent border-none focus:outline-none text-sm py-1"
                                    placeholder={t("placeholder", { name: activeChannel?.name ?? "" })}
                                    value={textInput}
                                    onChange={(e) => setTextInput(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!textInput.trim()}
                                    className="text-primary hover:text-primary/80 disabled:opacity-50 transition-colors p-1"
                                    aria-label={t("send")}
                                >
                                    <Send className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </ProtectedRoute>
    );
}
