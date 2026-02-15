/**
 * Asset Manager
 * Merge Warriors - Assets
 * 
 * Generates procedural graphics to minimize file size
 */

const Assets = {
    textures: {},
    
    /**
     * Initialize all assets (procedurally generated)
     */
    async init(app) {
        this.app = app;
        
        // Generate weapon textures
        for (let i = 0; i < CONFIG.WEAPON_TIERS.length; i++) {
            this.textures[`weapon_${i}`] = this.createWeaponTexture(i);
        }
        
        // Generate UI textures
        this.textures.button = this.createButtonTexture();
        this.textures.panel = this.createPanelTexture();
        this.textures.cell = this.createCellTexture();
        this.textures.cellHighlight = this.createCellTexture(true);
        
        // Generate character textures
        this.textures.hero = this.createHeroTexture();
        this.textures.enemy = this.createEnemyTexture();
        this.textures.boss = this.createBossTexture();
        
        return this;
    },
    
    /**
     * Create weapon texture with tier-based appearance
     */
    createWeaponTexture(tier) {
        const weapon = CONFIG.WEAPON_TIERS[tier];
        const size = 100;
        const g = new PIXI.Graphics();
        
        // Background glow
        const glowAlpha = 0.3 + (tier * 0.05);
        g.beginFill(weapon.color, glowAlpha);
        g.drawCircle(size / 2, size / 2, size / 2 - 5);
        g.endFill();
        
        // Main circle
        g.beginFill(weapon.color);
        g.drawCircle(size / 2, size / 2, size / 3);
        g.endFill();
        
        // Highlight
        g.beginFill(0xffffff, 0.3);
        g.drawCircle(size / 2 - 8, size / 2 - 8, size / 6);
        g.endFill();
        
        // Tier indicator (stars or lines)
        if (tier > 0) {
            g.lineStyle(2, 0xffffff, 0.8);
            const starSize = 8 + tier;
            for (let i = 0; i < Math.min(tier, 5); i++) {
                const angle = (i / Math.min(tier, 5)) * Math.PI * 2 - Math.PI / 2;
                const x = size / 2 + Math.cos(angle) * (size / 2 - 15);
                const y = size / 2 + Math.sin(angle) * (size / 2 - 15);
                g.drawCircle(x, y, 3);
            }
        }
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create button texture
     */
    createButtonTexture() {
        const g = new PIXI.Graphics();
        const w = 200, h = 60;
        
        // Shadow
        g.beginFill(0x000000, 0.3);
        g.drawRoundedRect(4, 4, w, h, 12);
        g.endFill();
        
        // Main button
        g.beginFill(CONFIG.COLORS.UI_PRIMARY);
        g.drawRoundedRect(0, 0, w, h, 12);
        g.endFill();
        
        // Highlight
        g.beginFill(0xffffff, 0.2);
        g.drawRoundedRect(4, 4, w - 8, h / 2 - 4, 8);
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create panel texture
     */
    createPanelTexture() {
        const g = new PIXI.Graphics();
        const w = 300, h = 150;
        
        g.beginFill(0x2a1a3e, 0.95);
        g.lineStyle(2, CONFIG.COLORS.UI_PRIMARY, 0.5);
        g.drawRoundedRect(0, 0, w, h, 16);
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create grid cell texture
     */
    createCellTexture(highlight = false) {
        const size = CONFIG.GRID_CELL_SIZE;
        const g = new PIXI.Graphics();
        
        if (highlight) {
            g.beginFill(0x5a4a6e);
        } else {
            g.beginFill(CONFIG.COLORS.CELL_EMPTY);
        }
        g.drawRoundedRect(0, 0, size, size, 12);
        g.endFill();
        
        // Inner highlight
        g.beginFill(0xffffff, 0.05);
        g.drawRoundedRect(4, 4, size - 8, size / 2 - 4, 8);
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create hero character texture
     */
    createHeroTexture() {
        const g = new PIXI.Graphics();
        const w = 120, h = 160;
        
        // Body
        g.beginFill(0x3498db);
        g.drawRoundedRect(30, 60, 60, 80, 10);
        g.endFill();
        
        // Head
        g.beginFill(0xf5deb3);
        g.drawCircle(60, 40, 30);
        g.endFill();
        
        // Eyes
        g.beginFill(0x2c3e50);
        g.drawCircle(50, 35, 5);
        g.drawCircle(70, 35, 5);
        g.endFill();
        
        // Smile
        g.lineStyle(3, 0x2c3e50);
        g.arc(60, 45, 12, 0.2, Math.PI - 0.2);
        
        // Arm (for weapon)
        g.lineStyle(0);
        g.beginFill(0xf5deb3);
        g.drawRoundedRect(85, 70, 25, 15, 5);
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create enemy texture
     */
    createEnemyTexture() {
        const g = new PIXI.Graphics();
        
        // Body
        g.beginFill(0x8e44ad);
        g.drawRoundedRect(20, 40, 80, 100, 15);
        g.endFill();
        
        // Head spikes
        g.beginFill(0x9b59b6);
        for (let i = 0; i < 3; i++) {
            const x = 35 + i * 25;
            g.moveTo(x, 40);
            g.lineTo(x + 10, 10);
            g.lineTo(x + 20, 40);
        }
        g.endFill();
        
        // Eyes
        g.beginFill(0xe74c3c);
        g.drawCircle(45, 70, 10);
        g.drawCircle(75, 70, 10);
        g.endFill();
        
        g.beginFill(0xffffff);
        g.drawCircle(47, 68, 4);
        g.drawCircle(77, 68, 4);
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Create boss texture (larger, more menacing)
     */
    createBossTexture() {
        const g = new PIXI.Graphics();
        
        // Aura
        g.beginFill(0xff0000, 0.2);
        g.drawCircle(80, 90, 100);
        g.endFill();
        
        // Body
        g.beginFill(0xc0392b);
        g.drawRoundedRect(20, 40, 120, 140, 20);
        g.endFill();
        
        // Crown
        g.beginFill(0xf1c40f);
        for (let i = 0; i < 5; i++) {
            const x = 30 + i * 25;
            g.moveTo(x, 45);
            g.lineTo(x + 12, 10);
            g.lineTo(x + 24, 45);
        }
        g.endFill();
        
        // Eyes
        g.beginFill(0xffff00);
        g.drawCircle(55, 80, 15);
        g.drawCircle(105, 80, 15);
        g.endFill();
        
        g.beginFill(0x000000);
        g.drawCircle(55, 80, 8);
        g.drawCircle(105, 80, 8);
        g.endFill();
        
        // Mouth
        g.beginFill(0x000000);
        g.drawRect(50, 120, 60, 15);
        g.endFill();
        
        // Teeth
        g.beginFill(0xffffff);
        for (let i = 0; i < 6; i++) {
            g.drawRect(52 + i * 10, 120, 6, 10);
        }
        g.endFill();
        
        return this.app.renderer.generateTexture(g);
    },
    
    /**
     * Get weapon texture by tier
     */
    getWeaponTexture(tier) {
        return this.textures[`weapon_${tier}`] || this.textures.weapon_0;
    },
};
