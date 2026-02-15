/**
 * Battle System - Auto-attack enemies
 * Merge Warriors - Battle
 */

class Battle {
    constructor(game) {
        this.game = game;
        
        // Battle state
        this.currentStage = 1;
        this.enemyHP = 0;
        this.enemyMaxHP = 0;
        this.totalDamage = 0;
        this.isBoss = false;
        
        // Attack timing
        this.lastAttackTime = 0;
        this.attackInterval = CONFIG.BALANCE.ATTACK_INTERVAL;
        
        // Visual container
        this.container = new PIXI.Container();
        
        // Popups container (for damage numbers)
        this.popupsContainer = new PIXI.Container();
        
        this.init();
    }
    
    init() {
        // Background
        const bg = new PIXI.Graphics();
        bg.beginFill(0x0a0a1a, 0.5);
        bg.drawRect(0, 0, CONFIG.GAME_WIDTH, CONFIG.BATTLE_HEIGHT);
        bg.endFill();
        this.container.addChild(bg);
        
        // Stage label
        this.stageText = new PIXI.Text('STAGE 1', {
            fontSize: 28,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.UI_PRIMARY,
        });
        this.stageText.anchor.set(0.5, 0);
        this.stageText.x = CONFIG.GAME_WIDTH / 2;
        this.stageText.y = 20;
        this.container.addChild(this.stageText);
        
        // Hero
        this.heroSprite = new PIXI.Sprite(Assets.textures.hero);
        this.heroSprite.anchor.set(0.5, 1);
        this.heroSprite.x = 150;
        this.heroSprite.y = 400;
        this.heroSprite.scale.set(1.2);
        this.container.addChild(this.heroSprite);
        
        // Hero weapon display
        this.heroWeaponSprite = new PIXI.Container();
        this.heroWeaponSprite.x = this.heroSprite.x + 60;
        this.heroWeaponSprite.y = this.heroSprite.y - 100;
        this.container.addChild(this.heroWeaponSprite);
        
        // Enemy
        this.enemyContainer = new PIXI.Container();
        this.enemyContainer.x = CONFIG.GAME_WIDTH - 180;
        this.enemyContainer.y = 400;
        this.container.addChild(this.enemyContainer);
        
        this.enemySprite = new PIXI.Sprite(Assets.textures.enemy);
        this.enemySprite.anchor.set(0.5, 1);
        this.enemyContainer.addChild(this.enemySprite);
        
        // Enemy HP bar background
        this.hpBarBg = new PIXI.Graphics();
        this.hpBarBg.beginFill(CONFIG.COLORS.HEALTH_BG);
        this.hpBarBg.drawRoundedRect(-80, -180, 160, 20, 10);
        this.hpBarBg.endFill();
        this.enemyContainer.addChild(this.hpBarBg);
        
        // Enemy HP bar
        this.hpBar = new PIXI.Graphics();
        this.enemyContainer.addChild(this.hpBar);
        
        // Enemy HP text
        this.hpText = new PIXI.Text('', {
            fontSize: 18,
            fontWeight: 'bold',
            fill: 0xffffff,
        });
        this.hpText.anchor.set(0.5);
        this.hpText.y = -170;
        this.enemyContainer.addChild(this.hpText);
        
        // Damage text
        this.damageText = new PIXI.Text('', {
            fontSize: 24,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.UI_PRIMARY,
        });
        this.damageText.anchor.set(0.5);
        this.damageText.x = CONFIG.GAME_WIDTH / 2;
        this.damageText.y = 500;
        this.container.addChild(this.damageText);
        
        // Add popups container
        this.container.addChild(this.popupsContainer);
        
        // Initialize first enemy
        this.spawnEnemy();
    }
    
