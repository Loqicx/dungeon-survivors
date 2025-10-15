import { Animations } from '../../Animations.class.js';
import { events } from '../../Events.class.js';
import { FrameIndexAnimationPattern } from '../../FrameIndexAnimationPattern.class.js';
import { GameObject } from '../../GameObject.class.js';
import { soundManager } from '../../SoundManager.class.js';
import { Sprite } from '../../Sprite.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { Player } from '../Player/Player.class.js';
import { WALK, DIE } from './enemyAnimation.js';

/**
 * Base enemy class handling AI movement, combat, and death animations
 * @extends GameObject
 */
export class Enemy extends GameObject {
    /**
     * Creates a new Enemy instance
     * @param {number} x - Initial X position
     * @param {number} y - Initial Y position
     * @param {Object} spritesheets - Enemy sprite resources {walkFront, walkBack, dieFront, dieBack}
     */
    constructor(x, y, spritesheets) {
        super({ position: new Vector2(x, y) });

        this._initializeEnemyProperties(spritesheets);
        this._initializeHealthSystem();
        this._initializeSprite();
    }

    /**
     * Initializes basic enemy properties
     * @param {Object} spritesheets - Enemy sprite resources
     * @private
     */
    _initializeEnemyProperties(spritesheets) {
        this.spritesheets = spritesheets;
        this.currentAnimation = 'walkFront';
        this.flipX = false;
        this.speed = 1.2;
        this.player = null;
    }

    /**
     * Initializes the health system with default values
     * @private
     */
    _initializeHealthSystem() {
        this.maxHealth = 30;
        this.health = this.maxHealth;
        this.isDead = false;
        this.isPlayingDeathAnimation = false;
        this.xpValue = 10;
    }

    /**
     * Initializes the enemy sprite with animations
     * @private
     */
    _initializeSprite() {
        this.sprite = new Sprite({
            resource: this.spritesheets[this.currentAnimation],
            frameSize: new Vector2(48, 48),
            hFrames: 6,
            vFrames: 1,
            frame: 1,
            position: new Vector2(-24, -24),
            animations: new Animations({
                enemyWalk: new FrameIndexAnimationPattern(WALK),
                enemyDie: new FrameIndexAnimationPattern(DIE),
            }),
            scale: 1,
        });
        this.addChild(this.sprite);
    }

    /**
     * Finds and stores reference to the player in the scene
     */
    findPlayer() {
        if (!this.parent) return;

        this.player = this.parent.children.find((child) => child instanceof Player);
    }

    /**
     * Handles enemy movement towards the player
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     */
    handleMovement(deltaTime, root) {
        if (!this.player) return;

        const direction = this._calculateDirectionToPlayer();
        this._moveTowardsPlayer(direction);
        this._updateVisualState(direction);
    }

    /**
     * Calculates normalized direction vector towards player
     * @returns {Vector2} Normalized direction vector
     * @private
     */
    _calculateDirectionToPlayer() {
        const dir = new Vector2(this.player.position.x - this.position.x, this.player.position.y - this.position.y);

        const distance = Math.sqrt(dir.x * dir.x + dir.y * dir.y);

        if (distance > 1) {
            dir.x /= distance;
            dir.y /= distance;
        }

        return dir;
    }

    /**
     * Moves enemy towards player using calculated direction
     * @param {Vector2} direction - Movement direction vector
     * @private
     */
    _moveTowardsPlayer(direction) {
        this.position.x += direction.x * this.speed;
        this.position.y += direction.y * this.speed;
    }

    /**
     * Updates enemy visual state based on movement direction
     * @param {Vector2} direction - Movement direction vector
     * @private
     */
    _updateVisualState(direction) {
        this.flipX = direction.x < 0;
        this.currentAnimation = direction.y < 0 ? 'walkBack' : 'walkFront';
        this.sprite.resource = this.spritesheets[this.currentAnimation];
    }

    /**
     * Main update loop for enemy logic
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     */
    step(deltaTime, root) {
        if (this.isDead) return;

        this._ensurePlayerReference();
        this._updateEnemyBehavior(deltaTime, root);
    }

    /**
     * Ensures enemy has a reference to the player
     * @private
     */
    _ensurePlayerReference() {
        if (!this.player) {
            this.findPlayer();
        }
    }

    /**
     * Updates enemy behavior when not playing death animation
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     * @private
     */
    _updateEnemyBehavior(deltaTime, root) {
        if (!this.isPlayingDeathAnimation) {
            this.handleMovement(deltaTime, root);
            this.sprite.animations.play('enemyWalk');
        }
    }

