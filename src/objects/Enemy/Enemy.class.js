import { Animations } from '../../Animations.class.js';
import { events } from '../../Events.class.js';
import { FrameIndexAnimationPattern } from '../../FrameIndexAnimationPattern.class.js';
import { GameObject } from '../../GameObject.class.js';
import { soundManager } from '../../SoundManager.class.js';
import { Sprite } from '../../Sprite.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { Player } from '../Player/Player.class.js';
import { WALK, DIE } from './enemyAnimation.js';

export class Enemy extends GameObject {
    constructor(x, y, spritesheets) {
        super({ position: new Vector2(x, y) });
        this.spritesheets = spritesheets; // { walkFront, walkBack, dieFront, dieBack }
        this.currentAnimation = 'walkFront';
        this.flipX = false;
        this.speed = 1.2;
        this.player = null;

        // Health System
        this.maxHealth = 30;
        this.health = this.maxHealth;
        this.isDead = false;
        this.isPlayingDeathAnimation = false;
        this.xpValue = 10; // XP gained when this enemy dies

        this.sprite = new Sprite({
            resource: this.spritesheets[this.currentAnimation],
            frameSize: new Vector2(48, 48),
            hFrames: 6,
            vFrames: 1,
            frame: 1,
            position: new Vector2(-24, -24),
            animations: new Animations({
                enemyWalk: new FrameIndexAnimationPattern(WALK),
                enemyDie: new FrameIndexAnimationPattern(DIE),
            }),
            scale: 1,
        });
        this.addChild(this.sprite);
        // Player will be searched in step() when parent is available
    }

    findPlayer() {
        if (!this.parent) {
            return; // Parent is not set yet
        }
        this.player = this.parent.children.find((child) => child instanceof Player);
    }

    handleMovement(deltaTime, root) {
        if (this.player) {
            const dir = new Vector2(this.player.position.x - this.position.x, this.player.position.y - this.position.y);
            const dist = Math.sqrt(dir.x * dir.x + dir.y * dir.y);
            if (dist > 1) {
                dir.x /= dist;
                dir.y /= dist;
                this.position.x += dir.x * this.speed;
                this.position.y += dir.y * this.speed;
            }
            // Set FlipX when the enemy moves to the left
            this.flipX = dir.x < 0;
            // Choose animation (e.g. walkFront/walkBack depending on direction)
            this.currentAnimation = dir.y < 0 ? 'walkBack' : 'walkFront';
            this.sprite.resource = this.spritesheets[this.currentAnimation];
        }
    }

    step(deltaTime, root) {
        if (this.isDead) {
            return; // Dead enemies don't move
        }

        if (!this.player) {
            this.findPlayer();
        }

        // Only move and play walk animation if not playing death animation
        if (!this.isPlayingDeathAnimation) {
            this.handleMovement(deltaTime, root);
            // Play animation
            this.sprite.animations.play('enemyWalk');
        }
    }

    takeDamage(damage) {
        if (this.isDead) return;

        this.health -= damage;

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        if (this.isDead || this.isPlayingDeathAnimation) return;

        this.isDead = true;
        this.isPlayingDeathAnimation = true;

        // Play death sound
        soundManager.play('enemyDie', 0.6);

        // Switch to death animation sprite and play animation
        const deathSprite = this.flipX ? 'dieBack' : 'dieFront';
        if (this.spritesheets[deathSprite]) {
            this.sprite.resource = this.spritesheets[deathSprite];
            this.sprite.hFrames = 4;
            this.sprite.resetFrameMap();
            this.sprite.createFrameMap();
            this.sprite.animations.play('enemyDie');
        }

        // Emit XP event
        events.emit('ENEMY_DIED', {
            xpValue: this.xpValue,
            position: this.position.duplicate(),
        });

        // Wait for death animation to finish before removal
        setTimeout(() => {
            this.destroy();
        }, 500); // Increased time for death animation
    }

    draw(ctx, x, y) {
        super.draw(ctx, x, y);

        // Draw health bar (only when damaged)
        if (this.health < this.maxHealth && !this.isDead) {
            this.drawHealthBar(ctx, x + this.position.x, y + this.position.y);
        }
    }

    drawHealthBar(ctx, x, y) {
        const barWidth = 32;
        const barHeight = 4;
        const barY = y - 30;

        // Hintergrund (rot)
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);

        // Health (green)
        const healthPercentage = this.health / this.maxHealth;
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(x - barWidth / 2, barY, barWidth * healthPercentage, barHeight);

        // Rahmen
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - barWidth / 2, barY, barWidth, barHeight);
    }
}
