import type { Locale } from './config';
import type en from '../messages/en.json';

// Makes `t('some.key')` type-checked against the English message file.
declare module 'next-intl' {
    interface AppConfig {
        Locale: Locale;
        Messages: typeof en;
    }
}
