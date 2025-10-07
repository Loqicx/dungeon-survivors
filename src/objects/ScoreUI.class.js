import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { events } from '../Events.class.js';
import { highscoreManager } from '../HighscoreManager.class.js';

export class ScoreUI extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.currentLevel = 1;
        this.enemiesKilled = 0;

        // Listen for level changes and enemy deaths
        events.on('LEVEL_UP', this, this.onLevelUp.bind(this));
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    onLevelUp(levelData) {
        this.currentLevel = levelData.level;
        this.updateHighscoreManager();
    }

    onEnemyDied(enemyData) {
        this.enemiesKilled++;
        this.updateHighscoreManager();
    }

    updateHighscoreManager() {
        highscoreManager.updateStats(this.currentLevel, this.enemiesKilled);
    }

    draw(ctx, x, y) {
        // Save context
        ctx.save();

        // Reset transform to draw UI in screen space
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.drawScorePanel(ctx);
        this.drawHighscorePanel(ctx);

        // Restore context
        ctx.restore();
    }

    drawScorePanel(ctx) {
        const panelX = ctx.canvas.width - 220;
        const panelY = 20;

        // Panel background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(panelX, panelY, 200, 120);

        // Panel border
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX, panelY, 200, 120);

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Current Session', panelX + 10, panelY + 25);

        // Current stats
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '14px Arial';

        let textY = panelY + 50;
        ctx.fillText(`Score: ${highscoreManager.calculateScore()}`, panelX + 10, textY);
        textY += 20;
        ctx.fillText(`Level: ${this.currentLevel}`, panelX + 10, textY);
        textY += 20;
        ctx.fillText(`Enemies: ${this.enemiesKilled}`, panelX + 10, textY);
        textY += 20;

        const survivalTime = Math.floor((Date.now() - highscoreManager.startTime) / 1000);
        ctx.fillText(`Time: ${highscoreManager.formatTime(survivalTime)}`, panelX + 10, textY);
    }

    drawHighscorePanel(ctx) {
        const highscore = highscoreManager.getHighscore();
        const panelX = ctx.canvas.width - 220;
        const panelY = 160;

        // Panel background
        ctx.fillStyle = 'rgba(40, 40, 40, 0.8)';
        ctx.fillRect(panelX, panelY, 200, 80);

        // Panel border
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, 200, 80);

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Best Score', panelX + 10, panelY + 20);

        // Highscore stats
        ctx.fillStyle = '#CCCCCC';
        ctx.font = '12px Arial';

        let textY = panelY + 40;
        ctx.fillText(`${highscore.score} pts (Lvl ${highscore.level})`, panelX + 10, textY);
        textY += 18;
        ctx.fillText(`${highscore.enemiesKilled} enemies killed`, panelX + 10, textY);
    }
}
