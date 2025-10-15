import { Enemy } from './Enemy.class.js';
import { events } from '../../Events.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { Projectile } from '../Projectile.class.js';
import { Sprite } from '../../Sprite.class.js';

/**
 * Enemy that shoots projectiles at the player
 * @extends Enemy
 */
export class ShooterEnemy extends Enemy {
    /**
     * Creates a new shooter enemy
     * @param {number} x - Initial X position
     * @param {number} y - Initial Y position
     * @param {Object} spritesheets - Enemy sprite sheets
     */
    constructor(x, y, spritesheets) {
        super(x, y, spritesheets);

        this._initializeShooterStats();
        this._initializeShootingProperties();
    }

    /**
     * Initializes shooter-specific stats
     * @private
     */
    _initializeShooterStats() {
        this.speed = 0.8; // Slower than normal enemy (1.2)
        this.maxHealth = 50; // More health than normal (30)
        this.health = this.maxHealth;
        this.xpValue = 35; // More XP for being tougher
    }

    /**
     * Initializes shooting mechanics
     * @private
     */
    _initializeShootingProperties() {
        this.shootTimer = 0;
        this.shootInterval = 2500; // Shoot every 2.5 seconds
        this.shootRange = 300; // Range to start shooting
        this.projectileSpeed = 150;
        this.projectileDamage = 15;
    }

    /**
     * Updates shooter enemy state each frame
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
        this.handleShooting(deltaTime);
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

    handleShooting(deltaTime) {
        if (!this.player) return;

        // Update shoot timer
        this.shootTimer += deltaTime;

        // Check if player is in range
        const distanceToPlayer = Math.sqrt(
            Math.pow(this.position.x - this.player.position.x, 2) +
                Math.pow(this.position.y - this.player.position.y, 2)
        );

        // Shoot if player is in range and timer is ready
        if (distanceToPlayer <= this.shootRange && this.shootTimer >= this.shootInterval) {
            this.shootAtPlayer();
            this.shootTimer = 0;
        }
    }

    shootAtPlayer() {
        if (!this.player || !this.parent) return;

        // Calculate direction to player
        const dx = this.player.position.x - this.position.x;
        const dy = this.player.position.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) return;

        // Normalize direction
        const dirX = dx / distance;
        const dirY = dy / distance;

        // Create enemy projectile
        const projectile = new EnemyProjectile(
            this.position.x,
            this.position.y,
            dirX * this.projectileSpeed,
            dirY * this.projectileSpeed,
            this.projectileDamage
        );

        // Add projectile to scene
        this.parent.addChild(projectile);
    }

    die() {
        if (this.isDead) return;

        this.isDead = true;
        this.isPlayingDeathAnimation = true;

        // Emit XP gain
        events.emit('XP_GAINED', { amount: this.xpValue });

        // Emit enemy death event (for heart spawning)
        events.emit('ENEMY_DIED', {
            position: this.position,
            type: 'shooter',
        });

        // Switch to death animation
        const direction = this.flipX ? 'dieBack' : 'dieFront';
        if (this.spritesheets[direction]) {
            this.sprite.resource = this.spritesheets[direction];
            this.sprite.hFrames = 4;
            this.sprite.resetFrameMap();
            this.sprite.createFrameMap();
            this.sprite.animations.play('enemyDie');
        }

        // Wait for death animation to finish before removal
        setTimeout(() => {
            this.destroy();
        }, 500);
    }
}

// Enemy Projectile class
export class EnemyProjectile extends Projectile {
    constructor(x, y, velocityX, velocityY, damage) {
        super(x, y, new Vector2(x + velocityX, y + velocityY), damage);

        // Override velocity to use the passed velocityX/Y directly
        this.velocity = new Vector2(velocityX, velocityY);

        // Mark as enemy projectile
        this.isEnemyProjectile = true;

        // Replace the sprite with red projectile
        this.removeChild(this.sprite);
        this.sprite = new Sprite({
            resource: { image: this.createEnemyProjectileImage(), isLoaded: true },
            frameSize: new Vector2(6, 6),
            position: new Vector2(-3, -3),
        });
        this.addChild(this.sprite);
    }

    createEnemyProjectileImage() {
        // Create a red enemy projectile image
        const canvas = document.createElement('canvas');
        canvas.width = 6;
        canvas.height = 6;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#ff1717ff'; // Red color for enemy projectiles
        ctx.beginPath();
        ctx.arc(3, 3, 2, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    }

    step(deltaTime, root) {
        // Move the projectile
        this.position.x += (this.velocity.x * deltaTime) / 1000;
        this.position.y += (this.velocity.y * deltaTime) / 1000;

        // Remove if out of bounds
        if (this.position.x < -100 || this.position.x > 2000 || this.position.y < -100 || this.position.y > 2000) {
            this.destroy();
            return;
        }

        // Check collision with player
        this.checkPlayerCollision();
    }

    checkPlayerCollision() {
        if (!this.parent) return;

        // Find player using robust property-based detection
        const player = this.parent.children.find(
            (child) => child && child.weapon && child.currentHealth !== undefined && child.maxHealth !== undefined
        );
        if (!player) return;

        // Check collision
        const distance = Math.sqrt(
            Math.pow(this.position.x - player.position.x, 2) + Math.pow(this.position.y - player.position.y, 2)
        );

        if (distance < 20) {
            // Hit radius
            // Damage player
            if (player.takeDamage) {
                player.takeDamage(this.damage);
            }

            // Destroy projectile
            this.destroy();
        }
    }

    destroy() {
        if (this.parent) {
            this.parent.removeChild(this);
        }
    }
}
