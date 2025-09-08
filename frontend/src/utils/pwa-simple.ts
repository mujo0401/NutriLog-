import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';

interface PWAState {
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
}

class PWAManager {
  private static instance: PWAManager;
  private isOnline: boolean = navigator.onLine;
  private offlineQueue: any[] = [];
  private deferredPrompt: any = null;

  static getInstance(): PWAManager {
    if (!PWAManager.instance) {
      PWAManager.instance = new PWAManager();
    }
    return PWAManager.instance;
  }

  private constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    await this.registerServiceWorker();
    this.setupNetworkListeners();
    this.setupInstallPrompt();
  }

  // Register service worker
  private async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered successfully');
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  // Set up network status listeners
  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processOfflineQueue();
      toast.success('Connection restored!');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      toast.error('You are offline. Changes will be synced when connection is restored.');
    });
  }

  // Set up install prompt
  private setupInstallPrompt(): void {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      console.log('PWA was installed');
      toast.success('NutriLog has been installed!');
      this.deferredPrompt = null;
    });
  }

  // Public API
  public getNetworkStatus(): boolean {
    return this.isOnline;
  }

  public canInstall(): boolean {
    return this.deferredPrompt !== null;
  }

  public async installApp(): Promise<void> {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      
      this.deferredPrompt = null;
    }
  }

  public addToOfflineQueue(action: any): void {
    this.offlineQueue.push(action);
  }

  private async processOfflineQueue(): Promise<void> {
    while (this.offlineQueue.length > 0) {
      const action = this.offlineQueue.shift();
      try {
        // Process the action
        await action();
      } catch (error) {
        console.error('Failed to process offline action:', error);
      }
    }
  }

  public async showNotification(title: string, options: NotificationOptions = {}): Promise<void> {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        ...options
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }
}

// React hook for PWA functionality
export function usePWA(): PWAState & {
  installPWA: () => Promise<void>;
  showNotification: (title: string, options?: NotificationOptions) => Promise<void>;
} {
  const [state, setState] = useState<PWAState>({
    isOnline: navigator.onLine,
    isInstallable: false,
    isInstalled: false
  });

  const pwaManager = PWAManager.getInstance();

  useEffect(() => {
    const updateOnlineStatus = () => {
      setState(prev => ({ ...prev, isOnline: navigator.onLine }));
    };

    const updateInstallable = () => {
      setState(prev => ({ ...prev, isInstallable: pwaManager.canInstall() }));
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    window.addEventListener('beforeinstallprompt', updateInstallable);
    window.addEventListener('appinstalled', () => {
      setState(prev => ({ ...prev, isInstalled: true, isInstallable: false }));
    });

    // Check if already installed
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setState(prev => ({ ...prev, isInstalled: true }));
    }

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      window.removeEventListener('beforeinstallprompt', updateInstallable);
    };
  }, [pwaManager]);

  return {
    ...state,
    installPWA: () => pwaManager.installApp(),
    showNotification: (title: string, options?: NotificationOptions) => 
      pwaManager.showNotification(title, options)
  };
}

// Export PWA manager instance
export const pwaManager = PWAManager.getInstance();
export default PWAManager;
