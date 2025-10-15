import { Enemy } from './Enemy.class.js';
import { ExploderEnemy } from './ExploderEnemy.class.js';
import { ShooterEnemy } from './ShooterEnemy.class.js';
import { GameObject } from '../../GameObject.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { resources } from '../../Resource.class.js';
import { tilePosition } from '../../utils/tilePosition.js';
import { PLAYFIELD } from '../../utils/constants.js';
import { events } from '../../Events.class.js';

/**
 * Spawns and manages enemy entities throughout the game
 * @extends GameObject
 */
export class EnemySpawner extends GameObject {
    /**
     * Creates a new enemy spawner
     * @param {Object|null} sprites - Optional sprite overrides
     */
    constructor(sprites = null) {
        super({ position: new Vector2(0, 0) });

        this._initializeSpawnSettings();
        this._initializeEnemySprites(sprites);
        this._initializeWaveSystem();
        this._initializeReferences();
        this._setupEventListeners();
    }

    /**
     * Initializes spawn timing and limits
     * @private
     */
    _initializeSpawnSettings() {
        this.spawnTimer = 0;
        this.spawnInterval = 2000; // 2 seconds between spawns
        this.minSpawnInterval = 500; // Minimum spawn interval (0.5 seconds)
        this.spawnRadius = 800; // Spawn radius around the player
        this.minSpawnDistance = 400; // Minimum distance to player
        this.maxEnemies = 50; // Maximum number of simultaneous enemies
    }

    /**
     * Initializes enemy sprite configurations
     * @param {Object|null} sprites - Optional sprite overrides
     * @private
     */
    _initializeEnemySprites(sprites) {
        this.enemySprites = {
            type1: sprites || this._getDefaultEnemySprites(),
            type2: this._getType2Sprites(),
            type3: this._getType3Sprites(),
        };
    }

    /**
     * Gets default enemy sprites from resources
     * @returns {Object} Default enemy sprite configuration
     * @private
     */
    _getDefaultEnemySprites() {
        return {
            walkFront: resources.images.enemyWalkFront,
            walkBack: resources.images.enemyWalkBack,
            dieFront: resources.images.dieFront,
            dieBack: resources.images.dieBack,
        };
    }

    /**
     * Gets type 2 enemy sprites
     * @returns {Object} Type 2 enemy sprite configuration
     * @private
     */
    _getType2Sprites() {
        return {
            walkFront: resources.images.enemy2WalkFront,
            walkBack: resources.images.enemy2WalkBack,
            dieFront: resources.images.die2Front,
            dieBack: resources.images.die2Back,
        };
    }

    /**
     * Gets type 3 enemy sprites
     * @returns {Object} Type 3 enemy sprite configuration
     * @private
     */
    _getType3Sprites() {
        return {
            walkFront: resources.images.enemy3WalkFront,
            walkBack: resources.images.enemy3WalkBack,
            dieFront: resources.images.die3Front,
            dieBack: resources.images.die3Back,
        };
    }

    /**
     * Initializes wave system properties
     * @private
     */
    _initializeWaveSystem() {
        this.playerLevel = 1;
        this.waveTime = 0;
        this.currentWave = 1;
        this.enemiesThisWave = 0;
        this.enemiesPerWave = 10;
    }

    /**
     * Initializes object references
     * @private
     */
    _initializeReferences() {
        this.player = null;
        this.camera = null;
    }

    /**
     * Sets up event listeners
     * @private
     */
    _setupEventListeners() {
        events.on('LEVEL_UP', this, this.onLevelUp.bind(this));
    }

    /**
     * Handles level up events to increase difficulty
     * @param {Object} levelData - Level up data containing new level
     */
    onLevelUp(levelData) {
        this._updatePlayerLevel(levelData.level);
        this._adjustSpawnInterval();
    }

    /**
     * Updates stored player level
     * @param {number} level - New player level
     * @private
     */
    _updatePlayerLevel(level) {
        this.playerLevel = level;
    }

    /**
     * Adjusts spawn interval based on level
     * @private
     */
    _adjustSpawnInterval() {
        const reduction = 100; // 0.1 seconds in milliseconds
        this.spawnInterval = Math.max(this.minSpawnInterval, this.spawnInterval - reduction);
    }

    /**
     * Finds and caches player and camera references
     */
    findPlayerAndCamera() {
        if (!this.parent) return;

        this._findPlayer();
        this._findCamera();
    }

    /**
     * Finds player object using property detection
     * @private
     */
    _findPlayer() {
        this.player = this.parent.children.find(
            (child) =>
                child.walkingSpeed !== undefined && // Player has walkingSpeed
                child.currentHealth !== undefined // Player has health
        );
    }

    /**
     * Finds camera object with fallback detection
     * @private
     */
    _findCamera() {
        // Primary detection by constructor name
        this.camera = this.parent.children.find((child) => child.position && child.constructor.name === 'Camera');

        // Fallback detection by properties
        if (!this.camera) {
            this._findCameraByProperties();
        }
    }

