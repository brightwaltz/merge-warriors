/**
 * Grid System - 4x4 Merge Puzzle
 * Merge Warriors - Grid
 */

class Grid {
    constructor(game) {
        this.game = game;
        this.size = CONFIG.GRID_SIZE;
        this.cellSize = CONFIG.GRID_CELL_SIZE;
        this.padding = CONFIG.GRID_PADDING;
        
        // Grid state: -1 = empty, 0+ = weapon tier
        this.cells = [];
        for (let i = 0; i < this.size; i++) {
            this.cells[i] = [];
            for (let j = 0; j < this.size; j++) {
                this.cells[i][j] = -1;
            }
        }
        
        // Visual container
        this.container = new PIXI.Container();
        this.cellSprites = [];
        this.weaponSprites = [];
        
        // Drag state
        this.dragging = false;
        this.dragSprite = null;
        this.dragStartCell = null;
        this.dragOffset = { x: 0, y: 0 };
        
        this.init();
    }
    
    init() {
        const gridWidth = this.size * this.cellSize + (this.size - 1) * this.padding;
        const gridHeight = gridWidth;
        
        // Center grid horizontally
        this.container.x = (CONFIG.GAME_WIDTH - gridWidth) / 2;
        this.container.y = CONFIG.GRID_OFFSET_Y;
        
        // Background
        const bg = new PIXI.Graphics();
        bg.beginFill(CONFIG.COLORS.GRID_BG, 0.8);
        bg.drawRoundedRect(-20, -20, gridWidth + 40, gridHeight + 40, 20);
        bg.endFill();
        this.container.addChild(bg);
        
        // Create cell backgrounds
        for (let row = 0; row < this.size; row++) {
            this.cellSprites[row] = [];
            this.weaponSprites[row] = [];
            
            for (let col = 0; col < this.size; col++) {
                const x = col * (this.cellSize + this.padding);
                const y = row * (this.cellSize + this.padding);
                
                // Cell background
                const cell = new PIXI.Sprite(Assets.textures.cell);
                cell.x = x;
                cell.y = y;
                cell.width = this.cellSize;
                cell.height = this.cellSize;
                this.container.addChild(cell);
                this.cellSprites[row][col] = cell;
                
                // Weapon sprite (created when needed)
                this.weaponSprites[row][col] = null;
            }
        }
        
        // Setup drag/drop interaction
        this.container.interactive = true;
        this.container.on('pointerdown', this.onPointerDown.bind(this));
        this.container.on('pointermove', this.onPointerMove.bind(this));
        this.container.on('pointerup', this.onPointerUp.bind(this));
        this.container.on('pointerupoutside', this.onPointerUp.bind(this));
    }
    
