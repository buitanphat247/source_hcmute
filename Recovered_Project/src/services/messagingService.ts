/**
 * Offline/mock messaging service replacing @notifee/react-native & @react-native-firebase/messaging.
 * No google-services.json or live FCM credentials are included.
 */
type MessageHandler = (message: { title?: string; body?: string }) => void;

const foregroundListeners = new Set<MessageHandler>();

export function registerNotifeeBackgroundHandler(): void {
  // Background event registration hook (no-op in offline mock mode)
}

export function registerBackgroundMessageHandler(): void {
  // Background FCM registration hook (no-op in offline mock mode)
}

export function subscribeForegroundMessage(handler: MessageHandler): () => void {
  foregroundListeners.add(handler);
  return () => {
    foregroundListeners.delete(handler);
  };
}
