// Global game state management
export class GameState {
    constructor() {
        this.isPaused = false;
        this.isGameStarted = false;
        this.isInMenu = true;
        this.isGameOver = false;
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    startGame() {
        this.isGameStarted = true;
        this.isInMenu = false;
        this.isPaused = false;
        this.isGameOver = false;
    }

    showMenu() {
        this.isInMenu = true;
        this.isPaused = true;
    }

    gameOver() {
        this.isGameOver = true;
        this.isPaused = true;
    }

    isGameplayActive() {
        return this.isGameStarted && !this.isPaused && !this.isInMenu && !this.isGameOver;
    }
}

// Global instance
export const gameState = new GameState();
