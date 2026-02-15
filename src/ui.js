/**
 * UI System - Menus, Upgrades, HUD
 * Merge Warriors - UI
 */

class UI {
    constructor(game) {
        this.game = game;
        this.container = new PIXI.Container();
        
        // Screens
        this.screens = {};
        this.currentScreen = 'game';
        
        this.init();
    }
    
    init() {
        this.createHUD();
        this.createUpgradePanel();
        this.createOfflineRewardPopup();
    }
    
    /**
     * Create top HUD
     */
    createHUD() {
        const hud = new PIXI.Container();
        hud.y = CONFIG.BATTLE_HEIGHT;
        
        // Gold display
        const goldBg = new PIXI.Graphics();
        goldBg.beginFill(0x2a1a3e, 0.9);
        goldBg.drawRoundedRect(20, 15, 200, 50, 25);
        goldBg.endFill();
        hud.addChild(goldBg);
        
        const goldIcon = new PIXI.Text('💰', { fontSize: 28 });
        goldIcon.x = 35;
        goldIcon.y = 25;
        hud.addChild(goldIcon);
        
        this.goldText = new PIXI.Text('0', {
            fontSize: 26,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.GOLD,
        });
        this.goldText.x = 75;
        this.goldText.y = 27;
        hud.addChild(this.goldText);
        
        // Upgrade button
        const upgradeBtn = this.createButton('⬆️ 強化', 500, 20, 180, 45);
        upgradeBtn.on('pointerdown', () => this.toggleUpgradePanel());
        hud.addChild(upgradeBtn);
        
        this.container.addChild(hud);
    }
    
    /**
     * Create upgrade panel
     */
    createUpgradePanel() {
        this.upgradePanel = new PIXI.Container();
        this.upgradePanel.visible = false;
        
        // Dark overlay
        const overlay = new PIXI.Graphics();
        overlay.beginFill(0x000000, 0.7);
        overlay.drawRect(0, 0, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT);
        overlay.endFill();
        overlay.interactive = true;
        overlay.on('pointerdown', () => this.toggleUpgradePanel());
        this.upgradePanel.addChild(overlay);
        
        // Panel background
        const panelWidth = 650;
        const panelHeight = 700;
        const panelX = (CONFIG.GAME_WIDTH - panelWidth) / 2;
        const panelY = 150;
        
        const panel = new PIXI.Graphics();
        panel.beginFill(0x2a1a3e);
        panel.lineStyle(3, CONFIG.COLORS.UI_PRIMARY, 0.8);
        panel.drawRoundedRect(panelX, panelY, panelWidth, panelHeight, 20);
        panel.endFill();
        panel.interactive = true; // Prevent click-through
        this.upgradePanel.addChild(panel);
        
        // Title
        const title = new PIXI.Text('⚔️ 強化メニュー', {
            fontSize: 32,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.UI_PRIMARY,
        });
        title.anchor.set(0.5, 0);
        title.x = CONFIG.GAME_WIDTH / 2;
        title.y = panelY + 20;
        this.upgradePanel.addChild(title);
        
        // Close button
        const closeBtn = new PIXI.Text('✕', {
            fontSize: 32,
            fontWeight: 'bold',
            fill: 0xffffff,
        });
        closeBtn.x = panelX + panelWidth - 40;
        closeBtn.y = panelY + 15;
        closeBtn.interactive = true;
        closeBtn.cursor = 'pointer';
        closeBtn.on('pointerdown', () => this.toggleUpgradePanel());
        this.upgradePanel.addChild(closeBtn);
        
        // Upgrade items container
        this.upgradeItemsContainer = new PIXI.Container();
        this.upgradeItemsContainer.x = panelX + 25;
        this.upgradeItemsContainer.y = panelY + 80;
        this.upgradePanel.addChild(this.upgradeItemsContainer);
        
        this.container.addChild(this.upgradePanel);
    }
    
