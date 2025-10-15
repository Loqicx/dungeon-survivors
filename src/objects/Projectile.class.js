import { GameObject } from '../GameObject.class.js';
import { Sprite } from '../Sprite.class.js';
import { Vector2 } from '../Vector2.class.js';
import { Enemy } from './Enemy/Enemy.class.js';

/**
 * Projectile game object for weapon attacks
 * @extends GameObject
 */
export class Projectile extends GameObject {
    /**
     * Creates a projectile instance
     * @param {number} x - Starting X position
     * @param {number} y - Starting Y position
     * @param {Vector2} targetPosition - Target position to move towards
     * @param {number} [damage=10] - Damage dealt to enemies
     * @param {number} [speed=200] - Projectile speed in pixels per second
     */
    constructor(x, y, targetPosition, damage = 10, speed = 200) {
        super({ position: new Vector2(x, y) });

        this._initializeProjectileProperties(damage, speed);
        this._calculateVelocity(x, y, targetPosition);
        this._createProjectileSprite();
    }

    /**
     * Initializes projectile properties
     * @param {number} damage - Projectile damage
     * @param {number} speed - Projectile speed
     * @private
     */
    _initializeProjectileProperties(damage, speed) {
        this.damage = damage;
        this.speed = speed;
        this.lifetime = 3000; // 3 seconds maximum
        this.age = 0;
    }

    /**
     * Calculates projectile velocity towards target
     * @param {number} x - Starting X position
     * @param {number} y - Starting Y position
     * @param {Vector2} targetPosition - Target position
     * @private
     */
    _calculateVelocity(x, y, targetPosition) {
        const direction = new Vector2(targetPosition.x - x, targetPosition.y - y);
        const distance = Math.sqrt(direction.x * direction.x + direction.y * direction.y);

        if (distance > 0) {
            this.velocity = new Vector2((direction.x / distance) * this.speed, (direction.y / distance) * this.speed);
        } else {
            this.velocity = new Vector2(0, 0);
        }
    }

    /**
     * Creates and attaches projectile sprite
     * @private
     */
    _createProjectileSprite() {
        this.sprite = new Sprite({
            resource: { image: this.createProjectileImage(), isLoaded: true },
            frameSize: new Vector2(6, 6),
            position: new Vector2(-3, -3),
        });
        this.addChild(this.sprite);
    }

    /**
     * Creates a visual representation for the projectile
     * @returns {HTMLCanvasElement} Canvas with projectile image
     */
    createProjectileImage() {
        const canvas = this._createCanvas();
        const ctx = canvas.getContext('2d');
        this._drawProjectile(ctx);
        return canvas;
    }

    /**
     * Creates canvas for projectile image
     * @returns {HTMLCanvasElement} Canvas element
     * @private
     */
    _createCanvas() {
        const canvas = document.createElement('canvas');
        canvas.width = 6;
        canvas.height = 6;
        return canvas;
    }

    /**
     * Draws projectile graphics on canvas
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawProjectile(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(3, 3, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Updates projectile state each frame
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object for collision detection
     */
    step(deltaTime, root) {
        this._updatePosition(deltaTime);
        this._updateAge(deltaTime);
        this.checkEnemyCollisions(root);
    }

    /**
     * Updates projectile position based on velocity
     * @param {number} deltaTime - Time elapsed since last frame
     * @private
     */
    _updatePosition(deltaTime) {
        const timeScale = deltaTime / 1000;
        this.position.x += this.velocity.x * timeScale;
        this.position.y += this.velocity.y * timeScale;
    }

    /**
     * Updates projectile age and destroys if expired
     * @param {number} deltaTime - Time elapsed since last frame
     * @private
     */
    _updateAge(deltaTime) {
        this.age += deltaTime;
        if (this.age >= this.lifetime) {
            this.destroy();
        }
    }

    /**
     * Checks for collisions with enemy objects
     * @param {GameObject} root - Root game object containing enemies
     */
    checkEnemyCollisions(root) {
        if (!root) return;

        const enemies = this._getEnemiesFromRoot(root);
        this._checkCollisionsWithEnemies(enemies);
    }

    /**
     * Filters enemy objects from root children
     * @param {GameObject} root - Root game object
     * @returns {Enemy[]} Array of enemy objects
     * @private
     */
    _getEnemiesFromRoot(root) {
        return root.children.filter((child) => child instanceof Enemy);
    }

    /**
     * Checks collisions with enemy array
     * @param {Enemy[]} enemies - Array of enemy objects
     * @private
     */
    _checkCollisionsWithEnemies(enemies) {
        enemies.forEach((enemy) => {
            if (this._isCollidingWithEnemy(enemy)) {
                this._handleEnemyCollision(enemy);
            }
        });
    }

    /**
     * Checks if projectile is colliding with specific enemy
     * @param {Enemy} enemy - Enemy to check collision with
     * @returns {boolean} True if colliding
     * @private
     */
    _isCollidingWithEnemy(enemy) {
        const distance = Vector2.distance(this.position, enemy.position);
        return distance < 20; // Collision radius
    }

    /**
     * Handles collision with enemy
     * @param {Enemy} enemy - Enemy that was hit
     * @private
     */
    _handleEnemyCollision(enemy) {
        enemy.takeDamage(this.damage);
        this.destroy();
    }
}