    /**
     * Handles taking damage and checks for death
     * @param {number} damage - Amount of damage to take
     */
    takeDamage(damage) {
        if (this.isDead) return;

        this._applyDamage(damage);
        this._checkForDeath();
    }

    /**
     * Applies damage to enemy health
     * @param {number} damage - Damage amount
     * @private
     */
    _applyDamage(damage) {
        this.health -= damage;
    }

    /**
     * Checks if enemy should die and handles death
     * @private
     */
    _checkForDeath() {
        if (this.health <= 0) {
            this.die();
        }
    }

    /**
     * Handles enemy death with animation and cleanup
     */
    die() {
        if (this.isDead || this.isPlayingDeathAnimation) return;

        this._initiateDeathSequence();
        this._setupDeathAnimation();
        this._emitDeathEvent();
        this._scheduleDestruction();
    }

    /**
     * Initiates the death sequence
     * @private
     */
    _initiateDeathSequence() {
        this.isDead = true;
        this.isPlayingDeathAnimation = true;
        soundManager.play('enemyDie', 0.6);
    }

    /**
     * Sets up death animation sprite and plays animation
     * @private
     */
    _setupDeathAnimation() {
        const deathSprite = this.flipX ? 'dieBack' : 'dieFront';

        if (this.spritesheets[deathSprite]) {
            this._configureDeathSprite(deathSprite);
            this.sprite.animations.play('enemyDie');
        }
    }

    /**
     * Configures sprite for death animation
     * @param {string} deathSprite - Death sprite name
     * @private
     */
    _configureDeathSprite(deathSprite) {
        this.sprite.resource = this.spritesheets[deathSprite];
        this.sprite.hFrames = 4;
        this.sprite.resetFrameMap();
        this.sprite.createFrameMap();
    }

    /**
     * Emits death event for XP system
     * @private
     */
    _emitDeathEvent() {
        events.emit('ENEMY_DIED', {
            xpValue: this.xpValue,
            position: this.position.duplicate(),
        });
    }

    /**
     * Schedules enemy destruction after animation
     * @private
     */
    _scheduleDestruction() {
        setTimeout(() => {
            this.destroy();
        }, 500);
    }

    /**
     * Renders the enemy and health bar when damaged
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X offset for rendering
     * @param {number} y - Y offset for rendering
     */
    draw(ctx, x, y) {
        super.draw(ctx, x, y);

        if (this._shouldDrawHealthBar()) {
            this._drawHealthBar(ctx, x + this.position.x, y + this.position.y);
        }
    }

    /**
     * Checks if health bar should be drawn
     * @returns {boolean} True if health bar should be visible
     * @private
     */
    _shouldDrawHealthBar() {
        return this.health < this.maxHealth && !this.isDead;
    }

    /**
     * Draws the enemy health bar above the sprite
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position for health bar
     * @param {number} y - Y position for health bar
     * @private
     */
    _drawHealthBar(ctx, x, y) {
        const { barWidth, barHeight, barY } = this._getHealthBarDimensions(y);

        this._drawHealthBarBackground(ctx, x, barY, barWidth, barHeight);
        this._drawHealthBarForeground(ctx, x, barY, barWidth, barHeight);
        this._drawHealthBarBorder(ctx, x, barY, barWidth, barHeight);
    }

    /**
     * Gets health bar dimensions and position
     * @param {number} y - Base Y position
     * @returns {Object} Health bar dimensions
     * @private
     */
    _getHealthBarDimensions(y) {
        return {
            barWidth: 32,
            barHeight: 4,
            barY: y - 30,
        };
    }

    /**
     * Draws health bar background (red)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} barY - Y position
     * @param {number} barWidth - Bar width
     * @param {number} barHeight - Bar height
     * @private
     */
    _drawHealthBarBackground(ctx, x, barY, barWidth, barHeight) {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);
    }

    /**
     * Draws health bar foreground (green)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} barY - Y position
     * @param {number} barWidth - Bar width
     * @param {number} barHeight - Bar height
     * @private
     */
    _drawHealthBarForeground(ctx, x, barY, barWidth, barHeight) {
        const healthPercentage = this.health / this.maxHealth;
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(x - barWidth / 2, barY, barWidth * healthPercentage, barHeight);
    }

    /**
     * Draws health bar border (black)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position
     * @param {number} barY - Y position
     * @param {number} barWidth - Bar width
     * @param {number} barHeight - Bar height
     * @private
     */
    _drawHealthBarBorder(ctx, x, barY, barWidth, barHeight) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - barWidth / 2, barY, barWidth, barHeight);
    }
}
