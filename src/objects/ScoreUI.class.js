import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { events } from '../Events.class.js';
import { highscoreManager } from '../HighscoreManager.class.js';
import { mobileUI } from '../MobileUI.class.js';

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
        const layout = mobileUI.getUILayout();
        const panel = layout.scorePanel;

        const panelX = panel.position.x;
        const panelY = panel.position.y;
        const panelWidth = panel.width;
        const panelHeight = panel.height;

        // Panel background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

        // Panel border
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = mobileUI.isMobile ? 1 : 2;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        // Title - larger on mobile
        ctx.fillStyle = '#FFD700';
        ctx.font = `bold ${mobileUI.getScaledFontSize(mobileUI.isMobile ? 20 : 16)}px Arial`;
        ctx.textAlign = 'left';
        ctx.fillText('Current Session', panelX + 10, panelY + 30);

        // Current stats - larger on mobile
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${mobileUI.getScaledFontSize(mobileUI.isMobile ? 18 : 14)}px Arial`;

        const lineHeight = mobileUI.getScaledSize(mobileUI.isMobile ? 25 : 20);
        let textY = panelY + 60;

        ctx.fillText(`Score: ${highscoreManager.calculateScore()}`, panelX + 10, textY);
        textY += lineHeight;
        ctx.fillText(`Level: ${this.currentLevel}`, panelX + 10, textY);
        textY += lineHeight;
        ctx.fillText(`Enemies: ${this.enemiesKilled}`, panelX + 10, textY);

        // Only show time if there's space
        if (!mobileUI.isSmallScreen()) {
            textY += lineHeight;
            const survivalTime = Math.floor((Date.now() - highscoreManager.startTime) / 1000);
            ctx.fillText(`Time: ${highscoreManager.formatTime(survivalTime)}`, panelX + 10, textY);
        }
    }

    drawHighscorePanel(ctx) {
        // Don't show highscore panel on small screens to save space
        if (mobileUI.isSmallScreen()) return;

        const highscore = highscoreManager.getHighscore();
        const layout = mobileUI.getUILayout();
        const panel = layout.scorePanel;

        const panelX = panel.position.x;
        const panelY = panel.position.y + panel.height + 20;
        const panelWidth = panel.width;
        const panelHeight = mobileUI.getScaledSize(80);

        // Panel background
        ctx.fillStyle = 'rgba(40, 40, 40, 0.8)';
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

        // Panel border
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = `bold ${mobileUI.getScaledFontSize(14)}px Arial`;
        ctx.textAlign = 'left';
        ctx.fillText('Best Score', panelX + 10, panelY + 20);

        // Highscore stats
        ctx.fillStyle = '#CCCCCC';
        ctx.font = `${mobileUI.getScaledFontSize(12)}px Arial`;

        let textY = panelY + 40;
        ctx.fillText(`${highscore.score} pts (Lvl ${highscore.level})`, panelX + 10, textY);
        textY += 18;
        ctx.fillText(`${highscore.enemiesKilled} enemies killed`, panelX + 10, textY);
    }
}
