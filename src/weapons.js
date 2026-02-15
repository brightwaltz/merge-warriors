/**
 * Weapon System - Extended weapon functionality
 * Merge Warriors - Weapons
 * 
 * Weapon tiers are defined in CONFIG.WEAPON_TIERS
 * This file provides helper functions for weapon management
 */

const Weapons = {
    /**
     * Get weapon by tier
     */
    getWeapon(tier) {
        return CONFIG.WEAPON_TIERS[tier] || CONFIG.WEAPON_TIERS[0];
    },
    
    /**
     * Get weapon damage
     */
    getDamage(tier) {
        const weapon = this.getWeapon(tier);
        return weapon.damage;
    },
    
    /**
     * Get weapon name
     */
    getName(tier) {
        const weapon = this.getWeapon(tier);
        return weapon.name;
    },
    
    /**
     * Get weapon emoji
     */
    getEmoji(tier) {
        const weapon = this.getWeapon(tier);
        return weapon.emoji;
    },
    
    /**
     * Get weapon color
     */
    getColor(tier) {
        const weapon = this.getWeapon(tier);
        return weapon.color;
    },
    
    /**
     * Get total number of weapon tiers
     */
    getTierCount() {
        return CONFIG.WEAPON_TIERS.length;
    },
    
    /**
     * Check if tier is max
     */
    isMaxTier(tier) {
        return tier >= CONFIG.WEAPON_TIERS.length - 1;
    },
    
    /**
     * Get cumulative damage for merging to target tier
     * (How much damage would you get if you merged all the way up)
     */
    getCumulativeDamage(tier) {
        let total = 0;
        for (let i = 0; i <= tier; i++) {
            total += CONFIG.WEAPON_TIERS[i].damage;
        }
        return total;
    },
    
    /**
     * Get required merges to reach tier
     */
    getRequiredMerges(tier) {
        // Each tier requires 2^tier base weapons
        return Math.pow(2, tier) - 1;
    },
};
