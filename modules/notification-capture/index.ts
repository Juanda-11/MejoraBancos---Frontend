import { requireOptionalNativeModule } from 'expo';

type NotificationCapture = {
  hasPermission(): boolean;
  isConfigured(): boolean;
  openSettings(): void;
  configure(url: string, token: string, packages: string[]): void;
  flush(): void;
  clear(): void;
};

/** null en iPhone, web y Expo Go: solo existe en la compilación de Android. */
export default requireOptionalNativeModule<NotificationCapture>('NotificationCapture');