    /**
     * Spawn enemy for current stage
     */
    spawnEnemy() {
        this.isBoss = this.currentStage % CONFIG.BALANCE.STAGES_PER_BOSS === 0;
        this.enemyMaxHP = Utils.getEnemyHP(this.currentStage);
        this.enemyHP = this.enemyMaxHP;
        
        // Update enemy sprite
        this.enemySprite.texture = this.isBoss ? Assets.textures.boss : Assets.textures.enemy;
        this.enemySprite.scale.set(this.isBoss ? 1.3 : 1.0);
        
        // Update stage text
        this.stageText.text = this.isBoss 
            ? `👑 BOSS - STAGE ${this.currentStage}`
            : `STAGE ${this.currentStage}`;
        
        this.updateHPBar();
        this.updateDamageText();
        
        // Spawn animation
        this.enemyContainer.alpha = 0;
        this.enemyContainer.scale.set(0.5);
        
        const animate = () => {
            this.enemyContainer.alpha += 0.1;
            this.enemyContainer.scale.x += 0.05;
            this.enemyContainer.scale.y += 0.05;
            
            if (this.enemyContainer.alpha < 1) {
                requestAnimationFrame(animate);
            } else {
                this.enemyContainer.alpha = 1;
                this.enemyContainer.scale.set(1);
            }
        };
        animate();
    }
    
    /**
     * Update HP bar display
     */
    updateHPBar() {
        const ratio = Math.max(0, this.enemyHP / this.enemyMaxHP);
        
        this.hpBar.clear();
        if (ratio > 0) {
            const color = ratio > 0.5 ? CONFIG.COLORS.HEALTH_BAR : 
                         ratio > 0.25 ? 0xf39c12 : 0xe74c3c;
            this.hpBar.beginFill(color);
            this.hpBar.drawRoundedRect(-78, -178, 156 * ratio, 16, 8);
            this.hpBar.endFill();
        }
        
        this.hpText.text = `${Utils.formatNumber(this.enemyHP)} / ${Utils.formatNumber(this.enemyMaxHP)}`;
    }
    
    /**
     * Update total damage display
     */
    updateTotalDamage() {
        this.totalDamage = this.game.grid.getTotalDamage();
        this.updateDamageText();
        this.updateHeroWeapon();
    }
    
    /**
     * Update damage text
     */
    updateDamageText() {
        const critRate = this.game.getCritRate();
        const critDamage = this.game.getCritDamage();
        
        this.damageText.text = `⚔️ ${Utils.formatNumber(this.totalDamage)} DMG`;
        
        if (critRate > 0) {
            this.damageText.text += ` | 💥 ${Math.floor(critRate * 100)}%`;
        }
    }
    
    /**
     * Update hero weapon display
     */
    updateHeroWeapon() {
        this.heroWeaponSprite.removeChildren();
        
        const highestTier = this.game.grid.getHighestTier();
        if (highestTier >= 0) {
            const weapon = CONFIG.WEAPON_TIERS[highestTier];
            const text = new PIXI.Text(weapon.emoji, {
                fontSize: 48,
            });
            text.anchor.set(0.5);
            this.heroWeaponSprite.addChild(text);
        }
    }
    
    /**
     * Update battle (called each frame)
     */
    update(delta) {
        const now = Date.now();
        
        if (now - this.lastAttackTime >= this.attackInterval && this.totalDamage > 0) {
            this.attack();
            this.lastAttackTime = now;
        }
    }
    
    /**
     * Perform attack
     */
    attack() {
        const critRate = this.game.getCritRate();
        const critDamage = this.game.getCritDamage();
        
        let damage = this.totalDamage;
        let isCrit = false;
        
        // Critical hit check
        if (Math.random() < critRate) {
            damage = Math.floor(damage * (1 + critDamage));
            isCrit = true;
        }
        
        // Apply damage
        this.enemyHP = Math.max(0, this.enemyHP - damage);
        this.updateHPBar();
        
        // Attack animation
        this.animateAttack(damage, isCrit);
        
        // Check death
        if (this.enemyHP <= 0) {
            this.onEnemyDefeated();
        }
    }
    
    /**
     * Attack animation
     */
    animateAttack(damage, isCrit) {
        // Hero lunge
        const originalX = this.heroSprite.x;
        this.heroSprite.x += 30;
        
        setTimeout(() => {
            this.heroSprite.x = originalX;
        }, 100);
        
        // Enemy shake
        const shakeIntensity = isCrit ? 15 : 8;
        this.enemyContainer.x += shakeIntensity;
        
        setTimeout(() => {
            this.enemyContainer.x -= shakeIntensity * 2;
            setTimeout(() => {
                this.enemyContainer.x = CONFIG.GAME_WIDTH - 180;
            }, 50);
        }, 50);
        
        // Damage popup
        this.showDamagePopup(damage, isCrit);
    }
    
