import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { mobileUI } from '../MobileUI.class.js';

/**
 * XP UI display class showing level progress and controls information
 * @extends GameObject
 */
export class XPUI extends GameObject {
    /**
     * Creates a new XPUI instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeXPData();
        this._setupEventListeners();
        this.updateUIProperties();
    }

    /**
     * Initializes XP display data
     * @private
     */
    _initializeXPData() {
        this.level = 1;
        this.currentXP = 0;
        this.xpToNext = 100;
        this.progress = 0;
    }

    /**
     * Sets up event listeners for XP changes
     * @private
     */
    _setupEventListeners() {
        events.on('XP_CHANGED', this, this.onXPChanged.bind(this));
    }

    /**
     * Updates UI properties based on mobile layout
     */
    updateUIProperties() {
        const layout = mobileUI.getUILayout();
        this._setBarDimensions(layout);
        this._setBarPosition(layout);
    }

    /**
     * Sets XP bar dimensions from layout
     * @param {Object} layout - UI layout configuration
     * @private
     */
    _setBarDimensions(layout) {
        this.barWidth = layout.xpBar.width;
        this.barHeight = layout.xpBar.height;
    }

    /**
     * Sets XP bar position from layout
     * @param {Object} layout - UI layout configuration
     * @private
     */
    _setBarPosition(layout) {
        this.barX = layout.xpBar.position.x;
        this.barY = layout.xpBar.position.y;
    }

    /**
     * Handles XP change events and updates display data
     * @param {Object} xpData - XP data from XP system
     */
    onXPChanged(xpData) {
        this.level = xpData.level;
        this.currentXP = xpData.currentXP;
        this.xpToNext = xpData.xpToNext;
        this.progress = xpData.progress;
    }

    /**
     * Renders the XP UI elements
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X offset (unused for UI)
     * @param {number} y - Y offset (unused for UI)
     */
    draw(ctx, x, y) {
        ctx.save();
        this._setupScreenSpaceRendering(ctx);
        this._renderUIElements(ctx);
        ctx.restore();
    }

    /**
     * Sets up rendering in screen space
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _setupScreenSpaceRendering(ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.updateUIProperties();
    }

    /**
     * Renders all UI elements
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _renderUIElements(ctx) {
        this.drawXPBar(ctx);
        this.drawLevelText(ctx);
    }

    /**
     * Draws the XP progress bar
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawXPBar(ctx) {
        this._drawBarBackground(ctx);
        this._drawBarProgress(ctx);
        this._drawBarBorder(ctx);
        this._drawXPText(ctx);
    }

    /**
     * Draws XP bar background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawBarBackground(ctx) {
        ctx.fillStyle = '#333333';
        ctx.fillRect(this.barX, this.barY, this.barWidth, this.barHeight);
    }

    /**
     * Draws XP progress fill
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawBarProgress(ctx) {
        ctx.fillStyle = '#00FF88';
        ctx.fillRect(this.barX, this.barY, this.barWidth * this.progress, this.barHeight);
    }

    /**
     * Draws XP bar border
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawBarBorder(ctx) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = mobileUI.isMobile ? 1 : 2;
        ctx.strokeRect(this.barX, this.barY, this.barWidth, this.barHeight);
    }

    /**
     * Draws XP text on the bar
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawXPText(ctx) {
        ctx.fillStyle = '#FFFFFF';
        const xpFontSize = mobileUI.isMobile ? 18 : 14;
        ctx.font = `bold ${mobileUI.getScaledFontSize(xpFontSize)}px Arial`;
        ctx.textAlign = 'center';

        const textY = this.barY + this.barHeight / 2 + mobileUI.getScaledFontSize(xpFontSize) / 3;
        ctx.fillText(`${this.currentXP} / ${this.xpToNext} XP`, this.barX + this.barWidth / 2, textY);
    }

    /**
     * Draws level text and control information
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawLevelText(ctx) {
        this._drawLevelDisplay(ctx);
        this._drawControlsInfo(ctx);
        this._drawAudioPrompt(ctx);
    }

    /**
     * Draws the level display text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawLevelDisplay(ctx) {
        ctx.fillStyle = '#FFD700';
        const levelFontSize = mobileUI.isMobile ? 24 : 18;
        ctx.font = `bold ${mobileUI.getScaledFontSize(levelFontSize)}px Arial`;
        ctx.textAlign = 'left';

        const levelY = this.barY - mobileUI.getScaledSize(mobileUI.isMobile ? 10 : 8);
        ctx.fillText(`Level ${this.level}`, this.barX, levelY);
    }

    /**
     * Draws control information if screen is large enough
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawControlsInfo(ctx) {
        if (mobileUI.isSmallScreen()) return;

        this._drawMovementControls(ctx);
        this._drawPauseControls(ctx);
    }

    /**
     * Draws movement control instructions
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawMovementControls(ctx) {
        ctx.fillStyle = '#CCCCCC';
        const infoFontSize = mobileUI.isMobile ? 16 : 12;
        ctx.font = `${mobileUI.getScaledFontSize(infoFontSize)}px Arial`;

        const controlText = mobileUI.isMobile
            ? `Use joystick to move, weapon auto-fires`
            : `Use WASD to move, weapon auto-fires`;

        ctx.fillText(controlText, this.barX, this.barY + this.barHeight + 60);
    }

    /**
     * Draws pause control instructions
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawPauseControls(ctx) {
        const pauseText = mobileUI.isMobile
            ? `Press pause button | Touch to enable sound`
            : `Press M to ${soundManager.isEnabled ? 'mute' : 'unmute'} sound | ESC to pause`;

        ctx.fillText(pauseText, this.barX, this.barY + this.barHeight + 75);
    }

    /**
     * Draws audio interaction prompt if needed
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawAudioPrompt(ctx) {
        if (!soundManager.userHasInteracted && soundManager.bgmStartPending) {
            ctx.fillStyle = '#FFD700';
            ctx.font = `bold ${mobileUI.getScaledFontSize(14)}px Arial`;

            const audioText = mobileUI.isMobile
                ? `🎵 Tap to enable music`
                : `🎵 Click anywhere or press any key to enable music`;

            const yOffset = mobileUI.isSmallScreen() ? 35 : 95;
            ctx.fillText(audioText, this.barX, this.barY + this.barHeight + yOffset);
        }
    }
}
