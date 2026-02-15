/**
 * Ad Manager - Abstracted ad integration
 * Merge Warriors - Ads
 * 
 * Supports: Poki, CrazyGames, standalone (no-op)
 */

class AdManager {
    constructor(game) {
        this.game = game;
        this.platform = 'standalone'; // poki, crazygames, standalone
        this.isReady = false;
        this.isShowingAd = false;
        
        // Audio context reference for muting during ads
        this.audioContext = null;
        
        // Callbacks
        this.onAdStart = null;
        this.onAdEnd = null;
    }
    
    /**
     * Initialize ad system
     */
    async init() {
        // Detect platform
        if (typeof PokiSDK !== 'undefined') {
            this.platform = 'poki';
            await this.initPoki();
        } else if (typeof CrazyGames !== 'undefined') {
            this.platform = 'crazygames';
            await this.initCrazyGames();
        } else {
            this.platform = 'standalone';
            this.isReady = true;
        }
        
        console.log(`Ad platform: ${this.platform}`);
        return this;
    }
    
    /**
     * Initialize Poki SDK
     */
    async initPoki() {
        try {
            await PokiSDK.init();
            this.isReady = true;
            
            // Notify game ready
            PokiSDK.gameLoadingFinished();
        } catch (e) {
            console.error('Poki init failed:', e);
            this.platform = 'standalone';
            this.isReady = true;
        }
    }
    
    /**
     * Initialize CrazyGames SDK
     */
    async initCrazyGames() {
        try {
            await CrazyGames.SDK.init();
            this.isReady = true;
        } catch (e) {
            console.error('CrazyGames init failed:', e);
            this.platform = 'standalone';
            this.isReady = true;
        }
    }
    
    /**
     * Notify gameplay started
     */
    gameplayStart() {
        if (this.platform === 'poki' && typeof PokiSDK !== 'undefined') {
            PokiSDK.gameplayStart();
        } else if (this.platform === 'crazygames' && typeof CrazyGames !== 'undefined') {
            CrazyGames.SDK.game.gameplayStart();
        }
    }
    
    /**
     * Notify gameplay stopped (pause, game over, etc.)
     */
    gameplayStop() {
        if (this.platform === 'poki' && typeof PokiSDK !== 'undefined') {
            PokiSDK.gameplayStop();
        } else if (this.platform === 'crazygames' && typeof CrazyGames !== 'undefined') {
            CrazyGames.SDK.game.gameplayStop();
        }
    }
    
    /**
     * Show commercial break (interstitial)
     */
    async showCommercialBreak(callback) {
        if (!this.isReady || this.isShowingAd) {
            if (callback) callback(false);
            return;
        }
        
        this.beforeAd();
        
        try {
            if (this.platform === 'poki') {
                await PokiSDK.commercialBreak();
                this.afterAd();
                if (callback) callback(true);
            } else if (this.platform === 'crazygames') {
                CrazyGames.SDK.ad.requestAd('midgame', {
                    adFinished: () => {
                        this.afterAd();
                        if (callback) callback(true);
                    },
                    adError: () => {
                        this.afterAd();
                        if (callback) callback(false);
                    },
                });
            } else {
                // Standalone - simulate ad delay
                setTimeout(() => {
                    this.afterAd();
                    if (callback) callback(true);
                }, 500);
            }
        } catch (e) {
            console.error('Commercial break failed:', e);
            this.afterAd();
            if (callback) callback(false);
        }
    }
    
    /**
     * Show rewarded ad
     * @param {string} placement - Placement identifier (offline_double, revive, helper)
     * @param {function} callback - Called with success boolean
     */
    async showRewardedAd(placement, callback) {
        if (!this.isReady || this.isShowingAd) {
            if (callback) callback(false);
            return;
        }
        
        this.beforeAd();
        
        try {
            if (this.platform === 'poki') {
                const success = await PokiSDK.rewardedBreak();
                this.afterAd();
                if (callback) callback(success);
            } else if (this.platform === 'crazygames') {
                CrazyGames.SDK.ad.requestAd('rewarded', {
                    adFinished: () => {
                        this.afterAd();
                        if (callback) callback(true);
                    },
                    adError: () => {
                        this.afterAd();
                        if (callback) callback(false);
                    },
                });
            } else {
                // Standalone - simulate reward
                console.log(`[Ad] Rewarded ad requested: ${placement}`);
                setTimeout(() => {
                    this.afterAd();
                    if (callback) callback(true);
                }, 1000);
            }
        } catch (e) {
            console.error('Rewarded ad failed:', e);
            this.afterAd();
            if (callback) callback(false);
        }
    }
    
    /**
     * Before ad - pause game, mute audio
     */
    beforeAd() {
        this.isShowingAd = true;
        
        // Pause game loop
        this.game.pause();
        
        // Mute audio
        this.muteAudio(true);
        
        // Callback
        if (this.onAdStart) this.onAdStart();
    }
    
    /**
     * After ad - resume game, unmute audio
     */
    afterAd() {
        this.isShowingAd = false;
        
        // Resume game loop
        this.game.resume();
        
        // Unmute audio
        this.muteAudio(false);
        
        // Callback
        if (this.onAdEnd) this.onAdEnd();
    }
    
    /**
     * Mute/unmute audio
     */
    muteAudio(mute) {
        // If using Web Audio API
        if (this.audioContext) {
            if (mute) {
                this.audioContext.suspend();
            } else {
                this.audioContext.resume();
            }
        }
        
        // Also mute any HTML5 audio elements
        document.querySelectorAll('audio, video').forEach(el => {
            el.muted = mute;
        });
    }
    
    /**
     * Check if ads are available
     */
    isAdAvailable() {
        return this.isReady && !this.isShowingAd;
    }
    
    /**
     * Track ad placements for analytics
     */
    trackPlacement(placement, success) {
        console.log(`[Ad] Placement: ${placement}, Success: ${success}`);
        
        // Could send to analytics here
    }
}
