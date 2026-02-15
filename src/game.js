/**
 * Main Game Class
 * Merge Warriors - Game
 */

class Game {
    constructor() {
        this.app = null;
        this.grid = null;
        this.battle = null;
        this.ui = null;
        this.save = null;
        this.ads = null;
        
        // Game state
        this.gold = 0;
        this.upgrades = {};
        this.stats = this.getDefaultStats();
        
        // Game loop
        this.isPaused = false;
        this.lastUpdate = 0;
    }
    
    /**
     * Get default stats object
     */
    getDefaultStats() {
        return {
            totalGoldEarned: 0,
            highestStage: 1,
            highestWeaponTier: 0,
            totalMerges: 0,
            totalKills: 0,
            playTime: 0,
        };
    }
    
    /**
     * Initialize game
     */
    async init() {
        // Hide loading screen
        const loadingEl = document.getElementById('loading');
        const progressEl = document.getElementById('loading-progress');
        
        progressEl.style.width = '20%';
        
        // Create PIXI Application
        this.app = new PIXI.Application({
            view: document.getElementById('game-canvas'),
            width: CONFIG.GAME_WIDTH,
            height: CONFIG.GAME_HEIGHT,
            backgroundColor: CONFIG.COLORS.BACKGROUND,
            resolution: window.devicePixelRatio || 1,
            autoDensity: true,
        });
        
        progressEl.style.width = '40%';
        
        // Initialize assets
        await Assets.init(this.app);
        
        progressEl.style.width = '60%';
        
        // Initialize systems
        this.save = new SaveManager(this);
        this.ads = new AdManager(this);
        await this.ads.init();
        
        progressEl.style.width = '80%';
        
        // Create game objects
        this.battle = new Battle(this);
        this.app.stage.addChild(this.battle.container);
        
        this.grid = new Grid(this);
        this.app.stage.addChild(this.grid.container);
        
        this.ui = new UI(this);
        this.app.stage.addChild(this.ui.container);
        
        progressEl.style.width = '100%';
        
        // Load saved game
        this.loadGame();
        
        // Setup game loop
        this.app.ticker.add(this.update.bind(this));
        
        // Setup responsive scaling
        this.setupResponsive();
        
        // Hide loading, show game
        setTimeout(() => {
            loadingEl.style.display = 'none';
            this.ads.gameplayStart();
        }, 300);
        
        // Initialize save system
        this.save.init();
        
        console.log('Game initialized');
    }
    
    /**
     * Load saved game
     */
    loadGame() {
        const data = this.save.load();
        
        if (data) {
            // Apply saved data
            this.save.applyLoadedData(data);
            
            // Check offline progress
            const offline = this.save.checkOfflineProgress();
            if (offline && offline.gold > 0) {
                this.ui.showOfflineReward(offline.gold, offline.elapsed);
            }
            
            // Update displays
            this.ui.updateGold(this.gold);
            this.battle.updateTotalDamage();
        } else {
            // New game - spawn initial weapons
            const startLevel = this.getStartWeaponLevel();
            this.grid.spawnWeapon(startLevel);
            this.grid.spawnWeapon(startLevel);
            this.battle.updateTotalDamage();
        }
    }
    
    /**
     * Setup responsive canvas scaling
     */
    setupResponsive() {
        const resize = () => {
            const containerWidth = window.innerWidth;
            
            // Scale to fit width, max 450px
            const maxWidth = Math.min(containerWidth - 20, 450);
            const scale = maxWidth / CONFIG.GAME_WIDTH;
            
            const canvas = this.app.view;
            canvas.style.width = `${CONFIG.GAME_WIDTH * scale}px`;
            canvas.style.height = `${CONFIG.GAME_HEIGHT * scale}px`;
        };
        
        window.addEventListener('resize', resize);
        resize();
    }
    
    /**
     * Main game loop
     */
    update(delta) {
        if (this.isPaused) return;
        
        const now = Date.now();
        
        // Update battle
        this.battle.update(delta);
        
        // Update stats
        this.stats.playTime += delta * (1000 / 60); // Approximate ms
    }
    
    /**
     * Pause game
     */
    pause() {
        this.isPaused = true;
        this.ads.gameplayStop();
    }
    
    /**
     * Resume game
     */
    resume() {
        this.isPaused = false;
        this.ads.gameplayStart();
    }
    
    /**
     * Add gold
     */
    addGold(amount) {
        this.gold += amount;
        this.stats.totalGoldEarned += amount;
        this.ui.updateGold(this.gold);
    }
    
    /**
     * Spend gold
     */
    spendGold(amount) {
        if (this.gold >= amount) {
            this.gold -= amount;
            this.ui.updateGold(this.gold);
            return true;
        }
        return false;
    }
    
    /**
     * Get starting weapon level based on upgrades
     */
    getStartWeaponLevel() {
        return this.upgrades.START_LEVEL || 0;
    }
    
    /**
     * Get crit rate
     */
    getCritRate() {
        const level = this.upgrades.CRIT_RATE || 0;
        return level * CONFIG.UPGRADES.CRIT_RATE.valuePerLevel;
    }
    
    /**
     * Get crit damage multiplier
     */
    getCritDamage() {
        const level = this.upgrades.CRIT_DAMAGE || 0;
        return 0.5 + (level * CONFIG.UPGRADES.CRIT_DAMAGE.valuePerLevel);
    }
    
    /**
     * Get gold bonus
     */
    getGoldBonus() {
        const level = this.upgrades.GOLD_BONUS || 0;
        return level * CONFIG.UPGRADES.GOLD_BONUS.valuePerLevel;
    }
    
    /**
     * Purchase upgrade
     */
    purchaseUpgrade(upgradeKey) {
        const config = CONFIG.UPGRADES[upgradeKey];
        if (!config) return false;
        
        const currentLevel = this.upgrades[upgradeKey] || 0;
        if (currentLevel >= config.maxLevel) return false;
        
        const cost = Utils.getUpgradeCost(config.baseCost, config.costScale, currentLevel);
        if (!this.spendGold(cost)) return false;
        
        this.upgrades[upgradeKey] = currentLevel + 1;
        
        // Update battle damage if relevant
        if (upgradeKey === 'START_LEVEL') {
            // No immediate effect, affects new spawns
        } else {
            this.battle.updateTotalDamage();
        }
        
        this.ui.showToast(`${config.name} Lv.${currentLevel + 1} にアップグレード！`);
        
        return true;
    }
    
    /**
     * Called when weapons are merged
     */
    onWeaponMerged(newTier) {
        this.stats.totalMerges++;
        
        if (newTier > this.stats.highestWeaponTier) {
            this.stats.highestWeaponTier = newTier;
            
            const weapon = CONFIG.WEAPON_TIERS[newTier];
            this.ui.showToast(`🎉 新武器解放: ${weapon.emoji} ${weapon.name}!`);
        }
        
        // Spawn new weapon if grid not full
        if (!this.grid.isFull()) {
            const startLevel = this.getStartWeaponLevel();
            this.grid.spawnWeapon(startLevel);
        }
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.init().catch(console.error);
    
    // Make game accessible for debugging
    window.game = game;
});
