/**
 * Save System - LocalStorage persistence
 * Merge Warriors - Save
 */

class SaveManager {
    constructor(game) {
        this.game = game;
        this.storageKey = CONFIG.STORAGE_KEY;
        this.autoSaveInterval = 30000; // 30 seconds
        this.lastSaveTime = 0;
    }
    
    /**
     * Initialize save system
     */
    init() {
        // Start auto-save
        setInterval(() => this.save(), this.autoSaveInterval);
        
        // Save on page unload
        window.addEventListener('beforeunload', () => this.save());
        window.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                this.save();
            }
        });
    }
    
    /**
     * Save game state
     */
    save() {
        try {
            const data = {
                version: 1,
                timestamp: Date.now(),
                gold: this.game.gold,
                upgrades: this.game.upgrades,
                grid: this.game.grid.serialize(),
                battle: this.game.battle.serialize(),
                stats: this.game.stats,
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            this.lastSaveTime = Date.now();
            
            return true;
        } catch (e) {
            console.error('Save failed:', e);
            return false;
        }
    }
    
    /**
     * Load game state
     */
    load() {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) return null;
            
            const data = JSON.parse(raw);
            
            // Version migration if needed
            if (data.version < 1) {
                // Handle old save format
            }
            
            return data;
        } catch (e) {
            console.error('Load failed:', e);
            return null;
        }
    }
    
    /**
     * Check for offline progress
     */
    checkOfflineProgress() {
        const data = this.load();
        if (!data || !data.timestamp) return null;
        
        const elapsed = Date.now() - data.timestamp;
        const minOfflineTime = 60000; // 1 minute minimum
        
        if (elapsed < minOfflineTime) return null;
        
        const offlineBonusLevel = data.upgrades?.OFFLINE_BONUS || 0;
        const currentStage = data.battle?.currentStage || 1;
        
        const result = Utils.calculateOfflineEarnings(
            data.timestamp,
            currentStage,
            offlineBonusLevel
        );
        
        return {
            gold: result.gold,
            elapsed: result.elapsed,
        };
    }
    
    /**
     * Apply loaded data to game
     */
    applyLoadedData(data) {
        if (!data) return false;
        
        this.game.gold = data.gold || 0;
        this.game.upgrades = data.upgrades || {};
        this.game.stats = data.stats || this.game.getDefaultStats();
        
        if (data.grid) {
            this.game.grid.deserialize(data.grid);
        }
        
        if (data.battle) {
            this.game.battle.deserialize(data.battle);
        }
        
        return true;
    }
    
    /**
     * Reset all save data
     */
    reset() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (e) {
            console.error('Reset failed:', e);
            return false;
        }
    }
    
    /**
     * Export save data
     */
    export() {
        const data = localStorage.getItem(this.storageKey);
        if (!data) return null;
        
        return btoa(data); // Base64 encode
    }
    
    /**
     * Import save data
     */
    import(encoded) {
        try {
            const data = atob(encoded); // Base64 decode
            const parsed = JSON.parse(data);
            
            // Validate
            if (!parsed.version || !parsed.timestamp) {
                throw new Error('Invalid save data');
            }
            
            localStorage.setItem(this.storageKey, data);
            return true;
        } catch (e) {
            console.error('Import failed:', e);
            return false;
        }
    }
}
