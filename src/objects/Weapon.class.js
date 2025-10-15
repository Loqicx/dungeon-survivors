import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { Enemy } from './Enemy/Enemy.class.js';
import { Projectile } from './Projectile.class.js';

/**
 * Weapon class handling automatic firing and projectile management
 * @extends GameObject
 */
export class Weapon extends GameObject {
    /**
     * Creates a new Weapon instance
     * @param {Player} player - Player instance that owns this weapon
     */
    constructor(player) {
        super({ position: new Vector2(0, 0) });

        this._initializeWeaponProperties(player);
        this._setupEventListeners();
    }

    /**
     * Initializes weapon properties with default values
     * @param {Player} player - Player instance
     * @private
     */
    _initializeWeaponProperties(player) {
        this.player = player;
        this.fireRate = 1000;
        this.lastFired = 0;
        this.damage = 10;
        this.range = 300;
        this.projectileCount = 1;
        this.projectileSpeed = 200;
        this.spread = 0.1;
    }

    /**
     * Sets up event listeners for weapon upgrades
     * @private
     */
    _setupEventListeners() {
        events.on('APPLY_UPGRADE', this, this.applyUpgrade.bind(this));
    }

    /**
     * Finds the nearest enemy within weapon range
     * @param {GameObject} root - Root scene object containing enemies
     * @returns {Enemy|null} Nearest enemy or null if none found
     */
    findNearestEnemy(root) {
        if (!root) return null;

        const enemies = this._getEnemiesFromScene(root);
        return this._findClosestEnemy(enemies);
    }

    /**
     * Gets all enemy objects from the scene
     * @param {GameObject} root - Root scene object
     * @returns {Enemy[]} Array of enemy objects
     * @private
     */
    _getEnemiesFromScene(root) {
        return root.children.filter((child) => child instanceof Enemy);
    }

    /**
     * Finds the closest enemy within range
     * @param {Enemy[]} enemies - Array of enemies to check
     * @returns {Enemy|null} Closest enemy or null
     * @private
     */
    _findClosestEnemy(enemies) {
        if (enemies.length === 0) return null;

        let nearestEnemy = null;
        let nearestDistance = this.range;

        enemies.forEach((enemy) => {
            const distance = Vector2.distance(this.player.position, enemy.position);
            if (distance < nearestDistance) {
                nearestEnemy = enemy;
                nearestDistance = distance;
            }
        });

        return nearestEnemy;
    }

    /**
     * Checks if weapon can fire based on fire rate
     * @param {number} currentTime - Current timestamp
     * @returns {boolean} True if weapon can fire
     */
    canFire(currentTime) {
        return currentTime - this.lastFired >= this.fireRate;
    }

    /**
     * Fires projectiles at the specified target
     * @param {Enemy} target - Target enemy to fire at
     * @param {GameObject} root - Root scene object to add projectiles to
     */
    fire(target, root) {
        if (!target || !root) return;

        this._playFireSound();
        this._createProjectiles(target, root);
    }

    /**
     * Plays weapon firing sound
     * @private
     */
    _playFireSound() {
        soundManager.play('shot', 0.8);
    }

    /**
     * Creates and fires projectiles
     * @param {Enemy} target - Target enemy
     * @param {GameObject} root - Root scene object
     * @private
     */
    _createProjectiles(target, root) {
        const playerPos = this.player.position;
        const baseAngle = this._calculateBaseAngle(target, playerPos);

        for (let i = 0; i < this.projectileCount; i++) {
            const finalAngle = this._calculateProjectileAngle(baseAngle, i);
            const targetPos = this._calculateTargetPosition(playerPos, finalAngle);

            const projectile = new Projectile(playerPos.x, playerPos.y, targetPos, this.damage, this.projectileSpeed);

            root.addChild(projectile);
        }
    }

    /**
     * Calculates base angle to target
     * @param {Enemy} target - Target enemy
     * @param {Vector2} playerPos - Player position
     * @returns {number} Base angle in radians
     * @private
     */
    _calculateBaseAngle(target, playerPos) {
        const direction = new Vector2(target.position.x - playerPos.x, target.position.y - playerPos.y);
        return Math.atan2(direction.y, direction.x);
    }

