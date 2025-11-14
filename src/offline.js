export class OfflineManager {
    constructor() {
        this.isOnline = navigator.onLine;
        this.offlineQueue = [];
        this.syncInProgress = false;
    }
    
    async init() {
        // Set up online/offline event listeners
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.handleOnline();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.handleOffline();
        });
        
        // Initialize offline storage
        await this.initializeOfflineStorage();
        
        console.log('Offline Manager initialized');
    }
    
    async initializeOfflineStorage() {
        // Check if IndexedDB is available
        if (!('indexedDB' in window)) {
            console.warn('IndexedDB not supported, falling back to localStorage');
            this.useLocalStorage = true;
        }
        
        // Check available storage
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                console.log('Storage quota:', estimate.quota);
                console.log('Storage usage:', estimate.usage);
            } catch (error) {
                console.warn('Could not get storage estimate:', error);
            }
        }
    }
    
    handleOnline() {
        console.log('Connection restored - attempting to sync');
        this.syncPendingChanges();
    }
    
    handleOffline() {
        console.log('Connection lost - switching to offline mode');
        this.showOfflineNotification();
    }
    
    async syncPendingChanges() {
        if (this.syncInProgress) {
            return;
        }
        
        this.syncInProgress = true;
        
        try {
            // Get pending changes from database
            const pendingChanges = await this.getPendingChanges();
            
            if (pendingChanges.length === 0) {
                console.log('No pending changes to sync');
                return;
            }
            
            console.log(`Syncing ${pendingChanges.length} pending changes`);
            
            // Process each change
            for (const change of pendingChanges) {
                try {
                    await this.syncChange(change);
                    await this.markChangeAsSynced(change.id);
                } catch (error) {
                    console.error('Failed to sync change:', change, error);
                    await this.incrementRetryCount(change.id);
                }
            }
            
            this.showSyncSuccessNotification();
        } catch (error) {
            console.error('Sync failed:', error);
            this.showSyncErrorNotification();
        } finally {
            this.syncInProgress = false;
        }
    }
    
    async getPendingChanges() {
        // This would typically come from the database sync queue
        // For now, we'll return an empty array
        return [];
    }
    
    async syncChange(change) {
        // Simulate API call
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() > 0.1) { // 90% success rate for demo
                    resolve(change);
                } else {
                    reject(new Error('Sync failed'));
                }
            }, 1000);
        });
    }
    
    async markChangeAsSynced(changeId) {
        // Mark change as synced in database
        console.log(`Marked change ${changeId} as synced`);
    }
    
    async incrementRetryCount(changeId) {
        // Increment retry count for failed sync
        console.log(`Incremented retry count for change ${changeId}`);
    }
    
    showOfflineNotification() {
        // Show offline notification to user
        const notification = document.createElement('div');
        notification.className = 'offline-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #ff6b6b;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000;
                font-weight: 500;
            ">
                🔴 You're offline - Data will sync when connection is restored
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
    
    showSyncSuccessNotification() {
        const notification = document.createElement('div');
        notification.className = 'sync-success-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #51cf66;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000;
                font-weight: 500;
            ">
                ✅ Data synced successfully
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    showSyncErrorNotification() {
        const notification = document.createElement('div');
        notification.className = 'sync-error-notification';
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #ff6b6b;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000;
                font-weight: 500;
            ">
                ❌ Sync failed - Will retry when connection improves
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
    
    // Check if we're online
    isOnline() {
        return this.isOnline;
    }
    
    // Get connection status
    getConnectionStatus() {
        return {
            online: this.isOnline,
            lastSync: this.getLastSyncTime(),
            pendingChanges: this.getPendingChangesCount()
        };
    }
    
    getLastSyncTime() {
        // Get last sync time from localStorage or database
        return localStorage.getItem('lastSyncTime') || 'Never';
    }
    
    async getPendingChangesCount() {
        // Get count of pending changes
        return 0; // Placeholder
    }
    
    // Force sync
    async forceSync() {
        if (!this.isOnline) {
            throw new Error('Cannot sync while offline');
        }
        
        await this.syncPendingChanges();
    }
    
    // Clear offline data
    async clearOfflineData() {
        try {
            // Clear IndexedDB
            if ('indexedDB' in window) {
                const deleteReq = indexedDB.deleteDatabase('RuralHealthRecords');
                await new Promise((resolve, reject) => {
                    deleteReq.onsuccess = () => resolve();
                    deleteReq.onerror = () => reject(deleteReq.error);
                });
            }
            
            // Clear localStorage
            localStorage.clear();
            
            console.log('Offline data cleared');
        } catch (error) {
            console.error('Failed to clear offline data:', error);
            throw error;
        }
    }
    
    // Get storage usage
    async getStorageUsage() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    quota: estimate.quota,
                    usage: estimate.usage,
                    percentage: (estimate.usage / estimate.quota) * 100
                };
            } catch (error) {
                console.warn('Could not get storage estimate:', error);
                return null;
            }
        }
        return null;
    }
    
    // Check if storage is running low
    async isStorageLow() {
        const usage = await this.getStorageUsage();
        if (usage) {
            return usage.percentage > 80; // Consider low if over 80% used
        }
        return false;
    }
}
