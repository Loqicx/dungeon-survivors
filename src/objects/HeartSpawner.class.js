import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { Heart } from './heart/Heart.class.js';
import { tilePosition } from '../utils/tilePosition.js';
import { PLAYFIELD } from '../utils/constants.js';
import { events } from '../Events.class.js';

/**
 * Spawns heart pickups throughout the game
 * @extends GameObject
 */
export class HeartSpawner extends GameObject {
    /**
     * Creates a new heart spawner
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeSpawnSettings();
        this.player = null;
        this._setupEventListeners();
    }

    /**
     * Initializes spawn timing and limits
     * @private
     */
    _initializeSpawnSettings() {
        this.spawnTimer = 0;
        this.spawnInterval = 15000; // 15 seconds between heart spawns
        this.maxHearts = 2; // Maximum hearts on field at once
    }

    /**
     * Sets up event listeners for heart spawning
     * @private
     */
    _setupEventListeners() {
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    /**
     * Finds and caches reference to player object
     */
    findPlayer() {
        if (!this.parent) return;
        this.player = this._locatePlayerInParent();
    }

    /**
     * Locates player object in parent's children
     * @returns {Object|undefined} Player object if found
     * @private
     */
    _locatePlayerInParent() {
        return this.parent.children.find((child) => child.constructor.name === 'Player');
    }

    /**
     * Handles enemy death events for heart drop chance
     * @param {Object} enemyData - Enemy death data with position
     */
    onEnemyDied(enemyData) {
        if (this._shouldDropHeart()) {
            this.spawnHeartAt(enemyData.position.x, enemyData.position.y);
        }
    }

    /**
     * Determines if a heart should drop on enemy death
     * @returns {boolean} True if heart should drop
     * @private
     */
    _shouldDropHeart() {
        return Math.random() < 0.001; // 0.1% chance to drop heart
    }

    /**
     * Spawns a heart at specific coordinates
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     */
    spawnHeartAt(x, y) {
        if (!this.parent) return;

        if (this._canSpawnMoreHearts()) {
            this._createAndAddHeart(x, y);
        }
    }

    /**
     * Checks if more hearts can be spawned
     * @returns {boolean} True if under heart limit
     * @private
     */
    _canSpawnMoreHearts() {
        const currentHearts = this._countExistingHearts();
        return currentHearts < this.maxHearts;
    }

    /**
     * Counts existing hearts in the game
     * @returns {number} Number of hearts currently spawned
     * @private
     */
    _countExistingHearts() {
        return this.parent.children.filter((child) => child instanceof Heart).length;
    }

    /**
     * Creates and adds heart to parent
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @private
     */
    _createAndAddHeart(x, y) {
        const heart = new Heart(x, y);
        this.parent.addChild(heart);
    }

    /**
     * Spawns a heart at random position near player
     */
    spawnRandomHeart() {
        if (!this.player || !this.parent) return;

        if (!this._canSpawnMoreHearts()) return;

        const spawnPosition = this._generateRandomSpawnPosition();
        if (this._isValidSpawnPosition(spawnPosition)) {
            this.spawnHeartAt(spawnPosition.x, spawnPosition.y);
        }
    }

    /**
     * Generates random spawn position near player
     * @returns {Object} Object with x, y coordinates
     * @private
     */
    _generateRandomSpawnPosition() {
        const spawnDistance = 200 + Math.random() * 300; // 200-500 pixels from player
        const angle = Math.random() * Math.PI * 2;

        return {
            x: this.player.position.x + Math.cos(angle) * spawnDistance,
            y: this.player.position.y + Math.sin(angle) * spawnDistance,
        };
    }

    /**
     * Validates if spawn position is within playfield
     * @param {Object} position - Position with x, y coordinates
     * @returns {boolean} True if position is valid
     * @private
     */
    _isValidSpawnPosition(position) {
        const { minX, maxX, minY, maxY } = PLAYFIELD;
        return position.x >= minX && position.x <= maxX && position.y >= minY && position.y <= maxY;
    }

    /**
     * Updates heart spawner logic each frame
     * @param {number} deltaTime - Time since last frame
     * @param {Object} root - Root game object
     */
    step(deltaTime, root) {
        if (!this.player) {
            this.findPlayer();
            return;
        }

        this._updateSpawnTimer(deltaTime);
    }

    /**
     * Updates spawn timer and triggers spawning
     * @param {number} deltaTime - Time since last frame
     * @private
     */
    _updateSpawnTimer(deltaTime) {
        this.spawnTimer += deltaTime;

        if (this._shouldSpawnTimerHeart()) {
            this.spawnRandomHeart();
            this.spawnTimer = 0;
        }
    }

    /**
     * Determines if timer-based heart should spawn
     * @returns {boolean} True if heart should spawn
     * @private
     */
    _shouldSpawnTimerHeart() {
        return this.spawnTimer >= this.spawnInterval && Math.random() < 0.001;
    }
}
