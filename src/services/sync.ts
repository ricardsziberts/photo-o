import { getAllSubmissions, saveSubmission } from './db';
import { Submission, SyncStatus } from '../types';

export interface SyncState {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
}

type SyncListener = (state: SyncState) => void;

class SyncManager {
  private listeners: Set<SyncListener> = new Set();
  private state: SyncState = {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    pendingCount: 0,
    isSyncing: false,
    lastSyncedAt: null,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }
    this.refreshPendingCount();
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn({ ...this.state }));
  }

  private async handleNetworkChange(isOnline: boolean) {
    this.state.isOnline = isOnline;
    this.notify();

    if (isOnline) {
      console.log('Network restored. Attempting auto-sync of queued checkpoint photos...');
      await this.syncPendingSubmissions();
    }
  }

  public async refreshPendingCount() {
    try {
      const submissions = await getAllSubmissions();
      const pending = submissions.filter(
        (s) => s.sync_status === 'LOCAL_ONLY' || s.sync_status === 'UPLOADING'
      );
      this.state.pendingCount = pending.length;
      this.notify();
    } catch (e) {
      console.error('Failed to refresh sync pending count:', e);
    }
  }

  public async syncPendingSubmissions(): Promise<number> {
    if (!this.state.isOnline || this.state.isSyncing) {
      return 0;
    }

    this.state.isSyncing = true;
    this.notify();

    let syncedCount = 0;

    try {
      const submissions = await getAllSubmissions();
      const pending = submissions.filter(
        (s) => s.sync_status === 'LOCAL_ONLY' || s.sync_status === 'UPLOADING'
      );

      for (const submission of pending) {
        // Mark as uploading
        const uploadingSub: Submission = {
          ...submission,
          sync_status: 'UPLOADING',
        };
        await saveSubmission(uploadingSub);
        this.notify();

        // Simulate cloud upload & server timestamp generation (300ms delay per photo)
        await new Promise((res) => setTimeout(res, 350));

        const serverTimestamp = new Date().toISOString();

        // Update to submitted / synchronized with server timestamp locked
        const syncedSub: Submission = {
          ...uploadingSub,
          sync_status: 'SUBMITTED',
          server_upload_timestamp: serverTimestamp,
        };

        await saveSubmission(syncedSub);
        syncedCount++;
      }

      this.state.lastSyncedAt = new Date().toLocaleTimeString();
    } catch (error) {
      console.error('Error during photo synchronization:', error);
    } finally {
      this.state.isSyncing = false;
      await this.refreshPendingCount();
    }

    return syncedCount;
  }
}

export const syncManager = new SyncManager();
