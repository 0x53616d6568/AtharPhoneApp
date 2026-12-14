/**
 * One confirmation helper for the private area. React Native's Alert is a
 * no-op on web, so the browser's own confirm is used there.
 */

import { Alert, Platform } from 'react-native';

export function confirmAction(
  message: string,
  confirmLabel: string,
  options?: { title?: string; cancelLabel?: string },
): Promise<boolean> {
  const title = options?.title ?? '';
  const cancelLabel = options?.cancelLabel ?? 'إلغاء';

  if (Platform.OS === 'web') {
    const dialog = (globalThis as { confirm?: (text: string) => boolean }).confirm;
    if (typeof dialog === 'function') {
      return Promise.resolve(dialog(message));
    }
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
