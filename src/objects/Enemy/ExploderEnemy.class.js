import { Enemy } from './Enemy.class.js';
import { events } from '../../Events.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { soundManager } from '../../SoundManager.class.js';

/**
 * Enemy that explodes on contact with player
 * @extends Enemy
 */
export class ExploderEnemy extends Enemy {
    /**
     * Creates a new exploder enemy
     * @param {number} x - Initial X position
     * @param {number} y - Initial Y position
     * @param {Object} spritesheets - Enemy sprite sheets
     */
    constructor(x, y, spritesheets) {
        super(x, y, spritesheets);

        this._initializeExploderStats();
        this._initializeExplosionProperties();
    }

    /**
     * Initializes exploder-specific stats
     * @private
     */
    _initializeExploderStats() {
        this.speed = 2.0; // Faster than normal enemy (1.2)
        this.maxHealth = 20; // Less health than normal (30)
        this.health = this.maxHealth;
        this.xpValue = 20; // More XP for the risk
    }

    /**
     * Initializes explosion mechanics
     * @private
     */
    _initializeExplosionProperties() {
        this.explosionDamage = 30;
        this.explosionRadius = 50;
        this.hasExploded = false;
    }

    /**
     * Updates exploder enemy state each frame
     * @param {number} deltaTime - Time since last frame
     * @param {Object} root - Root game object
     */
    stepEntry(deltaTime, root) {
        if (this.isDead || this.isPlayingDeathAnimation) {
            super.stepEntry(deltaTime, root);
            return;
        }

        this._findPlayerIfNeeded();
        super.stepEntry(deltaTime, root);
        this.checkPlayerCollision();
    }

    /**
     * Finds player reference if not set
     * @private
     */
    _findPlayerIfNeeded() {
        if (!this.player && this.parent) {
            this.player = this._locatePlayer();
        }
    }

    /**
     * Locates player in parent's children
     * @returns {Object|undefined} Player object if found
     * @private
     */
    _locatePlayer() {
        return this.parent.children.find((child) => child.constructor.name === 'Player');
    }

    /**
     * Checks for collision with player to trigger explosion
     */
    checkPlayerCollision() {
        if (!this.player || this.hasExploded) return;

        if (this._isPlayerInContactRange()) {
            this.explode();
        }
    }

    /**
     * Checks if player is within explosion contact range
     * @returns {boolean} True if player is close enough
     * @private
     */
    _isPlayerInContactRange() {
        const distance = this._calculateDistanceToPlayer();
        return distance <= 30; // Close contact range
    }

    /**
     * Calculates distance to player
     * @returns {number} Distance to player
     * @private
     */
    _calculateDistanceToPlayer() {
        return Math.sqrt(
            Math.pow(this.position.x - this.player.position.x, 2) +
                Math.pow(this.position.y - this.player.position.y, 2)
        );
    }

    /**
     * Explodes the enemy, damaging nearby players
     */
    explode() {
        if (this.hasExploded) return;

        this.hasExploded = true;
        this._damagePlayerInRange();
        this._playExplosionEffects();
        this.die(true);
    }

    /**
     * Damages player if within explosion radius
     * @private
     */
    _damagePlayerInRange() {
        const distanceToPlayer = this._calculateDistanceToPlayer();

        if (distanceToPlayer <= this.explosionRadius) {
            this._emitExplosionDamage();
        }
    }

    /**
     * Emits explosion damage event
     * @private
     */
    _emitExplosionDamage() {
        events.emit('EXPLOSION_DAMAGE', {
            damage: this.explosionDamage,
            position: this.position,
        });
    }

    /**
     * Plays explosion sound effects
     * @private
     */
    _playExplosionEffects() {
        soundManager.play('enemyDie', 0.6);
    }

    /**
     * Takes damage from weapons and dies normally
     * @param {number} damage - Amount of damage taken
     */
    takeDamage(damage) {
        if (this.isDead || this.hasExploded) return;

        this._reduceHealth(damage);
        this._checkForDeath();
    }

    /**
     * Reduces enemy health by damage amount
     * @param {number} damage - Damage amount
     * @private
     */
    _reduceHealth(damage) {
        this.health -= damage;
    }

    /**
     * Checks if enemy should die from damage
     * @private
     */
    _checkForDeath() {
        if (this.health <= 0) {
            this.die(); // Normal death, no explosion
        }
    }

    /**
     * Handles enemy death with optional explosion state
     * @param {boolean} exploded - Whether enemy died from explosion
     */
    die(exploded = false) {
        if (this.isDead) return;

        this._setDeathState();
        this._handleXpReward(exploded);
        this._emitDeathEvent();
        this._playDeathAnimation();
        this._scheduleDestruction();
    }

    /**
     * Sets enemy to dead state
     * @private
     */
    _setDeathState() {
        this.isDead = true;
        this.isPlayingDeathAnimation = true;
    }

    /**
     * Handles XP reward for killing enemy
     * @param {boolean} exploded - Whether enemy died from explosion
     * @private
     */
    _handleXpReward(exploded) {
        if (!exploded) {
            events.emit('XP_GAINED', { amount: this.xpValue });
        }
    }

    /**
     * Emits enemy death event for other systems
     * @private
     */
    _emitDeathEvent() {
        events.emit('ENEMY_DIED', {
            position: this.position,
            type: 'exploder',
        });
    }

    /**
     * Plays death animation
     * @private
     */
    _playDeathAnimation() {
        const direction = this.flipX ? 'dieBack' : 'dieFront';
        if (this.spritesheets[direction]) {
            this._setupDeathSprite(direction);
        }
    }

    /**
     * Sets up death sprite and animation
     * @param {string} direction - Death direction
     * @private
     */
    _setupDeathSprite(direction) {
        this.sprite.resource = this.spritesheets[direction];
        this.sprite.hFrames = 4;
        this.sprite.resetFrameMap();
        this.sprite.createFrameMap();
        this.sprite.animations.play('enemyDie');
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
}
