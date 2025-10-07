import { Animations } from '../../Animations.class.js';
import { events } from '../../Events.class.js';
import { FrameIndexAnimationPattern } from '../../FrameIndexAnimationPattern.class.js';
import { GameObject } from '../../GameObject.class.js';
import { resources } from '../../Resource.class.js';
import { Sprite } from '../../Sprite.class.js';
import { isWalkable } from '../../utils/collision.js';
import { Vector2 } from '../../Vector2.class.js';
import { Weapon } from '../Weapon.class.js';
import { Enemy } from '../Enemy/Enemy.class.js';
import { STAND, WALK_MONODIRECTIONAL, WALK_OMNIDIRECTIONAL } from './playerAnimation.js';

export class Player extends GameObject {
    constructor(x, y, config = {}) {
        super({ position: new Vector2(x, y) });

        const playerShadow = new Sprite({
            resource: resources.images.shadow,
            frameSize: new Vector2(32, 32),
            position: new Vector2(-24, -10 - 24),
            scale: 1.5,
        });

        this.addChild(playerShadow);

        this.body = new Sprite({
            resource: resources.images.playerSpriteSheet,
            frameSize: new Vector2(48, 48),
            hFrames: 4,
            vFrames: 4,
            frame: 1,
            position: new Vector2(-24, -24),
            animations: new Animations({
                stand: new FrameIndexAnimationPattern(STAND),
                walkMonoDirectional: new FrameIndexAnimationPattern(WALK_MONODIRECTIONAL),
                walkOmniDirectional: new FrameIndexAnimationPattern(WALK_OMNIDIRECTIONAL),
            }),
        });
        this.walkingSpeed = 1.5;

        // Health System
        this.maxHealth = 100;
        this.currentHealth = this.maxHealth;
        this.isDead = false;
        this.invulnerabilityTime = 0;
        this.invulnerabilityDuration = 500; // 1 second of invulnerability after taking damage
        this.damageFlashTime = 0;
        this.damageFlashDuration = 400; // Flash red for 200ms when taking damage

        this.lastXPosition = this.position.x;
        this.lastYPosition = this.position.y;
        this.addChild(this.body);

        this.width = this.body.frameSize.x;
        this.height = this.body.frameSize.y;

        // Auto-Combat Weapon System
        this.weapon = new Weapon(this);
        this.addChild(this.weapon);

        // Listen for player upgrades
        events.on('PLAYER_UPGRADE', this, this.applyUpgrade.bind(this));
        events.on('APPLY_UPGRADE', this, this.applyUpgrade.bind(this));

        // Listen for explosion damage
        events.on('EXPLOSION_DAMAGE', this, this.handleExplosionDamage.bind(this));
    }

    handleMovement(root) {
        const { input } = root;

        const nextX = this.position.x + input.getDirection().x * this.walkingSpeed;
        const nextY = this.position.y + input.getDirection().y * this.walkingSpeed;

        if (this.isPlayerMoveAllowed(nextX, nextY)) {
            this.position.x = nextX;
            this.position.y = nextY;
        }

        if (input.isMoving()) {
            if (input.isOmniDirection()) {
                this.body.animations.play('walkOmniDirectional');
            } else {
                this.body.animations.play('walkMonoDirectional');
            }
        } else {
            this.body.animations.play('stand');
        }
    }

    isPlayerMoveAllowed(nextX, nextY) {
        return isWalkable(nextX, nextY);
    }

    onPickupItem({ image, position }) {}

    draw(ctx, x, y) {
        super.draw(ctx, x, y);
    }

    step(deltaTime, root) {
        if (this.isDead) return;

        // Update timers
        if (this.invulnerabilityTime > 0) {
            this.invulnerabilityTime -= deltaTime;
        }
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= deltaTime;
        }

        this.handleMovement(root);
        this.checkEnemyCollisions(root);
        this.emitPosition();

