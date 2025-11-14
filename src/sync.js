export class SyncManager {
    constructor(database) {
        this.db = database;
        this.syncEndpoint = 'https://api.ruralhealth.nabha.gov.in/sync'; // Placeholder URL
        this.syncInterval = 5 * 60 * 1000; // 5 minutes
        this.maxRetries = 3;
        this.syncInProgress = false;
    }
    
    async init() {
        // Set up automatic sync
        this.setupAutoSync();
        
        // Set up connection monitoring
        this.setupConnectionMonitoring();
        
        console.log('Sync Manager initialized');
    }
    
    setupAutoSync() {
        // Sync every 5 minutes when online
        setInterval(() => {
            if (navigator.onLine && !this.syncInProgress) {
                this.autoSync();
            }
        }, this.syncInterval);
    }
    
    setupConnectionMonitoring() {
        window.addEventListener('online', () => {
            console.log('Connection restored - starting sync');
            this.autoSync();
        });
        
        window.addEventListener('offline', () => {
            console.log('Connection lost - sync paused');
        });
    }
    
    async autoSync() {
        if (this.syncInProgress || !navigator.onLine) {
            return;
        }
        
        try {
            await this.syncPendingChanges();
        } catch (error) {
            console.error('Auto sync failed:', error);
        }
    }
    
    async manualSync() {
        if (!navigator.onLine) {
            throw new Error('Cannot sync while offline');
        }
        
        if (this.syncInProgress) {
            throw new Error('Sync already in progress');
        }
        
        return await this.syncPendingChanges();
    }
    
    async syncPendingChanges() {
        this.syncInProgress = true;
        
        try {
            const syncQueue = await this.db.getSyncQueue();
            
            if (syncQueue.length === 0) {
                console.log('No pending changes to sync');
                return { success: true, synced: 0 };
            }
            
            console.log(`Syncing ${syncQueue.length} pending changes`);
            
            let syncedCount = 0;
            let failedCount = 0;
            
            // Group changes by table for batch processing
            const changesByTable = this.groupChangesByTable(syncQueue);
            
            for (const [tableName, changes] of Object.entries(changesByTable)) {
                try {
                    await this.syncTableChanges(tableName, changes);
                    syncedCount += changes.length;
                } catch (error) {
                    console.error(`Failed to sync ${tableName}:`, error);
                    failedCount += changes.length;
                }
            }
            
            // Update last sync time
            await this.updateLastSyncTime();
            
            return {
                success: failedCount === 0,
                synced: syncedCount,
                failed: failedCount
            };
            
        } catch (error) {
            console.error('Sync failed:', error);
            throw error;
        } finally {
            this.syncInProgress = false;
        }
    }
    
    groupChangesByTable(changes) {
        const grouped = {};
        
        changes.forEach(change => {
            if (!grouped[change.tableName]) {
                grouped[change.tableName] = [];
            }
            grouped[change.tableName].push(change);
        });
        
        return grouped;
    }
    
    async syncTableChanges(tableName, changes) {
        // Simulate API calls for different operations
        for (const change of changes) {
            try {
                await this.syncChange(change);
                await this.markChangeAsSynced(change);
            } catch (error) {
                await this.handleSyncError(change, error);
                throw error;
            }
        }
    }
    
    async syncChange(change) {
        // Simulate API call based on operation type
        const apiCall = this.getApiCall(change);
        
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate network conditions
                if (Math.random() > 0.1) { // 90% success rate
                    resolve(change);
                } else {
                    reject(new Error('Network error'));
                }
            }, 500 + Math.random() * 1000); // Random delay 500-1500ms
        });
    }
    
    getApiCall(change) {
        const baseUrl = this.syncEndpoint;
        
        switch (change.operation) {
            case 'create':
                return `${baseUrl}/${change.tableName}`;
            case 'update':
                return `${baseUrl}/${change.tableName}/${change.recordId}`;
            case 'delete':
                return `${baseUrl}/${change.tableName}/${change.recordId}`;
            default:
                throw new Error(`Unknown operation: ${change.operation}`);
        }
    }
    
    async markChangeAsSynced(change) {
        // Mark the change as synced in the database
        await this.db.markAsSynced(change.tableName, change.recordId);
        
        // Remove from sync queue
        await this.db.db.syncQueue.delete(change.id);
        
        console.log(`Synced ${change.operation} for ${change.tableName}:${change.recordId}`);
    }
    
    async handleSyncError(change, error) {
        // Increment retry count
        await this.db.db.syncQueue.update(change.id, {
            retryCount: change.retryCount + 1,
            lastError: error.message,
            lastAttempt: new Date().toISOString()
        });
        
        // If max retries reached, move to failed queue
        if (change.retryCount >= this.maxRetries) {
            await this.moveToFailedQueue(change);
        }
    }
    
    async moveToFailedQueue(change) {
        // Move failed changes to a separate table for manual review
        console.log(`Moving change to failed queue: ${change.id}`);
        
        // This would typically move to a failed_sync table
        // For now, we'll just log it
    }
    
    async updateLastSyncTime() {
        const now = new Date().toISOString();
        
        // Update in database
        await this.db.db.appSettings.update('lastSync', {
            value: now,
            updatedAt: now
        });
        
        // Update in localStorage
        localStorage.setItem('lastSyncTime', now);
    }
    
    async getLastSyncTime() {
        try {
            const setting = await this.db.db.appSettings.get('lastSync');
            return setting ? setting.value : null;
        } catch (error) {
            return localStorage.getItem('lastSyncTime');
        }
    }
    
    async getSyncStatus() {
        const syncQueue = await this.db.getSyncQueue();
        const lastSync = await this.getLastSyncTime();
        
        return {
            pendingChanges: syncQueue.length,
            lastSync: lastSync,
            syncInProgress: this.syncInProgress,
            online: navigator.onLine
        };
    }
    
    async getSyncStatistics() {
        const syncQueue = await this.db.getSyncQueue();
        
        const stats = {
            total: syncQueue.length,
            byOperation: {},
            byTable: {},
            retryCounts: {}
        };
        
        syncQueue.forEach(change => {
            // Count by operation
            stats.byOperation[change.operation] = (stats.byOperation[change.operation] || 0) + 1;
            
            // Count by table
            stats.byTable[change.tableName] = (stats.byTable[change.tableName] || 0) + 1;
            
            // Count retry attempts
            const retryCount = change.retryCount || 0;
            stats.retryCounts[retryCount] = (stats.retryCounts[retryCount] || 0) + 1;
        });
        
        return stats;
    }
    
    async clearSyncQueue() {
        await this.db.clearSyncQueue();
        console.log('Sync queue cleared');
    }
    
    async forceSyncAll() {
        if (!navigator.onLine) {
            throw new Error('Cannot sync while offline');
        }
        
        // Force sync all pending changes regardless of retry count
        const syncQueue = await this.db.getSyncQueue();
        
        for (const change of syncQueue) {
            try {
                await this.syncChange(change);
                await this.markChangeAsSynced(change);
            } catch (error) {
                console.error(`Failed to sync change ${change.id}:`, error);
            }
        }
    }
    
    // Conflict resolution
    async resolveConflicts(conflicts) {
        // Simple conflict resolution - server wins
        for (const conflict of conflicts) {
            try {
                await this.syncChange(conflict);
                await this.markChangeAsSynced(conflict);
            } catch (error) {
                console.error(`Failed to resolve conflict ${conflict.id}:`, error);
            }
        }
    }
}
