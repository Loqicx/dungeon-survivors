import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { events } from '../Events.class.js';
import { highscoreManager } from '../HighscoreManager.class.js';
import { gameState } from '../GameState.js';

export class GameOverMenu extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.isVisible = false;
        this.gameOverData = null;
        this.restartButton = {
            x: 0, // Will be dynamically set to canvas center
            y: 0, // Will be dynamically set
            width: 200,
            height: 50,
            text: 'Restart Game',
        };

        // Listen for game over
        events.on('PLAYER_DIED', this, this.showGameOver.bind(this));

        // Listen for mouse clicks
        events.on('MOUSE_CLICK', this, this.handleClick.bind(this));
    }

    showGameOver() {
        this.gameOverData = highscoreManager.handleGameOver();
        this.isVisible = true;

        // Set game state to game over
        gameState.gameOver();
    }

    handleClick(clickData) {
        if (!this.isVisible) return;

        const { x, y } = clickData;
        let buttonPosX = this.restartButton.x - this.restartButton.width / 2;
        let buttonPosY = this.restartButton.y - this.restartButton.height / 2;

        // Check if restart button was clicked
        if (
            x >= buttonPosX &&
            x <= buttonPosX + this.restartButton.width &&
            y >= buttonPosY &&
            y <= buttonPosY + this.restartButton.height
        ) {
            this.restartGame();
        }
    }

    restartGame() {
        this.isVisible = false;
        this.gameOverData = null;
        highscoreManager.resetSession();

        // Reset game state before reloading
        gameState.startGame();
        window.location.reload();
    }

    draw(ctx, x, y) {
        if (!this.isVisible || !this.gameOverData) return;

        // Save context
        ctx.save();

        // Reset transform to draw UI in screen space
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Main container
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;

        // Game Over title
        ctx.fillStyle = '#FF4444';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', centerX, centerY - 150);

        // New Highscore indicator
        if (this.gameOverData.isNewHighscore) {
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 24px Arial';
            ctx.fillText('🏆 NEW HIGHSCORE! 🏆', centerX, centerY - 100);
        }

        // Current session stats - CENTER ALIGNED
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center'; // Always center aligned

        let statsY = centerY - 50;

        ctx.fillText(`Final Score: ${this.gameOverData.currentSession.score}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(`Level Reached: ${this.gameOverData.currentSession.level}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(`Enemies Killed: ${this.gameOverData.currentSession.enemiesKilled}`, centerX, statsY);
        statsY += 30;
        ctx.fillText(
            `Survival Time: ${highscoreManager.formatTime(this.gameOverData.currentSession.survivalTime)}`,
            centerX,
            statsY
        );

        // Highscore comparison - CENTER ALIGNED
        if (!this.gameOverData.isNewHighscore) {
            ctx.fillStyle = '#CCCCCC';
            ctx.font = '18px Arial';
            ctx.textAlign = 'center'; // Always center aligned
            statsY += 50;
            ctx.fillText('Current Highscore:', centerX, statsY);
            statsY += 30;
            ctx.fillText(`Score: ${this.gameOverData.currentHighscore.score}`, centerX, statsY);
            statsY += 25;
            ctx.fillText(`Level: ${this.gameOverData.currentHighscore.level}`, centerX, statsY);
        }

        // Restart button - CENTER ALIGNED
        this.restartButton.x = centerX;
        this.restartButton.y = centerY + 150;
        this.drawButton(ctx, this.restartButton);

        // Restore context
        ctx.restore();
    }

    drawButton(ctx, button) {
        let posX = button.x - button.width / 2;
        let posY = button.y - button.height / 2;
        // Button background
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(posX, posY, button.width, button.height);

        // Button border
        ctx.strokeStyle = '#45a049';
        ctx.lineWidth = 2;
        ctx.strokeRect(posX, posY, button.width, button.height);

        // Button text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(button.text, posX + button.width / 2, posY + button.height / 2 + 6);
    }
}
