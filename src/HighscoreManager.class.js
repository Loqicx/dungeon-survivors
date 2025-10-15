/**
 * Highscore management system for tracking and persisting player scores
 */
export class HighscoreManager {
    /**
     * Creates a highscore manager instance
     */
    constructor() {
        this._initializeStorage();
        this._initializeGameSession();
    }

    /**
     * Initializes storage configuration
     * @private
     */
    _initializeStorage() {
        this.storageKey = 'dungeon-survivors-highscore';
    }

    /**
     * Initializes current game session tracking
     * @private
     */
    _initializeGameSession() {
        this.currentScore = 0;
        this.startTime = Date.now();
        this.enemiesKilled = 0;
        this.levelReached = 1;
    }

    /**
     * Loads highscore from localStorage
     * @returns {Object} Highscore data or default values
     */
    getHighscore() {
        try {
            return this._loadStoredHighscore();
        } catch (error) {
            console.warn('Error loading highscore:', error);
            return this.getDefaultHighscore();
        }
    }

    /**
     * Loads highscore from storage with fallback
     * @returns {Object} Parsed highscore data
     * @private
     */
    _loadStoredHighscore() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : this.getDefaultHighscore();
    }

    /**
     * Gets default highscore structure
     * @returns {Object} Default highscore data
     */
    getDefaultHighscore() {
        return {
            score: 0,
            level: 1,
            enemiesKilled: 0,
            survivalTime: 0,
            date: new Date().toLocaleDateString(),
        };
    }

    /**
     * Saves new highscore to localStorage
     * @param {Object} scoreData - Score data to save
     * @returns {boolean} True if save was successful
     */
    saveHighscore(scoreData) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(scoreData));
            return true;
        } catch (error) {
            console.warn('Error saving highscore:', error);
            return false;
        }
    }

    /**
     * Updates current game statistics
     * @param {number} level - Current player level
     * @param {number} enemiesKilled - Number of enemies defeated
     */
    updateStats(level, enemiesKilled) {
        this.levelReached = level;
        this.enemiesKilled = enemiesKilled;
        this.currentScore = this.calculateScore();
    }

    /**
     * Calculates score based on various game factors
     * @returns {number} Calculated total score
     */
    calculateScore() {
        const survivalTime = this._getSurvivalTime();
        return this._computeScoreFormula(survivalTime);
    }

    /**
     * Gets survival time in seconds
     * @returns {number} Survival time in seconds
     * @private
     */
    _getSurvivalTime() {
        return Math.floor((Date.now() - this.startTime) / 1000);
    }

    /**
     * Computes score using the scoring formula
     * @param {number} survivalTime - Time survived in seconds
     * @returns {number} Calculated score
     * @private
     */
    _computeScoreFormula(survivalTime) {
        return this.levelReached * 100 + this.enemiesKilled * 10 + survivalTime;
    }

    /**
     * Gets current game session data
     * @returns {Object} Current session statistics
     */
    getCurrentSessionData() {
        const survivalTime = this._getSurvivalTime();

        return {
            score: this.calculateScore(),
            level: this.levelReached,
            enemiesKilled: this.enemiesKilled,
            survivalTime: survivalTime,
            date: new Date().toLocaleDateString(),
        };
    }

    /**
     * Checks if current score is a new highscore
     * @returns {boolean} True if current score beats highscore
     */
    isNewHighscore() {
        const currentHighscore = this.getHighscore();
        const currentScore = this.calculateScore();
        return currentScore > currentHighscore.score;
    }

    /**
     * Handles game over and potentially saves new highscore
     * @returns {Object} Game over result with highscore status
     */
    handleGameOver() {
        const currentSession = this.getCurrentSessionData();
        const currentHighscore = this.getHighscore();

        if (this._isScoreHigherThanCurrent(currentSession, currentHighscore)) {
            return this._handleNewHighscore(currentSession, currentHighscore);
        }

        return this._handleRegularGameOver(currentSession, currentHighscore);
    }

    /**
     * Checks if session score is higher than current highscore
     * @param {Object} currentSession - Current game session data
     * @param {Object} currentHighscore - Current highscore data
     * @returns {boolean} True if session score is higher
     * @private
     */
    _isScoreHigherThanCurrent(currentSession, currentHighscore) {
        return currentSession.score > currentHighscore.score;
    }

    /**
     * Handles new highscore scenario
     * @param {Object} currentSession - Current game session data
     * @param {Object} currentHighscore - Previous highscore data
     * @returns {Object} New highscore result
     * @private
     */
    _handleNewHighscore(currentSession, currentHighscore) {
        this.saveHighscore(currentSession);
        return {
            isNewHighscore: true,
            currentSession: currentSession,
            previousHighscore: currentHighscore,
        };
    }

    /**
     * Handles regular game over (no new highscore)
     * @param {Object} currentSession - Current game session data
     * @param {Object} currentHighscore - Current highscore data
     * @returns {Object} Regular game over result
     * @private
     */
    _handleRegularGameOver(currentSession, currentHighscore) {
        return {
            isNewHighscore: false,
            currentSession: currentSession,
            currentHighscore: currentHighscore,
        };
    }

    /**
     * Resets session for new game
     */
    resetSession() {
        this._initializeGameSession();
    }

    /**
     * Formats time for display in MM:SS format
     * @param {number} seconds - Time in seconds
     * @returns {string} Formatted time string
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

// Global instance
export const highscoreManager = new HighscoreManager();
