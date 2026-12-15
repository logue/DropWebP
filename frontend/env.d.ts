/// <reference types="vite/client" />
/// <reference types="@tauri-apps/api" />

/**
 * Application display name (from VITE_APP_NAME).
 */
declare const __APP_NAME__: string;

/**
 * Application version (from VERSION).
 */
declare const __APP_VERSION__: string;

/**
 * Application version (from VERSION).
 */
declare const __BUILD_DATE__: string;

declare module '@/locales/*.yaml' {
  import type { LocaleMessageObject } from 'vue-i18n';

  const data: LocaleMessageObject;
  export default data;
}

/**
 * Vite environment variables available via import.meta.env.
 */
interface ImportMetaEnv {
  /**
   * Application display name from the root .env file.
   */
  readonly VITE_APP_NAME?: string;

  /**
   * Optional app title for legacy usage.
   */
  readonly VITE_APP_TITLE?: string;

  /**
   * Project repository URL used in the UI.
   */
  readonly VITE_PROJECT_URL?: string;

  /**
   * Vite runtime flags.
   */
  readonly DEV: boolean;
  readonly MODE: string;
  readonly BASE_URL: string;
  readonly PROD: boolean;
  readonly SSR: boolean;
}

/**
 * ImportMeta typing for Vite.
 */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}
