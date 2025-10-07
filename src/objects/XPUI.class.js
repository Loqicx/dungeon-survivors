import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';

export class XPUI extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.level = 1;
        this.currentXP = 0;
        this.xpToNext = 100;
        this.progress = 0;

        // Listen for XP changes
        events.on('XP_CHANGED', this, this.onXPChanged.bind(this));

        // UI properties
        this.barWidth = 300;
        this.barHeight = 20;
        this.barX = 20;
        this.barY = 30;
    }

    onXPChanged(xpData) {
        this.level = xpData.level;
        this.currentXP = xpData.currentXP;
        this.xpToNext = xpData.xpToNext;
        this.progress = xpData.progress;
    }

    draw(ctx, x, y) {
        // Save context
        ctx.save();

        // Reset transform to draw UI in screen space
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.drawXPBar(ctx);
        this.drawLevelText(ctx);

        // Restore context
        ctx.restore();
    }

    drawXPBar(ctx) {
        const x = this.barX;
        const y = this.barY;

        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(x, y, this.barWidth, this.barHeight);

        // XP Progress
        ctx.fillStyle = '#00FF88';
        ctx.fillRect(x, y, this.barWidth * this.progress, this.barHeight);

        // Border
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, this.barWidth, this.barHeight);

        // XP Text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.currentXP} / ${this.xpToNext} XP`, x + this.barWidth / 2, y + this.barHeight / 2 + 5);
    }

    drawLevelText(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Level ${this.level}`, this.barX, this.barY - 10);

        // Stats text
        ctx.fillStyle = '#CCCCCC';
        ctx.font = '12px Arial';
        ctx.fillText(`Use WASD to move, weapon auto-fires`, this.barX, this.barY + this.barHeight + 60);
        ctx.fillText(
            `Press M to ${soundManager.isEnabled ? 'mute' : 'unmute'} sound | ESC to pause`,
            this.barX,
            this.barY + this.barHeight + 75
        );

        // Show audio interaction prompt if needed
        if (!soundManager.userHasInteracted && soundManager.bgmStartPending) {
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(
                `🎵 Click anywhere or press any key to enable music`,
                this.barX,
                this.barY + this.barHeight + 95
            );
        }
    }
}
