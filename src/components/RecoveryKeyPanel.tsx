'use client';

import { useState } from 'react';
import { Copy, Check, Download, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

/**
 * Displays a freshly-generated 24-word BIP-39 recovery key. Forces the user
 * to acknowledge they've saved it before the parent can submit the form.
 *
 * The panel is intentionally noisy: the mnemonic is the only thing that
 * stands between a forgotten password and a totally locked-out account.
 */
export function RecoveryKeyPanel({
    mnemonic,
    confirmed,
    onConfirmedChange,
    username,
}: {
    mnemonic: string;
    confirmed: boolean;
    onConfirmedChange: (v: boolean) => void;
    username: string;
}) {
    const t = useTranslations('recovery');
    const words = mnemonic.split(' ');
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(mnemonic);
            setCopied(true);
            toast.success(t('toastCopied'));
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error(t('toastCopyFailed'));
        }
    };

    const handleDownload = () => {
        const content = [
            t('file.title'),
            '',
            t('file.username', { username: username || t('file.usernameFallback') }),
            t('file.generated', { date: new Date().toISOString() }),
            '',
            t('file.warningLine1'),
            t('file.warningLine2'),
            '',
            ...words.map((w, i) => `${(i + 1).toString().padStart(2, ' ')}. ${w}`),
        ].join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `uunn-recovery-key-${(username || 'account').replace(/[^a-zA-Z0-9_-]/g, '')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success(t('toastDownloaded'));
    };

    return (
        <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-md border border-yellow-500/40 bg-yellow-500/10 p-3 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-700 dark:text-yellow-500" aria-hidden="true" />
                <div className="space-y-1">
                    <p className="font-medium">{t('saveNowTitle')}</p>
                    <p className="text-muted-foreground">
                        {t('saveNowBody')}
                    </p>
                </div>
            </div>

            <div className="rounded-md border bg-muted/30 p-3 text-xs space-y-1.5">
                <p className="font-medium text-foreground">{t('goodPlacesTitle')}</p>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li>{t('goodPlace1')}</li>
                    <li>{t('goodPlace2')}</li>
                    <li>{t('goodPlace3')}</li>
                </ul>
                <p className="font-medium text-foreground pt-1">{t('avoidTitle')}</p>
                <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li>{t('avoid1')}</li>
                    <li>{t('avoid2')}</li>
                    <li>{t('avoid3')}</li>
                </ul>
            </div>

            <ol className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-md border bg-muted/40 p-3 text-sm" aria-label={t('wordsLabel')}>
                {words.map((w, i) => (
                    <li key={i} className="flex items-baseline gap-2">
                        <span className="text-xs font-mono text-muted-foreground w-6 text-right tabular-nums">{i + 1}.</span>
                        <span className="font-mono font-medium">{w}</span>
                    </li>
                ))}
            </ol>
            <p className="text-xs text-muted-foreground">{t('wordsNote')}</p>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent"
                >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? t('copied') : t('copy')}
                </button>
                <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent"
                >
                    <Download className="h-4 w-4" />
                    {t('download')}
                </button>
            </div>

            <label className="flex items-start gap-2 text-sm cursor-pointer select-none">
                <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 cursor-pointer"
                    checked={confirmed}
                    onChange={(e) => onConfirmedChange(e.target.checked)}
                />
                <span>
                    {t('confirm')}
                </span>
            </label>
        </div>
    );
}