    /**
     * Finds camera using property-based detection
     * @private
     */
    _findCameraByProperties() {
        this.camera = this.parent.children.find(
            (child) =>
                child.target !== undefined || // Camera might have target property
                (child.position && child.constructor.toString().includes('Camera'))
        );
    }

    /**
     * Finds object by constructor name
     * @param {string} typeName - Constructor name to search for
     * @returns {Object|undefined} Found object or undefined
     */
    findObjectByType(typeName) {
        return this.parent.children.find((child) => child.constructor.name === typeName);
    }

    /**
     * Gets valid spawn position around player
     * @returns {Vector2} Spawn position coordinates
     */
    getSpawnPosition() {
        if (!this.player) return new Vector2(0, 0);

        const validPosition = this._findValidSpawnPosition();
        return validPosition || this._getPlayfieldEdgePosition();
    }

    /**
     * Attempts to find valid spawn position within playfield
     * @returns {Vector2|null} Valid position or null if not found
     * @private
     */
    _findValidSpawnPosition() {
        const { minX, maxX, minY, maxY } = PLAYFIELD;
        let attempts = 0;

        while (attempts < 10) {
            const position = this._generateRandomPosition();

            if (this._isPositionInPlayfield(position, minX, maxX, minY, maxY)) {
                return position;
            }
            attempts++;
        }
        return null;
    }

    /**
     * Generates random position around player
     * @returns {Vector2} Random position
     * @private
     */
    _generateRandomPosition() {
        const angle = Math.random() * Math.PI * 2;
        const distance = this.minSpawnDistance + Math.random() * (this.spawnRadius - this.minSpawnDistance);

        const x = this.player.position.x + Math.cos(angle) * distance;
        const y = this.player.position.y + Math.sin(angle) * distance;

        return new Vector2(x, y);
    }

    /**
     * Checks if position is within playfield bounds
     * @param {Vector2} position - Position to check
     * @param {number} minX - Minimum X boundary
     * @param {number} maxX - Maximum X boundary
     * @param {number} minY - Minimum Y boundary
     * @param {number} maxY - Maximum Y boundary
     * @returns {boolean} True if position is valid
     * @private
     */
    _isPositionInPlayfield(position, minX, maxX, minY, maxY) {
        return position.x >= minX && position.x <= maxX && position.y >= minY && position.y <= maxY;
    }

    /**
     * Gets position at playfield edge as fallback
     * @returns {Vector2} Edge position
     * @private
     */
    _getPlayfieldEdgePosition() {
        const { minX, maxX, minY, maxY } = PLAYFIELD;
        const side = Math.floor(Math.random() * 4);

        switch (side) {
            case 0: // Top
                return new Vector2(minX + Math.random() * (maxX - minX), minY);
            case 1: // Right
                return new Vector2(maxX, minY + Math.random() * (maxY - minY));
            case 2: // Bottom
                return new Vector2(minX + Math.random() * (maxX - minX), maxY);
            case 3: // Left
                return new Vector2(minX, minY + Math.random() * (maxY - minY));
            default:
                return new Vector2(minX, minY);
        }
    }

    /**
     * Spawns a new enemy if conditions allow
     */
    spawnEnemy() {
        if (!this.parent) return;

        if (!this._canSpawnMoreEnemies()) return;

        const spawnPos = this.getSpawnPosition();
        const enemyType = this.determineEnemyType();

        this._createAndAddEnemy(enemyType, spawnPos);
    }

    /**
     * Checks if more enemies can be spawned
     * @returns {boolean} True if under enemy limit
     * @private
     */
    _canSpawnMoreEnemies() {
        const currentEnemyCount = this._countExistingEnemies();
        return currentEnemyCount < this.maxEnemies;
    }

    /**
     * Counts existing enemies in the game
     * @returns {number} Number of enemies currently spawned
     * @private
     */
    _countExistingEnemies() {
        return this.parent.children.filter(
            (child) => child instanceof Enemy || child instanceof ExploderEnemy || child instanceof ShooterEnemy
        ).length;
    }

    /**
     * Creates and adds enemy to game
     * @param {string} enemyType - Type of enemy to create
     * @param {Vector2} spawnPos - Spawn position
     * @private
     */
    _createAndAddEnemy(enemyType, spawnPos) {
        try {
            const enemy = this._createEnemyByType(enemyType, spawnPos);
            this.parent.addChild(enemy);
            this.enemiesThisWave++;
        } catch (error) {
            console.error('Error creating enemy:', error);
        }
    }