    /**
     * Get cell from pixel position
     */
    getCellFromPosition(x, y) {
        const col = Math.floor(x / (this.cellSize + this.padding));
        const row = Math.floor(y / (this.cellSize + this.padding));
        
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            return { row, col };
        }
        return null;
    }
    
    /**
     * Pointer down - start drag
     */
    onPointerDown(event) {
        const localPos = this.container.toLocal(event.global);
        const cell = this.getCellFromPosition(localPos.x, localPos.y);
        
        if (cell && this.cells[cell.row][cell.col] >= 0) {
            this.dragging = true;
            this.dragStartCell = cell;
            
            // Create drag sprite
            const tier = this.cells[cell.row][cell.col];
            this.dragSprite = new PIXI.Sprite(Assets.getWeaponTexture(tier));
            this.dragSprite.anchor.set(0.5);
            this.dragSprite.width = this.cellSize * 0.8;
            this.dragSprite.height = this.cellSize * 0.8;
            this.dragSprite.alpha = 0.8;
            
            const cellCenterX = cell.col * (this.cellSize + this.padding) + this.cellSize / 2;
            const cellCenterY = cell.row * (this.cellSize + this.padding) + this.cellSize / 2;
            
            this.dragSprite.x = localPos.x;
            this.dragSprite.y = localPos.y;
            
            this.container.addChild(this.dragSprite);
            
            // Hide original
            if (this.weaponSprites[cell.row][cell.col]) {
                this.weaponSprites[cell.row][cell.col].alpha = 0.3;
            }
            
            // Highlight valid targets
            this.highlightMergeTargets(tier);
        }
    }
    
    /**
     * Pointer move - update drag
     */
    onPointerMove(event) {
        if (this.dragging && this.dragSprite) {
            const localPos = this.container.toLocal(event.global);
            this.dragSprite.x = localPos.x;
            this.dragSprite.y = localPos.y;
        }
    }
    
    /**
     * Pointer up - end drag
     */
    onPointerUp(event) {
        if (!this.dragging) return;
        
        const localPos = this.container.toLocal(event.global);
        const targetCell = this.getCellFromPosition(localPos.x, localPos.y);
        
        if (targetCell && this.dragStartCell) {
            const startRow = this.dragStartCell.row;
            const startCol = this.dragStartCell.col;
            const targetRow = targetCell.row;
            const targetCol = targetCell.col;
            
            // Check if valid merge or move
            if (startRow !== targetRow || startCol !== targetCol) {
                const sourceTier = this.cells[startRow][startCol];
                const targetTier = this.cells[targetRow][targetCol];
                
                if (targetTier === sourceTier && sourceTier < CONFIG.WEAPON_TIERS.length - 1) {
                    // Merge!
                    this.merge(startRow, startCol, targetRow, targetCol);
                } else if (targetTier === -1) {
                    // Move to empty cell
                    this.move(startRow, startCol, targetRow, targetCol);
                }
            }
        }
        
        // Cleanup
        if (this.dragSprite) {
            this.container.removeChild(this.dragSprite);
            this.dragSprite = null;
        }
        
        if (this.dragStartCell && this.weaponSprites[this.dragStartCell.row][this.dragStartCell.col]) {
            this.weaponSprites[this.dragStartCell.row][this.dragStartCell.col].alpha = 1;
        }
        
        this.clearHighlights();
        this.dragging = false;
        this.dragStartCell = null;
    }
    
    /**
     * Highlight cells that can merge with dragged weapon
     */
    highlightMergeTargets(tier) {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col] === tier) {
                    this.cellSprites[row][col].texture = Assets.textures.cellHighlight;
                }
            }
        }
    }
    
    /**
     * Clear highlights
     */
    clearHighlights() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                this.cellSprites[row][col].texture = Assets.textures.cell;
            }
        }
    }
    
    /**
     * Merge two weapons
     */
    merge(fromRow, fromCol, toRow, toCol) {
        const newTier = this.cells[fromRow][fromCol] + 1;
        
        // Clear source
        this.cells[fromRow][fromCol] = -1;
        this.removeWeaponSprite(fromRow, fromCol);
        
        // Upgrade target
        this.cells[toRow][toCol] = newTier;
        this.removeWeaponSprite(toRow, toCol);
        this.createWeaponSprite(toRow, toCol, newTier);
        
        // Animate merge
        this.animateMerge(toRow, toCol);
        
        // Notify game
        this.game.onWeaponMerged(newTier);
        
        // Update battle damage
        this.game.battle.updateTotalDamage();
    }
    
    /**
     * Move weapon to empty cell
     */
    move(fromRow, fromCol, toRow, toCol) {
        const tier = this.cells[fromRow][fromCol];
        
        this.cells[fromRow][fromCol] = -1;
        this.cells[toRow][toCol] = tier;
        
        // Update sprite
        this.removeWeaponSprite(fromRow, fromCol);
        this.createWeaponSprite(toRow, toCol, tier);
    }
    
    /**
     * Spawn a new weapon at random empty cell
     */
    spawnWeapon(tier = 0) {
        const emptyCells = [];
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col] === -1) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length === 0) return false;
        
        const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        this.cells[cell.row][cell.col] = tier;
        this.createWeaponSprite(cell.row, cell.col, tier);
        this.animateSpawn(cell.row, cell.col);
        
        return true;
    }
    
    /**
     * Create weapon sprite
     */
    createWeaponSprite(row, col, tier) {
        const sprite = new PIXI.Sprite(Assets.getWeaponTexture(tier));
        sprite.anchor.set(0.5);
        
        const x = col * (this.cellSize + this.padding) + this.cellSize / 2;
        const y = row * (this.cellSize + this.padding) + this.cellSize / 2;
        
        sprite.x = x;
        sprite.y = y;
        sprite.width = this.cellSize * 0.7;
        sprite.height = this.cellSize * 0.7;
        
        // Add tier label
        const weapon = CONFIG.WEAPON_TIERS[tier];
        const label = new PIXI.Text(weapon.emoji, {
            fontSize: 32,
            fill: 0xffffff,
        });
        label.anchor.set(0.5);
        label.y = -5;
        sprite.addChild(label);
        
        this.container.addChild(sprite);
        this.weaponSprites[row][col] = sprite;
    }
    
    /**
     * Remove weapon sprite
     */
    removeWeaponSprite(row, col) {
        if (this.weaponSprites[row][col]) {
            this.container.removeChild(this.weaponSprites[row][col]);
            this.weaponSprites[row][col] = null;
        }
    }
    
    /**
     * Animate spawn
     */
    animateSpawn(row, col) {
        const sprite = this.weaponSprites[row][col];
        if (!sprite) return;
        
        sprite.scale.set(0);
        
        const duration = CONFIG.ANIMATION.MERGE_DURATION;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const scale = Utils.easeOutBounce(progress) * 0.7;
            
            sprite.scale.set(scale);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    /**
     * Animate merge
     */
    animateMerge(row, col) {
        const sprite = this.weaponSprites[row][col];
        if (!sprite) return;
        
        sprite.scale.set(0.3);
        
        const duration = CONFIG.ANIMATION.MERGE_DURATION;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const scale = Utils.easeOutBounce(progress) * 0.7;
            
            sprite.scale.set(scale);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    /**
     * Get total damage from all weapons on grid
     */
    getTotalDamage() {
        let total = 0;
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const tier = this.cells[row][col];
                if (tier >= 0) {
                    total += CONFIG.WEAPON_TIERS[tier].damage;
                }
            }
        }
        
        return total;
    }
    
    /**
     * Get highest tier on grid
     */
    getHighestTier() {
        let highest = -1;
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col] > highest) {
                    highest = this.cells[row][col];
                }
            }
        }
        
        return highest;
    }
    
    /**
     * Check if grid is full
     */
    isFull() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.cells[row][col] === -1) {
                    return false;
                }
            }
        }
        return true;
    }
    
    /**
     * Serialize grid state for saving
     */
    serialize() {
        return this.cells.map(row => [...row]);
    }
    
    /**
     * Load grid state
     */
    deserialize(data) {
        // Clear current grid
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                this.removeWeaponSprite(row, col);
                this.cells[row][col] = -1;
            }
        }
        
        // Load saved state
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const tier = data[row]?.[col] ?? -1;
                this.cells[row][col] = tier;
                if (tier >= 0) {
                    this.createWeaponSprite(row, col, tier);
                }
            }
        }
    }
}
