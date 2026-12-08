'use client';

import { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { errorMessageOf, localizeErrorMessage } from './errors';

/**
 * Returns a function that turns a server/client error (string, Error, or
 * `{ error }` value) into text in the visitor's language.
 *
 *   const errText = useErrorText();
 *   toast.error(errText(result.error));
 *   toast.error(errText(e, t('somethingWentWrong')));   // fallback when no message
 */
export function useErrorText() {
    const t = useTranslations('errors');
    return useCallback(
        (error: unknown, fallback = '') => {
            const message = errorMessageOf(error);
            if (!message) return fallback;
            return localizeErrorMessage(message, (key) =>
                t.has(key as never) ? t(key as never) : undefined,
            );
        },
        [t],
    );
}
