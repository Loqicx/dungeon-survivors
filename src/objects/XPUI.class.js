import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { mobileUI } from '../MobileUI.class.js';

export class XPUI extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.level = 1;
        this.currentXP = 0;
        this.xpToNext = 100;
        this.progress = 0;

        // Listen for XP changes
        events.on('XP_CHANGED', this, this.onXPChanged.bind(this));

        // UI properties - will be updated dynamically for mobile
        this.updateUIProperties();
    }

    updateUIProperties() {
        const layout = mobileUI.getUILayout();
        this.barWidth = layout.xpBar.width;
        this.barHeight = layout.xpBar.height;
        this.barX = layout.xpBar.position.x;
        this.barY = layout.xpBar.position.y;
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

        // Update UI properties for current screen size
        this.updateUIProperties();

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
        ctx.lineWidth = mobileUI.isMobile ? 1 : 2;
        ctx.strokeRect(x, y, this.barWidth, this.barHeight);

        // XP Text - larger on mobile
        ctx.fillStyle = '#FFFFFF';
        const xpFontSize = mobileUI.isMobile ? 18 : 14;
        ctx.font = `bold ${mobileUI.getScaledFontSize(xpFontSize)}px Arial`;
        ctx.textAlign = 'center';
        const textY = y + this.barHeight / 2 + mobileUI.getScaledFontSize(xpFontSize) / 3;
        ctx.fillText(`${this.currentXP} / ${this.xpToNext} XP`, x + this.barWidth / 2, textY);
    }

    drawLevelText(ctx) {
        ctx.fillStyle = '#FFD700';
        const levelFontSize = mobileUI.isMobile ? 24 : 18;
        ctx.font = `bold ${mobileUI.getScaledFontSize(levelFontSize)}px Arial`;
        ctx.textAlign = 'left';
        // Position level text above the XP bar with more spacing
        const levelY = this.barY - mobileUI.getScaledSize(mobileUI.isMobile ? 10 : 8);
        ctx.fillText(`Level ${this.level}`, this.barX, levelY);

        // Stats text - adjust for mobile
        if (!mobileUI.isSmallScreen()) {
            ctx.fillStyle = '#CCCCCC';
            const infoFontSize = mobileUI.isMobile ? 16 : 12;
            ctx.font = `${mobileUI.getScaledFontSize(infoFontSize)}px Arial`;

            const controlText = mobileUI.isMobile
                ? `Use joystick to move, weapon auto-fires`
                : `Use WASD to move, weapon auto-fires`;

            ctx.fillText(controlText, this.barX, this.barY + this.barHeight + 60);

            const pauseText = mobileUI.isMobile
                ? `Press pause button | Touch to enable sound`
                : `Press M to ${soundManager.isEnabled ? 'mute' : 'unmute'} sound | ESC to pause`;

            ctx.fillText(pauseText, this.barX, this.barY + this.barHeight + 75);
        }

        // Show audio interaction prompt if needed (prioritize on mobile)
        if (!soundManager.userHasInteracted && soundManager.bgmStartPending) {
            ctx.fillStyle = '#FFD700';
            ctx.font = `bold ${mobileUI.getScaledFontSize(14)}px Arial`;
            const audioText = mobileUI.isMobile
                ? `🎵 Tap to enable music`
                : `🎵 Click anywhere or press any key to enable music`;
            ctx.fillText(audioText, this.barX, this.barY + this.barHeight + (mobileUI.isSmallScreen() ? 35 : 95));
        }
    }
}