    /**
     * Show floating damage number
     */
    showDamagePopup(damage, isCrit) {
        const popup = new PIXI.Text(
            isCrit ? `💥 ${Utils.formatNumber(damage)}` : `-${Utils.formatNumber(damage)}`,
            {
                fontSize: isCrit ? 36 : 28,
                fontWeight: 'bold',
                fill: isCrit ? 0xff4444 : 0xffffff,
                stroke: 0x000000,
                strokeThickness: 4,
            }
        );
        
        popup.anchor.set(0.5);
        popup.x = this.enemyContainer.x + Utils.randomInt(-30, 30);
        popup.y = this.enemyContainer.y - 200;
        
        this.popupsContainer.addChild(popup);
        
        // Animate
        const startY = popup.y;
        const startTime = Date.now();
        const duration = CONFIG.ANIMATION.DAMAGE_POPUP_DURATION;
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            popup.y = startY - 80 * progress;
            popup.alpha = 1 - progress;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.popupsContainer.removeChild(popup);
            }
        };
        
        animate();
    }
    
    /**
     * Enemy defeated
     */
    onEnemyDefeated() {
        // Calculate gold reward
        const baseGold = Utils.getGoldReward(this.currentStage);
        const goldBonus = this.game.getGoldBonus();
        const gold = Math.floor(baseGold * (1 + goldBonus));
        
        // Award gold
        this.game.addGold(gold);
        
        // Show gold popup
        this.showGoldPopup(gold);
        
        // Progress to next stage
        this.currentStage++;
        
        // Spawn new enemy
        setTimeout(() => {
            this.spawnEnemy();
        }, 500);
        
        // Auto-spawn new weapon
        const startLevel = this.game.getStartWeaponLevel();
        this.game.grid.spawnWeapon(startLevel);
    }
    
    /**
     * Show gold popup
     */
    showGoldPopup(amount) {
        const popup = new PIXI.Text(`+${Utils.formatNumber(amount)} 💰`, {
            fontSize: 32,
            fontWeight: 'bold',
            fill: CONFIG.COLORS.GOLD,
            stroke: 0x000000,
            strokeThickness: 4,
        });
        
        popup.anchor.set(0.5);
        popup.x = this.enemyContainer.x;
        popup.y = this.enemyContainer.y - 100;
        
        this.popupsContainer.addChild(popup);
        
        const startY = popup.y;
        const startTime = Date.now();
        const duration = CONFIG.ANIMATION.GOLD_POPUP_DURATION;
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            popup.y = startY - 60 * progress;
            popup.alpha = 1 - progress * 0.5;
            popup.scale.set(1 + progress * 0.3);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.popupsContainer.removeChild(popup);
            }
        };
        
        animate();
    }
    
    /**
     * Serialize battle state
     */
    serialize() {
        return {
            currentStage: this.currentStage,
            enemyHP: this.enemyHP,
            enemyMaxHP: this.enemyMaxHP,
        };
    }
    
    /**
     * Load battle state
     */
    deserialize(data) {
        this.currentStage = data.currentStage || 1;
        this.enemyHP = data.enemyHP || 0;
        this.enemyMaxHP = data.enemyMaxHP || 0;
        
        if (this.enemyHP <= 0) {
            this.spawnEnemy();
        } else {
            this.isBoss = this.currentStage % CONFIG.BALANCE.STAGES_PER_BOSS === 0;
            this.enemySprite.texture = this.isBoss ? Assets.textures.boss : Assets.textures.enemy;
            this.enemySprite.scale.set(this.isBoss ? 1.3 : 1.0);
            this.stageText.text = this.isBoss 
                ? `👑 BOSS - STAGE ${this.currentStage}`
                : `STAGE ${this.currentStage}`;
            this.updateHPBar();
        }
    }
}
