import { Enemy } from './Enemy.class.js';
import { events } from '../../Events.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { soundManager } from '../../SoundManager.class.js';

export class ExploderEnemy extends Enemy {
    constructor(x, y, spritesheets) {
        super(x, y, spritesheets);

        // Exploder stats - faster, less health
        this.speed = 2.0; // Faster than normal enemy (1.2)
        this.maxHealth = 20; // Less health than normal (30)
        this.health = this.maxHealth;
        this.xpValue = 20; // More XP for the risk

        // Explosion properties
        this.explosionDamage = 30;
        this.explosionRadius = 50;
        this.hasExploded = false;
    }

    stepEntry(deltaTime, root) {
        if (this.isDead || this.isPlayingDeathAnimation) {
            super.stepEntry(deltaTime, root);
            return;
        }

        // Find player if not set
        if (!this.player && this.parent) {
            this.player = this.parent.children.find((child) => child.constructor.name === 'Player');
        }

        // Normal movement
        super.stepEntry(deltaTime, root);

        // Check for collision with player for explosion
        this.checkPlayerCollision();
    }

    checkPlayerCollision() {
        if (!this.player || this.hasExploded) return;

        const distanceToPlayer = Math.sqrt(
            Math.pow(this.position.x - this.player.position.x, 2) +
                Math.pow(this.position.y - this.player.position.y, 2)
        );

        // If close enough to player, explode
        if (distanceToPlayer <= 30) {
            // Close contact
            this.explode();
        }
    }

    explode() {
        if (this.hasExploded) return;

        this.hasExploded = true;

        // Damage player if close enough
        const distanceToPlayer = Math.sqrt(
            Math.pow(this.position.x - this.player.position.x, 2) +
                Math.pow(this.position.y - this.player.position.y, 2)
        );

        if (distanceToPlayer <= this.explosionRadius) {
            // Emit explosion damage event
            events.emit('EXPLOSION_DAMAGE', {
                damage: this.explosionDamage,
                position: this.position,
            });
        }

        // Play explosion sound
        soundManager.play('enemyDie', 0.6);

        // Die with explosion animation
        this.die(true);
    }

    takeDamage(damage) {
        if (this.isDead || this.hasExploded) return;

        this.health -= damage;

        if (this.health <= 0) {
            // Don't explode when killed by weapons, just die normally
            this.die();
        }
    }

    die(exploded = false) {
        if (this.isDead) return;

        this.isDead = true;
        this.isPlayingDeathAnimation = true;

        // Emit XP gain
        if (!exploded) {
            events.emit('XP_GAINED', { amount: this.xpValue });
        }

        // Emit enemy death event (for heart spawning)
        events.emit('ENEMY_DIED', {
            position: this.position,
            type: 'exploder',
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
