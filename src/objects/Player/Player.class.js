import { Animations } from '../../Animations.class.js';
import { events } from '../../Events.class.js';
import { FrameIndexAnimationPattern } from '../../FrameIndexAnimationPattern.class.js';
import { GameObject } from '../../GameObject.class.js';
import { resources } from '../../Resource.class.js';
import { Sprite } from '../../Sprite.class.js';
import { isWalkable } from '../../utils/collision.js';
import { Vector2 } from '../../Vector2.class.js';
import { Weapon } from '../Weapon.class.js';
import { Enemy } from '../Enemy/Enemy.class.js';
import { STAND, WALK_MONODIRECTIONAL, WALK_OMNIDIRECTIONAL } from './playerAnimation.js';

/**
 * Player character class handling movement, combat, health, and upgrades
 * @extends GameObject
 */
export class Player extends GameObject {
    /**
     * Creates a new Player instance
     * @param {number} x - Initial X position
     * @param {number} y - Initial Y position
     * @param {Object} config - Optional configuration object
     */
    constructor(x, y, config = {}) {
        super({ position: new Vector2(x, y) });

        this._initializeSprites();
        this._initializeHealthSystem();
        this._initializeMovementSystem();
        this._initializeWeaponSystem();
        this._setupEventListeners();
    }

    /**
     * Initializes player sprites and visual components
     * @private
     */
    _initializeSprites() {
        this._createPlayerShadow();
        this._createPlayerBody();
        this._setDimensions();
    }

    /**
     * Creates the player shadow sprite
     * @private
     */
    _createPlayerShadow() {
        const playerShadow = new Sprite({
            resource: resources.images.shadow,
            frameSize: new Vector2(32, 32),
            position: new Vector2(-24, -10 - 24),
            scale: 1.5,
        });
        this.addChild(playerShadow);
    }

    /**
     * Creates the main player body sprite with animations
     * @private
     */
    _createPlayerBody() {
        this.body = new Sprite({
            resource: resources.images.playerSpriteSheet,
            frameSize: new Vector2(48, 48),
            hFrames: 4,
            vFrames: 4,
            frame: 1,
            position: new Vector2(-24, -24),
            animations: new Animations({
                stand: new FrameIndexAnimationPattern(STAND),
                walkMonoDirectional: new FrameIndexAnimationPattern(WALK_MONODIRECTIONAL),
                walkOmniDirectional: new FrameIndexAnimationPattern(WALK_OMNIDIRECTIONAL),
            }),
        });
        this.addChild(this.body);
    }

    /**
     * Sets player dimensions from sprite
     * @private
     */
    _setDimensions() {
        this.width = this.body.frameSize.x;
        this.height = this.body.frameSize.y;
    }

    /**
     * Initializes the health system with default values
     * @private
     */
    _initializeHealthSystem() {
        this.maxHealth = 100;
        this.currentHealth = this.maxHealth;
        this.isDead = false;
        this.invulnerabilityTime = 0;
        this.invulnerabilityDuration = 500;
        this.damageFlashTime = 0;
        this.damageFlashDuration = 400;
    }

    /**
     * Initializes movement system and position tracking
     * @private
     */
    _initializeMovementSystem() {
        this.walkingSpeed = 1.5;
        this.lastXPosition = this.position.x;
        this.lastYPosition = this.position.y;
    }

    /**
     * Initializes the weapon system
     * @private
     */
    _initializeWeaponSystem() {
        this.weapon = new Weapon(this);
        this.addChild(this.weapon);
    }

    /**
     * Sets up event listeners for player interactions
     * @private
     */
    _setupEventListeners() {
        events.on('PLAYER_UPGRADE', this, this.applyUpgrade.bind(this));
        events.on('APPLY_UPGRADE', this, this.applyUpgrade.bind(this));
        events.on('EXPLOSION_DAMAGE', this, this.handleExplosionDamage.bind(this));
    }

    /**
     * Handles player movement based on input
     * @param {GameObject} root - Root game object containing input system
     */
    handleMovement(root) {
        const { input } = root;

        this._processMovementInput(input);
        this._updatePlayerAnimation(input);
    }

    /**
     * Processes movement input and updates position
     * @param {Input} input - Input system instance
     * @private
     */
    _processMovementInput(input) {
        const direction = input.getDirection();
        const nextX = this.position.x + direction.x * this.walkingSpeed;
        const nextY = this.position.y + direction.y * this.walkingSpeed;

        if (this.isPlayerMoveAllowed(nextX, nextY)) {
            this.position.x = nextX;
            this.position.y = nextY;
        }
    }

    /**
     * Updates player animation based on movement
     * @param {Input} input - Input system instance
     * @private
     */
    _updatePlayerAnimation(input) {
        if (input.isMoving()) {
            const animationType = input.isOmniDirection() ? 'walkOmniDirectional' : 'walkMonoDirectional';
            this.body.animations.play(animationType);
        } else {
            this.body.animations.play('stand');
        }
    }