    /**
     * Update upgrade items
     */
    updateUpgradeItems() {
        this.upgradeItemsContainer.removeChildren();
        
        const upgrades = CONFIG.UPGRADES;
        const playerUpgrades = this.game.upgrades;
        let y = 0;
        
        Object.entries(upgrades).forEach(([key, config]) => {
            const level = playerUpgrades[key] || 0;
            const cost = Utils.getUpgradeCost(config.baseCost, config.costScale, level);
            const maxed = level >= config.maxLevel;
            const canAfford = this.game.gold >= cost;
            
            // Item background
            const itemBg = new PIXI.Graphics();
            itemBg.beginFill(canAfford && !maxed ? 0x3a2a4e : 0x2a1a3e);
            itemBg.drawRoundedRect(0, y, 600, 100, 12);
            itemBg.endFill();
            this.upgradeItemsContainer.addChild(itemBg);
            
            // Name
            const nameText = new PIXI.Text(config.name, {
                fontSize: 24,
                fontWeight: 'bold',
                fill: 0xffffff,
            });
            nameText.x = 20;
            nameText.y = y + 15;
            this.upgradeItemsContainer.addChild(nameText);
            
            // Level
            const levelText = new PIXI.Text(`Lv.${level} / ${config.maxLevel}`, {
                fontSize: 18,
                fill: 0x888888,
            });
            levelText.x = 20;
            levelText.y = y + 50;
            this.upgradeItemsContainer.addChild(levelText);
            
            // Effect description
            let effectText = '';
            if (key === 'START_LEVEL') {
                effectText = `開始武器: Tier ${level}`;
            } else if (config.valuePerLevel) {
                const value = level * config.valuePerLevel * 100;
                effectText = `効果: +${value.toFixed(0)}%`;
            }
            
            const effectLabel = new PIXI.Text(effectText, {
                fontSize: 16,
                fill: CONFIG.COLORS.UI_PRIMARY,
            });
            effectLabel.x = 20;
            effectLabel.y = y + 72;
            this.upgradeItemsContainer.addChild(effectLabel);
            
            // Buy button
            if (!maxed) {
                const buyBtn = new PIXI.Graphics();
                buyBtn.beginFill(canAfford ? CONFIG.COLORS.UI_PRIMARY : 0x555555);
                buyBtn.drawRoundedRect(450, y + 25, 130, 50, 10);
                buyBtn.endFill();
                buyBtn.interactive = canAfford;
                buyBtn.cursor = canAfford ? 'pointer' : 'default';
                
                if (canAfford) {
                    buyBtn.on('pointerdown', () => {
                        this.game.purchaseUpgrade(key);
                        this.updateUpgradeItems();
                    });
                }
                
                this.upgradeItemsContainer.addChild(buyBtn);
                
                const costText = new PIXI.Text(`💰 ${Utils.formatNumber(cost)}`, {
                    fontSize: 18,
                    fontWeight: 'bold',
                    fill: canAfford ? 0xffffff : 0x888888,
                });
                costText.anchor.set(0.5);
                costText.x = 515;
                costText.y = y + 50;
                this.upgradeItemsContainer.addChild(costText);
            } else {
                const maxText = new PIXI.Text('MAX', {
                    fontSize: 24,
                    fontWeight: 'bold',
                    fill: CONFIG.COLORS.UI_PRIMARY,
                });
                maxText.anchor.set(0.5);
                maxText.x = 515;
                maxText.y = y + 50;
                this.upgradeItemsContainer.addChild(maxText);
            }
            
            y += 115;
        });
    }
    
    /**
     * Toggle upgrade panel
     */
    toggleUpgradePanel() {
        this.upgradePanel.visible = !this.upgradePanel.visible;
        
        if (this.upgradePanel.visible) {
            this.updateUpgradeItems();
        }
    }
    
    /**
     * Create offline reward popup
     */
    createOfflineRewardPopup() {
        this.offlinePopup = new PIXI.Container();
        this.offlinePopup.visible = false;
        
        // Overlay
        const overlay = new PIXI.Graphics();
        overlay.beginFill(0x000000, 0.8);
        overlay.drawRect(0, 0, CONFIG.GAME_WIDTH, CONFIG.GAME_HEIGHT);
        overlay.endFill();
        this.offlinePopup.addChild(overlay);
        
        // Panel
        const panelWidth = 500;
        const panelHeight = 400;
        const panelX = (CONFIG.GAME_WIDTH - panelWidth) / 2;
        const panelY = (CONFIG.GAME_HEIGHT - panelHeight) / 2;
        
        const panel = new PIXI.Graphics();
        panel.beginFill(0x2a1a3e);
        panel.lineStyle(3, CONFIG.COLORS.GOLD, 0.8);
        panel.drawRoundedRect(panelX, panelY, panelWidth, panelHeight, 20);
        panel.endFill();
        this.offlinePopup.addChild(panel);
        
        // Title
        const title = new PIXI.Text('🌙 おかえりなさい！', {
            fontSize: 32,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.GOLD,
        });
        title.anchor.set(0.5, 0);
        title.x = CONFIG.GAME_WIDTH / 2;
        title.y = panelY + 30;
        this.offlinePopup.addChild(title);
        
        // Time away text
        this.offlineTimeText = new PIXI.Text('', {
            fontSize: 20,
            fill: 0xaaaaaa,
        });
        this.offlineTimeText.anchor.set(0.5);
        this.offlineTimeText.x = CONFIG.GAME_WIDTH / 2;
        this.offlineTimeText.y = panelY + 90;
        this.offlinePopup.addChild(this.offlineTimeText);
        
        // Gold earned text
        this.offlineGoldText = new PIXI.Text('', {
            fontSize: 48,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.GOLD,
        });
        this.offlineGoldText.anchor.set(0.5);
        this.offlineGoldText.x = CONFIG.GAME_WIDTH / 2;
        this.offlineGoldText.y = panelY + 160;
        this.offlinePopup.addChild(this.offlineGoldText);
        
        // Collect button
        const collectBtn = this.createButton('受け取る', panelX + 50, panelY + 240, 180, 60);
        collectBtn.on('pointerdown', () => this.collectOfflineReward(false));
        this.offlinePopup.addChild(collectBtn);
        
        // Double button (ad)
        const doubleBtn = this.createButton('🎬 2倍', panelX + 270, panelY + 240, 180, 60, 0xe74c3c);
        doubleBtn.on('pointerdown', () => this.collectOfflineReward(true));
        this.offlinePopup.addChild(doubleBtn);
        
        this.container.addChild(this.offlinePopup);
    }
    
