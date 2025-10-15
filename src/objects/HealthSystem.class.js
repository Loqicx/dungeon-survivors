import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

/**
 * Health management system for game entities
 * @extends GameObject
 */
export class HealthSystem extends GameObject {
    /**
     * Creates a health system instance
     * @param {number} [maxHealth=100] - Maximum health value
     */
    constructor(maxHealth = 100) {
        super({ position: new Vector2(0, 0) });

        this._initializeHealthProperties(maxHealth);
        this._setupEventListeners();
    }

    /**
     * Initializes health-related properties
     * @param {number} maxHealth - Maximum health value
     * @private
     */
    _initializeHealthProperties(maxHealth) {
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }

    /**
     * Sets up event listeners for health upgrades
     * @private
     */
    _setupEventListeners() {
        events.on('HEALTH_UPGRADE', this, this.applyUpgrade.bind(this));
    }

    /**
     * Applies damage to the health system
     * @param {number} amount - Amount of damage to apply
     */
    takeDamage(amount) {
        this._applyDamage(amount);
        this._emitHealthChangedEvent();
        this._checkDeathCondition();
    }

    /**
     * Applies damage amount to current health
     * @param {number} amount - Damage amount
     * @private
     */
    _applyDamage(amount) {
        this.currentHealth = Math.max(0, this.currentHealth - amount);
    }

    /**
     * Checks if entity should die and emits death event
     * @private
     */
    _checkDeathCondition() {
        if (this.currentHealth <= 0) {
            events.emit('PLAYER_DIED');
        }
    }

    /**
     * Heals the entity by specified amount
     * @param {number} amount - Amount of healing to apply
     */
    heal(amount) {
        this._applyHealing(amount);
        this._emitHealthChangedEvent();
    }

    /**
     * Applies healing amount to current health
     * @param {number} amount - Healing amount
     * @private
     */
    _applyHealing(amount) {
        this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
    }

    /**
     * Emits health changed event with current state
     * @private
     */
    _emitHealthChangedEvent() {
        events.emit('HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            percentage: this.currentHealth / this.maxHealth,
        });
    }

    /**
     * Applies health-related upgrades
     * @param {Object} upgradeData - Upgrade configuration
     * @param {string} upgradeData.type - Type of upgrade (maxHealth, heal)
     * @param {number} upgradeData.value - Upgrade value
     */
    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'maxHealth':
                this._applyMaxHealthUpgrade(upgradeData.value);
                break;
            case 'heal':
                this._applyHealUpgrade(upgradeData.value);
                break;
        }

        this._emitHealthChangedEvent();
    }

    /**
     * Applies maximum health upgrade
     * @param {number} value - Health increase amount
     * @private
     */
    _applyMaxHealthUpgrade(value) {
        this.maxHealth += value;
        this.currentHealth += value; // Also increase current health
    }

    /**
     * Applies percentage-based healing upgrade
     * @param {number} value - Healing percentage (0.0 - 1.0)
     * @private
     */
    _applyHealUpgrade(value) {
        const healAmount = Math.floor(this.maxHealth * value);
        this.heal(healAmount);
    }

    /**
     * Gets current health as percentage of maximum
     * @returns {number} Health percentage (0.0 - 1.0)
     */
    getHealthPercentage() {
        return this.currentHealth / this.maxHealth;
    }

    /**
     * Checks if entity is dead
     * @returns {boolean} True if health is zero or below
     */
    isDead() {
        return this.currentHealth <= 0;
    }

    /**
     * Draws the health system (no visual representation)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position (unused)
     * @param {number} y - Y position (unused)
     */
    draw(ctx, x, y) {
        // HealthSystem does not render itself
        // UI is handled by a separate system
    }
}