    /**
     * Checks if player movement to position is allowed
     * @param {number} nextX - Target X position
     * @param {number} nextY - Target Y position
     * @returns {boolean} True if movement is allowed
     */
    isPlayerMoveAllowed(nextX, nextY) {
        return isWalkable(nextX, nextY);
    }

    /**
     * Handles item pickup (placeholder method)
     * @param {Object} item - Item data with image and position
     */
    onPickupItem({ image, position }) {}

    /**
     * Main update loop for player logic
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     */
    step(deltaTime, root) {
        if (this.isDead) return;

        this._updateTimers(deltaTime);
        this._processPlayerActions(deltaTime, root);

        // Call super.step() so child objects (like Weapon) execute their step()
        super.step(deltaTime, root);
    }

    /**
     * Updates player timers for invulnerability and damage flash
     * @param {number} deltaTime - Time elapsed since last frame
     * @private
     */
    _updateTimers(deltaTime) {
        if (this.invulnerabilityTime > 0) {
            this.invulnerabilityTime -= deltaTime;
        }
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= deltaTime;
        }
    }

    /**
     * Processes all player actions for the frame
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     * @private
     */
    _processPlayerActions(deltaTime, root) {
        this.handleMovement(root);
        this.checkEnemyCollisions(root);
        this.emitPosition();
    }

    /**
     * Checks for collisions with enemies and handles damage
     * @param {GameObject} root - Root game object containing enemies
     */
    checkEnemyCollisions(root) {
        if (this.invulnerabilityTime > 0 || !this.parent) return;

        const enemies = this._getAliveEnemies();
        this._processEnemyCollisions(enemies);
    }

    /**
     * Gets all alive enemies from the scene
     * @returns {Enemy[]} Array of alive enemies
     * @private
     */
    _getAliveEnemies() {
        return this.parent.children.filter((child) => child instanceof Enemy && !child.isDead);
    }

    /**
     * Processes collisions with enemies
     * @param {Enemy[]} enemies - Array of enemies to check
     * @private
     */
    _processEnemyCollisions(enemies) {
        for (const enemy of enemies) {
            if (this._isCollidingWithEnemy(enemy)) {
                this.takeDamage(10);
                break; // Only take damage from one enemy per frame
            }
        }
    }

    /**
     * Checks if player is colliding with specific enemy
     * @param {Enemy} enemy - Enemy to check collision with
     * @returns {boolean} True if colliding
     * @private
     */
    _isCollidingWithEnemy(enemy) {
        const distance = Vector2.distance(this.position, enemy.position);
        const collisionDistance = 20;
        return distance < collisionDistance;
    }

    /**
     * Handles taking damage from enemies or explosions
     * @param {number} amount - Amount of damage to take
     */
    takeDamage(amount) {
        if (this.invulnerabilityTime > 0 || this.isDead) return;

        this._applyDamage(amount);
        this._activateInvulnerability();
        this._emitHealthChangeEvent();
        this._checkForDeath();
    }

    /**
     * Applies damage to player health
     * @param {number} amount - Damage amount
     * @private
     */
    _applyDamage(amount) {
        this.currentHealth -= amount;
    }

    /**
     * Activates invulnerability and damage flash effects
     * @private
     */
    _activateInvulnerability() {
        this.invulnerabilityTime = this.invulnerabilityDuration;
        this.damageFlashTime = this.damageFlashDuration;
    }

    /**
     * Emits health change event for UI updates
     * @private
     */
    _emitHealthChangeEvent() {
        events.emit('PLAYER_HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            healthPercentage: this.currentHealth / this.maxHealth,
        });
    }

    /**
     * Checks if player should die and handles death
     * @private
     */
    _checkForDeath() {
        if (this.currentHealth <= 0) {
            this.die();
        }
    }

    /**
     * Heals the player by specified amount
     * @param {number} amount - Amount of health to restore
     */
    heal(amount) {
        if (this.isDead) return;

        const oldHealth = this.currentHealth;
        this._applyHealing(amount);

        if (this._hasHealthChanged(oldHealth)) {
            this._emitHealthChangeEvent();
        }
    }

    /**
     * Applies healing to player health
     * @param {number} amount - Healing amount
     * @private
     */
    _applyHealing(amount) {
        this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
    }

    /**
     * Checks if health has changed after healing
     * @param {number} oldHealth - Previous health value
     * @returns {boolean} True if health changed
     * @private
     */
    _hasHealthChanged(oldHealth) {
        return this.currentHealth !== oldHealth;
    }

    /**
     * Handles player death and emits death event
     */
    die() {
        this.isDead = true;
        events.emit('PLAYER_DIED');
    }

    /**
     * Renders the player with visual effects and health bar
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X offset for rendering
     * @param {number} y - Y offset for rendering
     */
    draw(ctx, x, y) {
        ctx.save();
        this._applyVisualEffects(ctx);
        super.draw(ctx, x, y);
        ctx.restore();

        this._drawHealthBar(ctx, x + this.position.x, y + this.position.y);
    }

    /**
     * Applies visual effects like invulnerability flicker and damage flash
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @private
     */
    _applyVisualEffects(ctx) {
        this._applyInvulnerabilityEffect(ctx);
        this._applyDamageFlashEffect(ctx);
    }

    /**
     * Applies invulnerability flicker effect
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @private
     */
    _applyInvulnerabilityEffect(ctx) {
        if (this.invulnerabilityTime > 0) {
            const flickerSpeed = 100;
            const isVisible = Math.floor(Date.now() / flickerSpeed) % 2 === 0;
            if (!isVisible) {
                ctx.globalAlpha = 0.5;
            }
        }
    }

    /**
     * Applies red damage flash effect
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @private
     */
    _applyDamageFlashEffect(ctx) {
        if (this.damageFlashTime > 0) {
            ctx.filter = 'hue-rotate(0deg) saturate(2) brightness(1.2) sepia(1) hue-rotate(340deg)';
        }
    }

    /**
     * Draws the player's health bar above the character
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position for health bar
     * @param {number} y - Y position for health bar
     * @private
     */
    _drawHealthBar(ctx, x, y) {
        ctx.save();
        this._drawHealthBarBackground(ctx, x, y);
        this._drawHealthBarForeground(ctx, x, y);
        this._drawHealthBarBorder(ctx, x, y);
        ctx.restore();
    }

    /**
     * Draws health bar background
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawHealthBarBackground(ctx, x, y) {
        const { barWidth, barHeight, barY } = this._getHealthBarDimensions(y);
        ctx.fillStyle = '#AA0000';
        ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);
    }

    /**
     * Draws health bar foreground (current health)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawHealthBarForeground(ctx, x, y) {
        const { barWidth, barHeight, barY } = this._getHealthBarDimensions(y);
        const healthPercentage = this.currentHealth / this.maxHealth;

        ctx.fillStyle = '#00FF00';
        ctx.fillRect(x - barWidth / 2, barY, barWidth * healthPercentage, barHeight);
    }

    /**
     * Draws health bar border
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawHealthBarBorder(ctx, x, y) {
        const { barWidth, barHeight, barY } = this._getHealthBarDimensions(y);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - barWidth / 2, barY, barWidth, barHeight);
    }

    /**
     * Gets health bar dimensions and position
     * @param {number} y - Base Y position
     * @returns {Object} Health bar dimensions
     * @private
     */
    _getHealthBarDimensions(y) {
        return {
            barWidth: 40,
            barHeight: 6,
            barY: y - 35,
        };
    }

    /**
     * Emits player position if it has changed since last frame
     */
    emitPosition() {
        if (this._hasPositionChanged()) {
            this._updateLastPosition();
            events.emit('PLAYER_POSITION', this.position);
        }
    }

    /**
     * Checks if player position has changed
     * @returns {boolean} True if position changed
     * @private
     */
    _hasPositionChanged() {
        return this.lastXPosition !== this.position.x || this.lastYPosition !== this.position.y;
    }

    /**
     * Updates stored last position values
     * @private
     */
    _updateLastPosition() {
        this.lastXPosition = this.position.x;
        this.lastYPosition = this.position.y;
    }

    /**
     * Applies upgrade effects to the player
     * @param {Object} upgradeData - Upgrade data with type and value
     */
    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'moveSpeed':
                this._applyMoveSpeedUpgrade(upgradeData.value);
                break;
            case 'maxHealth':
                this._applyMaxHealthUpgrade(upgradeData.value);
                break;
            case 'heal':
                this._applyHealUpgrade(upgradeData.value);
                break;
        }
    }

    /**
     * Applies movement speed upgrade
     * @param {number} value - Speed increase value
     * @private
     */
    _applyMoveSpeedUpgrade(value) {
        this.walkingSpeed += value;
    }

    /**
     * Applies max health upgrade and heals by the same amount
     * @param {number} value - Max health increase value
     * @private
     */
    _applyMaxHealthUpgrade(value) {
        this.maxHealth += value;
        this.heal(value);
    }

    /**
     * Applies percentage-based healing upgrade
     * @param {number} value - Heal percentage (0.0 to 1.0)
     * @private
     */
    _applyHealUpgrade(value) {
        const healAmount = Math.floor(this.maxHealth * value);
        this.heal(healAmount);
    }

    /**
     * Handles damage from explosions
     * @param {Object} explosionData - Explosion data containing damage value
     */
    handleExplosionDamage(explosionData) {
        this.takeDamage(explosionData.damage);
    }
}
