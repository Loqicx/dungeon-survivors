import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { events } from '../Events.class.js';
import { highscoreManager } from '../HighscoreManager.class.js';
import { gameState } from '../GameState.js';

/**
 * Game over menu displayed when player dies
 * @extends GameObject
 */
export class GameOverMenu extends GameObject {
    /**
     * Creates a new game over menu
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.isVisible = false;
        this.gameOverData = null;
        this._initializeButton();
        this._setupEventListeners();
    }

    /**
     * Initializes the restart button configuration
     * @private
     */
    _initializeButton() {
        this.restartButton = {
            x: 0, // Will be dynamically set to canvas center
            y: 0, // Will be dynamically set
            width: 200,
            height: 50,
            text: 'Restart Game',
        };
    }

    /**
     * Sets up event listeners for the menu
     * @private
     */
    _setupEventListeners() {
        events.on('PLAYER_DIED', this, this.showGameOver.bind(this));
        events.on('MOUSE_CLICK', this, this.handleClick.bind(this));
    }

    /**
     * Shows the game over menu with current statistics
     */
    showGameOver() {
        this._processGameOverData();
        this._showMenu();
        this._updateGameState();
    }

    /**
     * Processes game over data from highscore manager
     * @private
     */
    _processGameOverData() {
        this.gameOverData = highscoreManager.handleGameOver();
    }

    /**
     * Makes the menu visible
     * @private
     */
    _showMenu() {
        this.isVisible = true;
    }

    /**
     * Updates game state to game over
     * @private
     */
    _updateGameState() {
        gameState.gameOver();
    }

    /**
     * Handles mouse click events
     * @param {Object} clickData - Click event data with x, y coordinates
     */
    handleClick(clickData) {
        if (!this.isVisible) return;

        if (this._isRestartButtonClicked(clickData)) {
            this.restartGame();
        }
    }

    /**
     * Checks if restart button was clicked
     * @param {Object} clickData - Click event data
     * @returns {boolean} True if restart button was clicked
     * @private
     */
    _isRestartButtonClicked(clickData) {
        const { x, y } = clickData;
        const bounds = this._getButtonBounds();

        return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    }

    /**
     * Gets restart button bounds
     * @returns {Object} Button bounds with left, right, top, bottom
     * @private
     */
    _getButtonBounds() {
        const left = this.restartButton.x - this.restartButton.width / 2;
        const right = left + this.restartButton.width;
        const top = this.restartButton.y - this.restartButton.height / 2;
        const bottom = top + this.restartButton.height;

        return { left, right, top, bottom };
    }

    /**
     * Restarts the game by resetting state and reloading page
     */
    restartGame() {
        this._hideMenu();
        this._resetGameData();
        this._resetGameState();
        this._reloadPage();
    }

    /**
     * Hides the game over menu
     * @private
     */
    _hideMenu() {
        this.isVisible = false;
    }

    /**
     * Resets game over data and highscore session
     * @private
     */
    _resetGameData() {
        this.gameOverData = null;
        highscoreManager.resetSession();
    }

    /**
     * Resets game state to start game
     * @private
     */
    _resetGameState() {
        gameState.startGame();
    }

    /**
     * Reloads the page to restart the game
     * @private
     */
    _reloadPage() {
        window.location.reload();
    }

    /**
     * Draws the game over menu
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position (unused in UI)
     * @param {number} y - Y position (unused in UI)
     */
    draw(ctx, x, y) {
        if (!this.isVisible || !this.gameOverData) return;

        this._setupScreenSpaceRendering(ctx);
        this._renderGameOverScreen(ctx);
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
     * Renders complete game over screen
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _renderGameOverScreen(ctx) {
        this._drawOverlay(ctx);
        this._drawGameOverContent(ctx);
    }

    /**
     * Draws semi-transparent background overlay
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawOverlay(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    /**
     * Draws main game over content
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawGameOverContent(ctx) {
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;

        this._drawTitle(ctx, centerX, centerY);
        this._drawHighscoreIndicator(ctx, centerX, centerY);
        this._drawSessionStats(ctx, centerX, centerY);
        this._drawHighscoreTable(ctx, centerX, centerY);
        this._drawRestartButton(ctx, centerX, centerY);
    }

    /**
     * Draws the game over title
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawTitle(ctx, centerX, centerY) {
        ctx.fillStyle = '#FF4444';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', centerX, centerY - 150);
    }

    /**
     * Draws new highscore indicator if applicable
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawHighscoreIndicator(ctx, centerX, centerY) {
        if (this.gameOverData.isNewHighscore) {
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🏆 NEW HIGHSCORE! 🏆', centerX, centerY - 100);
        }
    }

    /**
     * Draws current session statistics
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawSessionStats(ctx, centerX, centerY) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';

        let statsY = centerY - 50;
        const session = this.gameOverData.currentSession;

        ctx.fillText(`Final Score: ${session.score}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(`Level Reached: ${session.level}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(`Enemies Killed: ${session.enemiesKilled}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(`Survival Time: ${highscoreManager.formatTime(session.survivalTime)}`, centerX, statsY);
    }

    /**
     * Draws highscore comparison table
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawHighscoreTable(ctx, centerX, centerY) {
        if (!this.gameOverData.isNewHighscore) {
            this._drawCurrentHighscore(ctx, centerX, centerY);
        }
    }

    /**
     * Draws current highscore information
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawCurrentHighscore(ctx, centerX, centerY) {
        ctx.fillStyle = '#CCCCCC';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';

        let statsY = centerY + 50;
        const highscore = this.gameOverData.currentHighscore;

        ctx.fillText('Current Highscore:', centerX, statsY);
        statsY += 30;
        ctx.fillText(`Score: ${highscore.score}`, centerX, statsY);
        statsY += 25;
        ctx.fillText(`Level: ${highscore.level}`, centerX, statsY);
    }

    /**
     * Draws the restart button
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} centerX - Center X position
     * @param {number} centerY - Center Y position
     * @private
     */
    _drawRestartButton(ctx, centerX, centerY) {
        this.restartButton.x = centerX;
        this.restartButton.y = centerY + 150;
        this.drawButton(ctx, this.restartButton);
    }

    /**
     * Draws a button with background, border and text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} button - Button configuration object
     */
    drawButton(ctx, button) {
        this._drawButtonBackground(ctx, button);
        this._drawButtonBorder(ctx, button);
        this._drawButtonText(ctx, button);
    }

    /**
     * Draws button background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} button - Button configuration
     * @private
     */
    _drawButtonBackground(ctx, button) {
        const posX = button.x - button.width / 2;
        const posY = button.y - button.height / 2;

        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(posX, posY, button.width, button.height);
    }

    /**
     * Draws button border
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} button - Button configuration
     * @private
     */
    _drawButtonBorder(ctx, button) {
        const posX = button.x - button.width / 2;
        const posY = button.y - button.height / 2;

        ctx.strokeStyle = '#45a049';
        ctx.lineWidth = 2;
        ctx.strokeRect(posX, posY, button.width, button.height);
    }

    /**
     * Draws button text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} button - Button configuration
     * @private
     */
    _drawButtonText(ctx, button) {
        const posX = button.x - button.width / 2;
        const posY = button.y - button.height / 2;

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(button.text, posX + button.width / 2, posY + button.height / 2 + 6);
    }
}
