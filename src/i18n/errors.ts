/**
 * Localizing error messages that come back from server actions.
 *
 * Server actions return plain English messages ({ error: "Not authenticated" }).
 * Rather than rewriting every action, those messages double as stable keys:
 * the message is slugged ("Not authorized — admin only" → "not_authorized_admin_only")
 * and looked up in the `errors` namespace of the message files. Anything without
 * a translation falls through unchanged, so an unlisted message still shows as
 * English instead of breaking. `src/__tests__/i18n.test.ts` fails if a message
 * in the server code has no entry, which keeps the two in sync.
 */

export function errorKey(message: string): string {
    return message
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80);
}

type Lookup = (key: string) => string | undefined;

/**
 * Translate a raw error message using `lookup` (key → translation or undefined).
 * Handles "Head: detail" messages and comma-joined validation messages.
 */
export function localizeErrorMessage(message: string, lookup: Lookup): string {
    const direct = lookup(errorKey(message));
    if (direct !== undefined) return direct;

    const sep = message.indexOf(': ');
    if (sep > 0) {
        const head = lookup(errorKey(message.slice(0, sep)));
        if (head !== undefined) {
            return `${head}: ${localizeErrorMessage(message.slice(sep + 2), lookup)}`;
        }
    }

    if (message.includes(', ')) {
        const parts = message.split(', ');
        const translated = parts.map((p) => lookup(errorKey(p)));
        if (translated.every((p) => p !== undefined)) return translated.join(', ');
    }

    return message;
}

/** Pull a displayable message out of whatever was thrown or returned. */
export function errorMessageOf(error: unknown): string | undefined {
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;
    return undefined;
}
