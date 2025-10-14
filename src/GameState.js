// Global game state management
import { events } from './Events.class.js';

export class GameState {
    constructor() {
        this.isPaused = false;
        this.isGameStarted = false;
        this.isInMenu = true;
        this.isGameOver = false;
    }

    pause() {
        this.isPaused = true;
        events.emit('GAME_STATE_CHANGED');
    }

    resume() {
        this.isPaused = false;
        events.emit('GAME_STATE_CHANGED');
    }

    startGame() {
        this.isGameStarted = true;
        this.isInMenu = false;
        this.isPaused = false;
        this.isGameOver = false;
        events.emit('GAME_STATE_CHANGED');
    }

    showMenu() {
        this.isInMenu = true;
        this.isPaused = true;
        events.emit('GAME_STATE_CHANGED');
    }

    gameOver() {
        this.isGameOver = true;
        this.isPaused = true;
        events.emit('GAME_STATE_CHANGED');
    }

    isGameplayActive() {
        return this.isGameStarted && !this.isPaused && !this.isInMenu && !this.isGameOver;
    }
}

// Global instance
export const gameState = new GameState();
