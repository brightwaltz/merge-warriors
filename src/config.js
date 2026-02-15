/**
 * Game Configuration
 * Merge Warriors - Config
 */

const CONFIG = {
    // Display
    GAME_WIDTH: 720,
    GAME_HEIGHT: 1280,
    ASPECT_RATIO: 9 / 16,
    
    // Grid
    GRID_SIZE: 4,
    GRID_CELL_SIZE: 140,
    GRID_PADDING: 12,
    GRID_OFFSET_Y: 720, // Position from top
    
    // Battle Area
    BATTLE_HEIGHT: 650,
    
    // Colors
    COLORS: {
        BACKGROUND: 0x1a0a2e,
        GRID_BG: 0x2a1a3e,
        CELL_EMPTY: 0x3a2a4e,
        UI_PRIMARY: 0xf39c12,
        UI_SECONDARY: 0xe74c3c,
        TEXT_LIGHT: 0xffffff,
        TEXT_DARK: 0x1a0a2e,
        HEALTH_BAR: 0x2ecc71,
        HEALTH_BG: 0x1a1a2e,
        GOLD: 0xffd700,
    },
    
    // Weapons (merge tiers)
    WEAPON_TIERS: [
        { name: 'Wooden Sword', emoji: '🗡️', damage: 1, color: 0x8b4513 },
        { name: 'Iron Sword', emoji: '⚔️', damage: 3, color: 0x708090 },
        { name: 'Steel Blade', emoji: '🔪', damage: 8, color: 0x4682b4 },
        { name: 'Fire Sword', emoji: '🔥', damage: 20, color: 0xff4500 },
        { name: 'Ice Staff', emoji: '❄️', damage: 50, color: 0x00bfff },
        { name: 'Thunder Axe', emoji: '⚡', damage: 120, color: 0xffd700 },
        { name: 'Holy Lance', emoji: '✨', damage: 300, color: 0xffffff },
        { name: 'Dark Scythe', emoji: '🌙', damage: 750, color: 0x9932cc },
        { name: 'Dragon Claw', emoji: '🐉', damage: 1800, color: 0xff1493 },
        { name: 'Cosmic Blade', emoji: '💫', damage: 5000, color: 0x00ffff },
        { name: 'Infinity Edge', emoji: '♾️', damage: 15000, color: 0xff00ff },
    ],
    
    // Game Balance
    BALANCE: {
        BASE_ENEMY_HP: 10,
        ENEMY_HP_SCALE: 1.8,       // HP multiplier per stage
        GOLD_PER_KILL: 5,
        GOLD_SCALE: 1.15,
        BOSS_HP_MULTIPLIER: 10,
        BOSS_GOLD_MULTIPLIER: 5,
        STAGES_PER_BOSS: 10,
        ATTACK_INTERVAL: 1000,     // ms between auto-attacks
        OFFLINE_GOLD_RATE: 0.5,   // Gold per second while offline
        MAX_OFFLINE_HOURS: 8,
    },
    
    // Upgrades
    UPGRADES: {
        START_LEVEL: {
            name: '初期武器レベル',
            baseCost: 100,
            costScale: 2.5,
            maxLevel: 10,
        },
        CRIT_RATE: {
            name: 'クリティカル率',
            baseCost: 200,
            costScale: 3.0,
            maxLevel: 20,
            valuePerLevel: 0.02, // +2% per level
        },
        CRIT_DAMAGE: {
            name: 'クリティカルダメージ',
            baseCost: 300,
            costScale: 2.8,
            maxLevel: 20,
            valuePerLevel: 0.1, // +10% per level
        },
        GOLD_BONUS: {
            name: 'ゴールドボーナス',
            baseCost: 500,
            costScale: 3.5,
            maxLevel: 15,
            valuePerLevel: 0.05, // +5% per level
        },
        OFFLINE_BONUS: {
            name: '放置報酬',
            baseCost: 1000,
            costScale: 4.0,
            maxLevel: 10,
            valuePerLevel: 0.1, // +10% per level
        },
    },
    
    // Animation
    ANIMATION: {
        MERGE_DURATION: 150,
        ATTACK_DURATION: 200,
        DAMAGE_POPUP_DURATION: 800,
        GOLD_POPUP_DURATION: 600,
    },
    
    // Storage Keys
    STORAGE_KEY: 'mergeWarriors_v1',
};

// Freeze config to prevent accidental modification
Object.freeze(CONFIG);
Object.freeze(CONFIG.COLORS);
Object.freeze(CONFIG.BALANCE);
Object.freeze(CONFIG.ANIMATION);