        // Important: Call super.step() so child objects (like Weapon) also execute their step()
        super.step(deltaTime, root);
    }

    checkEnemyCollisions(root) {
        if (this.invulnerabilityTime > 0 || !this.parent) return;

        const enemies = this.parent.children.filter((child) => child instanceof Enemy && !child.isDead);

        for (const enemy of enemies) {
            const distance = Vector2.distance(this.position, enemy.position);
            const collisionDistance = 20; // Collision radius

            if (distance < collisionDistance) {
                this.takeDamage(10); // 10 damage per hit
                break; // Only take damage from one enemy per frame
            }
        }
    }

    takeDamage(amount) {
        if (this.invulnerabilityTime > 0 || this.isDead) return;

        this.currentHealth -= amount;
        this.invulnerabilityTime = this.invulnerabilityDuration;
        this.damageFlashTime = this.damageFlashDuration;

        // Emit health change event
        events.emit('PLAYER_HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            healthPercentage: this.currentHealth / this.maxHealth,
        });

        if (this.currentHealth <= 0) {
            this.die();
        }
    }

    heal(amount) {
        if (this.isDead) return;

        const oldHealth = this.currentHealth;
        this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);

        if (this.currentHealth !== oldHealth) {
            // Emit health change event
            events.emit('PLAYER_HEALTH_CHANGED', {
                currentHealth: this.currentHealth,
                maxHealth: this.maxHealth,
                healthPercentage: this.currentHealth / this.maxHealth,
            });
        }
    }

    die() {
        this.isDead = true;

        // Emit player death event
        events.emit('PLAYER_DIED');
    }

    draw(ctx, x, y) {
        // Save context at the beginning
        ctx.save();

        // Apply invulnerability flicker
        if (this.invulnerabilityTime > 0) {
            const flickerSpeed = 100; // ms
            const isVisible = Math.floor(Date.now() / flickerSpeed) % 2 === 0;
            if (!isVisible) {
                ctx.globalAlpha = 0.5;
            }
        }

        // Apply damage flash effect by tinting the sprite red
        if (this.damageFlashTime > 0) {
            // Use a red color filter to tint the sprite
            ctx.filter = 'hue-rotate(0deg) saturate(2) brightness(1.2) sepia(1) hue-rotate(340deg)';
        }

        super.draw(ctx, x, y);

        // Always restore context
        ctx.restore();

        // Draw health bar above player (always visible)
        this.drawHealthBar(ctx, x + this.position.x, y + this.position.y);
    }

    drawHealthBar(ctx, x, y) {
        const barWidth = 40;
        const barHeight = 6;
        const barY = y - 35;

        // Save context for health bar
        ctx.save();

        // Background (dark red)
        ctx.fillStyle = '#AA0000';
        ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);

        // Health (bright green)
        const healthPercentage = this.currentHealth / this.maxHealth;
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(x - barWidth / 2, barY, barWidth * healthPercentage, barHeight);

        // Border
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - barWidth / 2, barY, barWidth, barHeight);

        // Restore context
        ctx.restore();
    }

    emitPosition() {
        if (this.lastXPosition === this.position.x && this.lastYPosition === this.position.y) {
            return;
        }

        this.lastXPosition = this.position.x;
        this.lastYPosition = this.position.y;
        events.emit('PLAYER_POSITION', this.position);
    }

    // Handle player upgrades
    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'moveSpeed':
                this.walkingSpeed += upgradeData.value;
                break;
            case 'maxHealth':
                this.maxHealth += upgradeData.value;
                // Also heal the player by the amount of max health increased
                this.heal(upgradeData.value);
                break;
            case 'heal':
                // Heal by percentage of max health
                const healAmount = Math.floor(this.maxHealth * upgradeData.value);
                this.heal(healAmount);
                break;
        }
    }

    handleExplosionDamage(explosionData) {
        // Take damage from explosion
        this.takeDamage(explosionData.damage);
    }
}
