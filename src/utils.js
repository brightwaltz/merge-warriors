/**
 * Utility Functions
 * Merge Warriors - Utils
 */

const Utils = {
    /**
     * Format large numbers (1000 -> 1K, 1000000 -> 1M)
     */
    formatNumber(num) {
        if (num < 1000) return Math.floor(num).toString();
        if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
        if (num < 1000000000) return (num / 1000000).toFixed(2) + 'M';
        return (num / 1000000000).toFixed(2) + 'B';
    },
    
    /**
     * Format time duration
     */
    formatTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}時間${minutes % 60}分`;
        }
        if (minutes > 0) {
            return `${minutes}分${seconds % 60}秒`;
        }
        return `${seconds}秒`;
    },
    
    /**
     * Linear interpolation
     */
    lerp(a, b, t) {
        return a + (b - a) * t;
    },
    
    /**
     * Clamp value between min and max
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    /**
     * Random integer between min and max (inclusive)
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    /**
     * Ease out cubic
     */
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    },
    
    /**
     * Ease out bounce
     */
    easeOutBounce(t) {
        const n1 = 7.5625;
        const d1 = 2.75;
        
        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    },
    
    /**
     * Calculate upgrade cost
     */
    getUpgradeCost(baseCost, scale, currentLevel) {
        return Math.floor(baseCost * Math.pow(scale, currentLevel));
    },
    
    /**
     * Calculate enemy HP for stage
     */
    getEnemyHP(stage) {
        const baseHP = CONFIG.BALANCE.BASE_ENEMY_HP;
        const scale = CONFIG.BALANCE.ENEMY_HP_SCALE;
        const isBoss = stage % CONFIG.BALANCE.STAGES_PER_BOSS === 0;
        
        let hp = Math.floor(baseHP * Math.pow(scale, stage - 1));
        if (isBoss) {
            hp *= CONFIG.BALANCE.BOSS_HP_MULTIPLIER;
        }
        
        return hp;
    },
    
    /**
     * Calculate gold reward for stage
     */
    getGoldReward(stage) {
        const baseGold = CONFIG.BALANCE.GOLD_PER_KILL;
        const scale = CONFIG.BALANCE.GOLD_SCALE;
        const isBoss = stage % CONFIG.BALANCE.STAGES_PER_BOSS === 0;
        
        let gold = Math.floor(baseGold * Math.pow(scale, stage - 1));
        if (isBoss) {
            gold *= CONFIG.BALANCE.BOSS_GOLD_MULTIPLIER;
        }
        
        return gold;
    },
    
    /**
     * Calculate offline earnings
     */
    calculateOfflineEarnings(lastTimestamp, currentStage, offlineBonusLevel) {
        const now = Date.now();
        const elapsed = now - lastTimestamp;
        const maxOfflineMs = CONFIG.BALANCE.MAX_OFFLINE_HOURS * 60 * 60 * 1000;
        const effectiveElapsed = Math.min(elapsed, maxOfflineMs);
        
        const baseRate = CONFIG.BALANCE.OFFLINE_GOLD_RATE;
        const bonusMultiplier = 1 + (offlineBonusLevel * CONFIG.UPGRADES.OFFLINE_BONUS.valuePerLevel);
        const stageMultiplier = Math.pow(1.1, currentStage - 1);
        
        const goldPerSecond = baseRate * bonusMultiplier * stageMultiplier;
        const totalGold = Math.floor(goldPerSecond * (effectiveElapsed / 1000));
        
        return {
            gold: totalGold,
            elapsed: effectiveElapsed,
        };
    },
    
    /**
     * Hex color to RGB
     */
    hexToRgb(hex) {
        return {
            r: (hex >> 16) & 0xFF,
            g: (hex >> 8) & 0xFF,
            b: hex & 0xFF,
        };
    },
    
    /**
     * Lighten color
     */
    lightenColor(hex, amount) {
        const rgb = this.hexToRgb(hex);
        return (
            (Math.min(255, rgb.r + amount) << 16) |
            (Math.min(255, rgb.g + amount) << 8) |
            Math.min(255, rgb.b + amount)
        );
    },
    
    /**
     * Darken color
     */
    darkenColor(hex, amount) {
        const rgb = this.hexToRgb(hex);
        return (
            (Math.max(0, rgb.r - amount) << 16) |
            (Math.max(0, rgb.g - amount) << 8) |
            Math.max(0, rgb.b - amount)
        );
    },
};