    /**
     * Calculates final angle for projectile with spread
     * @param {number} baseAngle - Base angle to target
     * @param {number} projectileIndex - Index of current projectile
     * @returns {number} Final angle with spread applied
     * @private
     */
    _calculateProjectileAngle(baseAngle, projectileIndex) {
        if (this.projectileCount === 1) return baseAngle;

        const spreadStep = (2 * this.spread) / (this.projectileCount - 1);
        const spreadOffset = projectileIndex * spreadStep - this.spread;
        return baseAngle + spreadOffset;
    }

    /**
     * Calculates target position for projectile
     * @param {Vector2} playerPos - Player position
     * @param {number} angle - Projectile angle
     * @returns {Vector2} Target position
     * @private
     */
    _calculateTargetPosition(playerPos, angle) {
        const range = 500;
        return new Vector2(playerPos.x + Math.cos(angle) * range, playerPos.y + Math.sin(angle) * range);
    }

    /**
     * Updates weapon logic each frame
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root scene object
     */
    step(deltaTime, root) {
        if (this.player.isDead) return;

        this._attemptToFire(root);
    }

    /**
     * Attempts to fire at enemies if conditions are met
     * @param {GameObject} root - Root scene object
     * @private
     */
    _attemptToFire(root) {
        const currentTime = Date.now();

        if (this.canFire(currentTime)) {
            const target = this.findNearestEnemy(root);

            if (target) {
                this.fire(target, root);
                this.lastFired = currentTime;
            }
        }
    }

    /**
     * Applies upgrades to the weapon
     * @param {Object} upgradeData - Upgrade data with type and value
     */
    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'fireRate':
                this.upgradeFireRate(upgradeData.value);
                break;
            case 'damage':
                this.upgradeDamage(upgradeData.value);
                break;
            case 'projectileCount':
                this.upgradeProjectileCount(upgradeData.value);
                break;
            case 'spread':
                this.upgradeSpread(upgradeData.value);
                break;
            case 'projectileSpeed':
                this.upgradeProjectileSpeed(upgradeData.value);
                break;
            case 'moveSpeed':
                this._forwardPlayerUpgrade(upgradeData);
                break;
            case 'maxHealth':
            case 'heal':
                this._forwardHealthUpgrade(upgradeData);
                break;
        }
    }

    /**
     * Forwards upgrade to player
     * @param {Object} upgradeData - Upgrade data
     * @private
     */
    _forwardPlayerUpgrade(upgradeData) {
        events.emit('PLAYER_UPGRADE', {
            type: upgradeData.type,
            value: upgradeData.value,
        });
    }

    /**
     * Forwards upgrade to health system
     * @param {Object} upgradeData - Upgrade data
     * @private
     */
    _forwardHealthUpgrade(upgradeData) {
        events.emit('HEALTH_UPGRADE', {
            type: upgradeData.type,
            value: upgradeData.value,
        });
    }

    /**
     * Upgrades weapon fire rate (reduces time between shots)
     * @param {number} improvement - Improvement factor (default: 0.1)
     */
    upgradeFireRate(improvement = 0.1) {
        this.fireRate = Math.max(200, this.fireRate * (1 - improvement));
    }

    /**
     * Upgrades weapon damage
     * @param {number} amount - Damage increase amount (default: 5)
     */
    upgradeDamage(amount = 5) {
        this.damage += amount;
    }

    /**
     * Upgrades projectile count and adjusts spread
     * @param {number} amount - Number of additional projectiles (default: 1)
     */
    upgradeProjectileCount(amount = 1) {
        this.projectileCount += amount;
        this._adjustSpreadForProjectileCount(amount);
    }

    /**
     * Adjusts spread based on additional projectiles
     * @param {number} amount - Number of additional projectiles
     * @private
     */
    _adjustSpreadForProjectileCount(amount) {
        for (let i = 0; i < amount; i++) {
            this.spread *= 1.1; // 10% increase per projectile
        }
    }

    /**
     * Upgrades weapon spread (reduces spread for better accuracy)
     * @param {number} reduction - Spread reduction factor (default: 0.1)
     */
    upgradeSpread(reduction = 0.1) {
        this.spread = Math.max(0.05, this.spread * (1 - reduction));
    }

    /**
     * Upgrades projectile speed
     * @param {number} amount - Speed increase amount (default: 50)
     */
    upgradeProjectileSpeed(amount = 50) {
        this.projectileSpeed += amount;
    }
}