    /**
     * Show offline reward popup
     */
    showOfflineReward(gold, elapsed) {
        this.pendingOfflineGold = gold;
        this.offlineTimeText.text = `${Utils.formatTime(elapsed)} 放置しました`;
        this.offlineGoldText.text = `💰 ${Utils.formatNumber(gold)}`;
        this.offlinePopup.visible = true;
    }
    
    /**
     * Collect offline reward
     */
    collectOfflineReward(doubled) {
        let gold = this.pendingOfflineGold;
        
        if (doubled) {
            // Request ad
            this.game.ads.showRewardedAd('offline_double', (success) => {
                if (success) {
                    gold *= 2;
                }
                this.game.addGold(gold);
                this.offlinePopup.visible = false;
            });
        } else {
            this.game.addGold(gold);
            this.offlinePopup.visible = false;
        }
    }
    
    /**
     * Create button helper
     */
    createButton(text, x, y, width, height, color = CONFIG.COLORS.UI_PRIMARY) {
        const container = new PIXI.Container();
        container.x = x;
        container.y = y;
        
        // Background
        const bg = new PIXI.Graphics();
        bg.beginFill(color);
        bg.drawRoundedRect(0, 0, width, height, 12);
        bg.endFill();
        container.addChild(bg);
        
        // Highlight
        const highlight = new PIXI.Graphics();
        highlight.beginFill(0xffffff, 0.2);
        highlight.drawRoundedRect(4, 4, width - 8, height / 2 - 4, 8);
        highlight.endFill();
        container.addChild(highlight);
        
        // Text
        const label = new PIXI.Text(text, {
            fontSize: 22,
            fontWeight: 'bold',
            fill: 0xffffff,
        });
        label.anchor.set(0.5);
        label.x = width / 2;
        label.y = height / 2;
        container.addChild(label);
        
        container.interactive = true;
        container.cursor = 'pointer';
        
        // Hover effect
        container.on('pointerover', () => bg.tint = 0xcccccc);
        container.on('pointerout', () => bg.tint = 0xffffff);
        
        return container;
    }
    
    /**
     * Update gold display
     */
    updateGold(amount) {
        this.goldText.text = Utils.formatNumber(amount);
    }
    
    /**
     * Show toast notification
     */
    showToast(message, duration = 2000) {
        const toast = new PIXI.Container();
        
        const bg = new PIXI.Graphics();
        bg.beginFill(0x2a1a3e, 0.95);
        bg.drawRoundedRect(0, 0, 400, 60, 30);
        bg.endFill();
        toast.addChild(bg);
        
        const text = new PIXI.Text(message, {
            fontSize: 22,
            fill: 0xffffff,
        });
        text.anchor.set(0.5);
        text.x = 200;
        text.y = 30;
        toast.addChild(text);
        
        toast.x = (CONFIG.GAME_WIDTH - 400) / 2;
        toast.y = CONFIG.GAME_HEIGHT - 200;
        toast.alpha = 0;
        
        this.container.addChild(toast);
        
        // Animate in
        const animateIn = () => {
            toast.alpha += 0.1;
            toast.y -= 2;
            if (toast.alpha < 1) {
                requestAnimationFrame(animateIn);
            } else {
                setTimeout(animateOut, duration);
            }
        };
        
        const animateOut = () => {
            toast.alpha -= 0.05;
            toast.y -= 1;
            if (toast.alpha > 0) {
                requestAnimationFrame(animateOut);
            } else {
                this.container.removeChild(toast);
            }
        };
        
        animateIn();
    }
}