    /**
     * Creates enemy instance based on type
     * @param {string} enemyType - Type of enemy
     * @param {Vector2} spawnPos - Spawn position
     * @returns {Enemy} Created enemy instance
     * @private
     */
    _createEnemyByType(enemyType, spawnPos) {
        switch (enemyType) {
            case 'exploder':
                return new ExploderEnemy(spawnPos.x, spawnPos.y, this.enemySprites.type2);
            case 'shooter':
                return new ShooterEnemy(spawnPos.x, spawnPos.y, this.enemySprites.type3);
            default:
                return new Enemy(spawnPos.x, spawnPos.y, this.enemySprites.type1);
        }
    }

    /**
     * Determines enemy type based on spawn probabilities
     * @returns {string} Enemy type to spawn
     */
    determineEnemyType() {
        const random = Math.random();
        const { exploderChance, shooterChance } = this._calculateSpawnChances();

        if (random < shooterChance) {
            return 'shooter';
        } else if (random < shooterChance + exploderChance) {
            return 'exploder';
        } else {
            return 'normal';
        }
    }

    /**
     * Calculates spawn chances based on player level
     * @returns {Object} Object with exploderChance and shooterChance
     * @private
     */
    _calculateSpawnChances() {
        // Base chances
        let exploderChance = 0.1; // 10% base chance
        let shooterChance = 0.05; // 5% base chance (rare)

        // Increase exploder chance with player level
        exploderChance = Math.min(0.4, 0.1 + (this.playerLevel - 1) * 0.03); // Cap at 40%

        // Shooter stays rare but increases slightly
        shooterChance = Math.min(0.15, 0.05 + (this.playerLevel - 1) * 0.01); // Cap at 15%

        return { exploderChance, shooterChance };
    }

    /**
     * Updates wave system and difficulty scaling
     * @param {number} deltaTime - Time since last frame
     */
    updateWaveSystem(deltaTime) {
        this.waveTime += deltaTime;

        const newWaveNumber = this._calculateCurrentWave();

        if (newWaveNumber > this.currentWave) {
            this._advanceToNextWave(newWaveNumber);
        }
    }

    /**
     * Calculates current wave number based on time
     * @returns {number} Current wave number
     * @private
     */
    _calculateCurrentWave() {
        return Math.floor(this.waveTime / 30000) + 1; // Every 30 seconds
    }

    /**
     * Advances to next wave and increases difficulty
     * @param {number} waveNumber - New wave number
     * @private
     */
    _advanceToNextWave(waveNumber) {
        this.currentWave = waveNumber;
        this.enemiesThisWave = 0;
        this._increaseDifficulty();
    }

    /**
     * Increases game difficulty for new wave
     * @private
     */
    _increaseDifficulty() {
        this.spawnInterval = Math.max(500, this.spawnInterval * 0.9); // Spawn faster
        this.maxEnemies = Math.min(100, this.maxEnemies + 5); // More enemies
        this.enemiesPerWave += 2;
    }

    /**
     * Updates spawner state each frame
     * @param {number} deltaTime - Time since last frame
     * @param {Object} root - Root game object
     */
    step(deltaTime, root) {
        if (!this._ensurePlayerReference()) return;

        this.updateWaveSystem(deltaTime);
        this._updateSpawnTimer(deltaTime);
        this.cleanupDistantEnemies();
    }

    /**
     * Ensures player reference is available
     * @returns {boolean} True if player is available
     * @private
     */
    _ensurePlayerReference() {
        if (!this.player) {
            this.findPlayerAndCamera();
        }
        return !!this.player;
    }

    /**
     * Updates spawn timer and triggers spawning
     * @param {number} deltaTime - Time since last frame
     * @private
     */
    _updateSpawnTimer(deltaTime) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }
    }

    /**
     * Removes enemies that are too far from player (performance optimization)
     */
    cleanupDistantEnemies() {
        if (!this.parent || !this.player) return;

        const enemies = this._getEnemiesList();
        enemies.forEach((enemy) => this._checkAndRemoveEnemy(enemy));
    }

    /**
     * Gets list of all enemy objects
     * @returns {Array} Array of enemy objects
     * @private
     */
    _getEnemiesList() {
        return this.parent.children.filter((child) => child instanceof Enemy);
    }

    /**
     * Checks if enemy should be removed and removes it
     * @param {Enemy} enemy - Enemy to check
     * @private
     */
    _checkAndRemoveEnemy(enemy) {
        const distance = Vector2.distance(enemy.position, this.player.position);
        const outsidePlayfield = this._isEnemyOutsidePlayfield(enemy);

        if (distance > this.spawnRadius * 1.5 || outsidePlayfield) {
            enemy.destroy();
        }
    }

    /**
     * Checks if enemy is outside playfield boundaries
     * @param {Enemy} enemy - Enemy to check
     * @returns {boolean} True if enemy is outside playfield
     * @private
     */
    _isEnemyOutsidePlayfield(enemy) {
        const { minX, maxX, minY, maxY } = PLAYFIELD;
        return enemy.position.x < minX || enemy.position.x > maxX || enemy.position.y < minY || enemy.position.y > maxY;
    }
}
