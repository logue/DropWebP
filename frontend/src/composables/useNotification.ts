import type { ComposerTranslation } from 'vue-i18n';

import {
  isPermissionGranted,
  requestPermission,
  sendNotification
} from '@tauri-apps/plugin-notification';

/**
 * Provides desktop notification helpers backed by Tauri notification plugin.
 *
 * Messages are resolved from the global `notification.*` keys in `@/locales/*.yaml`.
 *
 * @param t vue-i18n translation function.
 * @returns Notification helper functions.
 */
export const useNotification = (t: ComposerTranslation) => {
  /**
   * Requests notification permission when needed and sends a notification.
   *
   * @param title Notification title.
   * @param body Optional notification body.
   * @param icon Optional notification icon path.
   * @returns A promise resolved after notification handling completes.
   */
  const notify = async (title: string, body?: string, icon?: string) => {
    try {
      // Check current notification permission.
      let permissionGranted = await isPermissionGranted();

      // Request permission when it has not been granted yet.
      if (!permissionGranted) {
        const permission = await requestPermission();
        permissionGranted = permission === 'granted';
      }

      if (permissionGranted) {
        // Send the desktop notification.
        sendNotification({ title, body, icon });
      }
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  /**
   * Notifies that a single image conversion has completed.
   *
   * @param fileName Converted file name.
   * @param format Output format name.
   * @returns A promise resolved after notification handling completes.
   */
  const notifyConversionComplete = async (fileName: string, format: string) => {
    await notify(
      t('notification.complete.title'),
      t('notification.complete.message', { file: fileName, format: format.toUpperCase() })
    );
  };

  /**
   * Notifies that a batch conversion has completed.
   *
   * @param count Number of converted images.
   * @param format Output format name.
   * @returns A promise resolved after notification handling completes.
   */
  const notifyBatchComplete = async (count: number, format: string) => {
    await notify(
      t('notification.batch_complete.title'),
      t('notification.batch_complete.message', { count, format: format.toUpperCase() })
    );
  };

  /**
   * Sends a localized error notification.
   *
   * @param message Error message body.
   * @returns A promise resolved after notification handling completes.
   */
  const notifyError = async (message: string) => {
    await notify(t('notification.error.title'), message);
  };

  return {
    notify,
    notifyConversionComplete,
    notifyBatchComplete,
    notifyError
  };
};
