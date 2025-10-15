import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { events } from '../Events.class.js';
import { highscoreManager } from '../HighscoreManager.class.js';
import { mobileUI } from '../MobileUI.class.js';

/**
 * UI component for displaying current score and highscore information
 * @extends GameObject
 */
export class ScoreUI extends GameObject {
    /**
     * Creates a score UI instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeScoreState();
        this._setupEventListeners();
    }

    /**
     * Initializes score tracking state
     * @private
     */
    _initializeScoreState() {
        this.currentLevel = 1;
        this.enemiesKilled = 0;
    }

    /**
     * Sets up event listeners for score updates
     * @private
     */
    _setupEventListeners() {
        events.on('LEVEL_UP', this, this.onLevelUp.bind(this));
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    /**
     * Handles level up events
     * @param {Object} levelData - Level up data
     */
    onLevelUp(levelData) {
        this.currentLevel = levelData.level;
        this.updateHighscoreManager();
    }

    /**
     * Handles enemy death events
     * @param {Object} enemyData - Enemy death data
     */
    onEnemyDied(enemyData) {
        this.enemiesKilled++;
        this.updateHighscoreManager();
    }

    /**
     * Updates the highscore manager with current stats
     */
    updateHighscoreManager() {
        highscoreManager.updateStats(this.currentLevel, this.enemiesKilled);
    }

    /**
     * Draws the score UI
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position (unused in UI)
     * @param {number} y - Y position (unused in UI)
     */
    draw(ctx, x, y) {
        this._setupScreenSpaceRendering(ctx);
        this._renderUIPanels(ctx);
        ctx.restore();
    }

    /**
     * Sets up screen space rendering for UI
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _setupScreenSpaceRendering(ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    /**
     * Renders all UI panels
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _renderUIPanels(ctx) {
        this.drawScorePanel(ctx);
        this.drawHighscorePanel(ctx);
    }

    /**
     * Draws the current session score panel
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawScorePanel(ctx) {
        const layout = mobileUI.getUILayout();
        const panel = layout.scorePanel;

        this._drawPanelBackground(ctx, panel);
        this._drawPanelBorder(ctx, panel);
        this._drawCurrentSessionTitle(ctx, panel);
        this._drawCurrentStats(ctx, panel);
    }

    /**
     * Draws panel background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panel - Panel layout data
     * @private
     */
    _drawPanelBackground(ctx, panel) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(panel.position.x, panel.position.y, panel.width, panel.height);
    }

    /**
     * Draws panel border
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panel - Panel layout data
     * @private
     */
    _drawPanelBorder(ctx, panel) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = mobileUI.isMobile ? 1 : 2;
        ctx.strokeRect(panel.position.x, panel.position.y, panel.width, panel.height);
    }

    /**
     * Draws current session title
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panel - Panel layout data
     * @private
     */
    _drawCurrentSessionTitle(ctx, panel) {
        ctx.fillStyle = '#FFD700';
        ctx.font = `bold ${mobileUI.getScaledFontSize(mobileUI.isMobile ? 20 : 16)}px Arial`;
        ctx.textAlign = 'left';
        ctx.fillText('Current Session', panel.position.x + 10, panel.position.y + 30);
    }

    /**
     * Draws current session statistics
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panel - Panel layout data
     * @private
     */
    _drawCurrentStats(ctx, panel) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${mobileUI.getScaledFontSize(mobileUI.isMobile ? 18 : 14)}px Arial`;

        const lineHeight = mobileUI.getScaledSize(mobileUI.isMobile ? 25 : 20);
        let textY = panel.position.y + 60;

        this._drawStatLine(ctx, `Score: ${highscoreManager.calculateScore()}`, panel.position.x + 10, textY);
        textY += lineHeight;

        this._drawStatLine(ctx, `Level: ${this.currentLevel}`, panel.position.x + 10, textY);
        textY += lineHeight;

        this._drawStatLine(ctx, `Enemies: ${this.enemiesKilled}`, panel.position.x + 10, textY);

        if (!mobileUI.isSmallScreen()) {
            textY += lineHeight;
            this._drawSurvivalTime(ctx, panel.position.x + 10, textY);
        }
    }

    /**
     * Draws a single stat line
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {string} text - Text to draw
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawStatLine(ctx, text, x, y) {
        ctx.fillText(text, x, y);
    }

    /**
     * Draws survival time if space allows
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawSurvivalTime(ctx, x, y) {
        const survivalTime = Math.floor((Date.now() - highscoreManager.startTime) / 1000);
        const timeText = `Time: ${highscoreManager.formatTime(survivalTime)}`;
        ctx.fillText(timeText, x, y);
    }

    /**
     * Draws the highscore panel (hidden on small screens)
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawHighscorePanel(ctx) {
        if (mobileUI.isSmallScreen()) return;

        const highscore = highscoreManager.getHighscore();
        const panelData = this._getHighscorePanelData();

        this._drawHighscorePanelBackground(ctx, panelData);
        this._drawHighscorePanelBorder(ctx, panelData);
        this._drawHighscoreTitle(ctx, panelData);
        this._drawHighscoreStats(ctx, panelData, highscore);
    }

    /**
     * Gets highscore panel positioning data
     * @returns {Object} Panel dimensions and position
     * @private
     */
    _getHighscorePanelData() {
        const layout = mobileUI.getUILayout();
        const panel = layout.scorePanel;

        return {
            x: panel.position.x,
            y: panel.position.y + panel.height + 20,
            width: panel.width,
            height: mobileUI.getScaledSize(80),
        };
    }

    /**
     * Draws highscore panel background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panelData - Panel positioning data
     * @private
     */
    _drawHighscorePanelBackground(ctx, panelData) {
        ctx.fillStyle = 'rgba(40, 40, 40, 0.8)';
        ctx.fillRect(panelData.x, panelData.y, panelData.width, panelData.height);
    }

    /**
     * Draws highscore panel border
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panelData - Panel positioning data
     * @private
     */
    _drawHighscorePanelBorder(ctx, panelData) {
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelData.x, panelData.y, panelData.width, panelData.height);
    }

    /**
     * Draws highscore panel title
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panelData - Panel positioning data
     * @private
     */
    _drawHighscoreTitle(ctx, panelData) {
        ctx.fillStyle = '#FFD700';
        ctx.font = `bold ${mobileUI.getScaledFontSize(14)}px Arial`;
        ctx.textAlign = 'left';
        ctx.fillText('Best Score', panelData.x + 10, panelData.y + 20);
    }

    /**
     * Draws highscore statistics
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} panelData - Panel positioning data
     * @param {Object} highscore - Highscore data
     * @private
     */
    _drawHighscoreStats(ctx, panelData, highscore) {
        ctx.fillStyle = '#CCCCCC';
        ctx.font = `${mobileUI.getScaledFontSize(12)}px Arial`;

        const scoreText = `${highscore.score} pts (Lvl ${highscore.level})`;
        const enemiesText = `${highscore.enemiesKilled} enemies killed`;

        ctx.fillText(scoreText, panelData.x + 10, panelData.y + 40);
        ctx.fillText(enemiesText, panelData.x + 10, panelData.y + 58);
    }
}
