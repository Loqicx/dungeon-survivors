// Highscore Management System
export class HighscoreManager {
    constructor() {
        this.storageKey = 'dungeon-survivors-highscore';
        this.currentScore = 0;
        this.startTime = Date.now();
        this.enemiesKilled = 0;
        this.levelReached = 1;
    }

    // Load highscore from localStorage
    getHighscore() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : this.getDefaultHighscore();
        } catch (error) {
            console.warn('Error loading highscore:', error);
            return this.getDefaultHighscore();
        }
    }

    // Default highscore structure
    getDefaultHighscore() {
        return {
            score: 0,
            level: 1,
            enemiesKilled: 0,
            survivalTime: 0,
            date: new Date().toLocaleDateString(),
        };
    }

    // Save new highscore to localStorage
    saveHighscore(scoreData) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(scoreData));
            return true;
        } catch (error) {
            console.warn('Error saving highscore:', error);
            return false;
        }
    }

    // Update current game stats
    updateStats(level, enemiesKilled) {
        this.levelReached = level;
        this.enemiesKilled = enemiesKilled;
        this.currentScore = this.calculateScore();
    }

    // Calculate score based on various factors
    calculateScore() {
        const survivalTime = Math.floor((Date.now() - this.startTime) / 1000); // seconds

        // Score formula: level * 100 + enemies * 10 + survival time
        return this.levelReached * 100 + this.enemiesKilled * 10 + survivalTime;
    }

    // Get current game session data
    getCurrentSessionData() {
        const survivalTime = Math.floor((Date.now() - this.startTime) / 1000);

        return {
            score: this.calculateScore(),
            level: this.levelReached,
            enemiesKilled: this.enemiesKilled,
            survivalTime: survivalTime,
            date: new Date().toLocaleDateString(),
        };
    }

    // Check if current score is a new highscore
    isNewHighscore() {
        const currentHighscore = this.getHighscore();
        const currentScore = this.calculateScore();
        return currentScore > currentHighscore.score;
    }

    // Handle game over and potentially save new highscore
    handleGameOver() {
        const currentSession = this.getCurrentSessionData();
        const currentHighscore = this.getHighscore();

        if (currentSession.score > currentHighscore.score) {
            this.saveHighscore(currentSession);
            return {
                isNewHighscore: true,
                currentSession: currentSession,
                previousHighscore: currentHighscore,
            };
        }

        return {
            isNewHighscore: false,
            currentSession: currentSession,
            currentHighscore: currentHighscore,
        };
    }

    // Reset for new game
    resetSession() {
        this.currentScore = 0;
        this.startTime = Date.now();
        this.enemiesKilled = 0;
        this.levelReached = 1;
    }

    // Format time for display (MM:SS)
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

// Global instance
export const highscoreManager = new HighscoreManager();
