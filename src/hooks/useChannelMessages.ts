import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { sendMessageAction, getMessagesAction } from '@/lib/message-actions';
import { sendAllianceMessageAction, getAllianceMessagesAction } from '@/lib/alliance-actions';
import { resolveUsername, cacheUsername } from '@/lib/username-cache';
import type { MessageData } from '@/lib/types';

export type { MessageData };

export type ChannelType = 'union' | 'alliance';

// Union and alliance messaging are parallel stacks that differ only in
// which table/action pair they hit — same validation shape, same
// {id, ciphertext, iv, senderId, senderName, createdAt} message shape,
// same {error?}/{success} action results. Parametrize on that difference
// instead of maintaining two ~150-line hooks.
const CHANNEL = {
    union: {
        table: 'Messages',
        idColumn: 'union_id',
        getMessages: getMessagesAction,
        sendMessage: sendMessageAction,
    },
    alliance: {
        table: 'AllianceMessages',
        idColumn: 'alliance_id',
        getMessages: getAllianceMessagesAction,
        sendMessage: sendAllianceMessageAction,
    },
} as const;

/** A message as the server actions return it. */
type ServerMessage = { id: string; ciphertext: string; iv: string; senderId: string; senderName: string; createdAt: string };

function formatMessage(m: ServerMessage): MessageData {
    return {
        id: m.id,
        ciphertext: m.ciphertext,
        iv: m.iv,
        senderId: m.senderId,
        senderName: m.senderName,
        createdAt: { seconds: new Date(m.createdAt).getTime() / 1000 },
    };
}

export function useChannelMessages(channelType: ChannelType | null, channelId: string | null) {
    const [messages, setMessages] = useState<MessageData[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const messagesRef = useRef<MessageData[]>([]);

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    // Fetch & Subscribe
    useEffect(() => {
        if (!channelType || !channelId) {
            setMessages([]);
            return;
        }
        const config = CHANNEL[channelType];

        setLoading(true);

        config.getMessages(channelId).then(result => {
            const formatted = result.messages.map((m) => {
                cacheUsername(m.senderId, m.senderName);
                return formatMessage(m);
            });
            setMessages(formatted);
            setHasMore(result.hasMore);
            setLoading(false);
        }).catch(err => {
            console.error(`Failed to load ${channelType} messages:`, err);
            setLoading(false);
        });

        // Realtime Subscription
        const channel = supabase
            .channel(`${channelType}_messages:${channelId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: config.table, filter: `${config.idColumn}=eq.${channelId}` },
                async (payload) => {
                    const newMsg = payload.new as { id: string; sender_id: string; content_blob: string; iv: string; created_at: string };

                    if (messagesRef.current.some(m => m.id === newMsg.id)) {
                        return;
                    }

                    const senderName = await resolveUsername(newMsg.sender_id);

                    const formattedMsg: MessageData = {
                        id: newMsg.id,
                        ciphertext: newMsg.content_blob,
                        iv: newMsg.iv,
                        senderId: newMsg.sender_id,
                        senderName,
                        createdAt: { seconds: new Date(newMsg.created_at).getTime() / 1000 },
                    };

                    setMessages(prev => {
                        if (prev.some(m => m.id === formattedMsg.id)) return prev;
                        return [...prev, formattedMsg];
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [channelType, channelId]);

    // Load More (older messages)
    const loadMore = useCallback(async () => {
        if (!channelType || !channelId || !hasMore || loadingMore) return;
        setLoadingMore(true);

        const oldest = messagesRef.current[0];
        if (!oldest) { setLoadingMore(false); return; }

        const oldestTimestamp = new Date(oldest.createdAt.seconds * 1000).toISOString();

        try {
            const config = CHANNEL[channelType];
            const result = await config.getMessages(channelId, 50, oldestTimestamp);
            const formatted = result.messages.map((m) => {
                cacheUsername(m.senderId, m.senderName);
                return formatMessage(m);
            });
            setMessages(prev => [...formatted, ...prev]);
            setHasMore(result.hasMore);
        } catch (err) {
            console.error(`Failed to load more ${channelType} messages:`, err);
        } finally {
            setLoadingMore(false);
        }
    }, [channelType, channelId, hasMore, loadingMore]);

    // Send Message (Optimistic). Caller must pass a pre-generated message id
    // so they can bind it into AAD when encrypting (see aad.ts / H3).
    const sendMessage = useCallback(async (
        id: string,
        ciphertext: string,
        iv: string,
        senderId: string,
        senderName: string,
    ) => {
        if (!channelType || !channelId) return;

        const optimisticMsg: MessageData = {
            id,
            ciphertext,
            iv,
            senderId,
            senderName,
            createdAt: { seconds: Date.now() / 1000 },
            isOptimistic: true,
        };

        setMessages(prev => [...prev, optimisticMsg]);

        try {
            const config = CHANNEL[channelType];
            const result = await config.sendMessage(channelId, ciphertext, iv, id);
            if (result.error) throw new Error(result.error);
        } catch (err) {
            setMessages(prev => prev.filter(m => m.id !== id));
            throw err;
        }
    }, [channelType, channelId]);

    return { messages, loading, sendMessage, hasMore, loadingMore, loadMore };
}
