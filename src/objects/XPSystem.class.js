import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

/**
 * Experience point system handling player leveling and progression
 * @extends GameObject
 */
export class XPSystem extends GameObject {
    /**
     * Creates a new XPSystem instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeXPProperties();
        this._setupEventListeners();
    }

    /**
     * Initializes XP system properties
     * @private
     */
    _initializeXPProperties() {
        this.currentXP = 0;
        this.currentLevel = 1;
        this.xpToNextLevel = 100;
        this.baseXPRequirement = 100;
        this.xpMultiplier = 1.1;
    }

    /**
     * Sets up event listeners for enemy deaths
     * @private
     */
    _setupEventListeners() {
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    /**
     * Handles enemy death events and awards XP
     * @param {Object} enemyData - Enemy data containing XP value
     */
    onEnemyDied(enemyData) {
        const xpGained = enemyData.xpValue || 10;
        this.addXP(xpGained);
    }

    /**
     * Adds XP and checks for level up
     * @param {number} amount - Amount of XP to add
     */
    addXP(amount) {
        this.currentXP += amount;
        this._checkForLevelUp();
        this._emitXPChangeEvent();
    }

    /**
     * Checks if player should level up
     * @private
     */
    _checkForLevelUp() {
        if (this.currentXP >= this.xpToNextLevel) {
            this.levelUp();
        }
    }

    /**
     * Emits XP change event for UI updates
     * @private
     */
    _emitXPChangeEvent() {
        events.emit('XP_CHANGED', {
            currentXP: this.currentXP,
            xpToNext: this.xpToNextLevel,
            level: this.currentLevel,
            progress: this.currentXP / this.xpToNextLevel,
        });
    }

    /**
     * Handles player level up and calculates next level requirements
     */
    levelUp() {
        this.currentLevel++;
        this._updateCurrentXP();
        this._calculateNextLevelRequirement();
        this._emitLevelUpEvent();
    }

    /**
     * Updates current XP after level up
     * @private
     */
    _updateCurrentXP() {
        this.currentXP = Math.max(0, this.currentXP - this.xpToNextLevel);
    }

    /**
     * Calculates XP requirement for next level
     * @private
     */
    _calculateNextLevelRequirement() {
        this.xpToNextLevel = Math.floor(this.baseXPRequirement * Math.pow(this.xpMultiplier, this.currentLevel - 1));
    }

    /**
     * Emits level up event
     * @private
     */
    _emitLevelUpEvent() {
        events.emit('LEVEL_UP', {
            level: this.currentLevel,
            xpToNextLevel: this.xpToNextLevel,
        });
    }

    /**
     * Gets current XP system statistics
     * @returns {Object} XP statistics object
     */
    getStats() {
        return {
            level: this.currentLevel,
            currentXP: this.currentXP,
            xpToNext: this.xpToNextLevel,
            progress: this.currentXP / this.xpToNextLevel,
        };
    }
}
