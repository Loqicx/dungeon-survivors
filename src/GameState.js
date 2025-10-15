// Global game state management
import { events } from './Events.class.js';

/**
 * Game state management class handling game flow and states
 */
export class GameState {
    /**
     * Creates a new GameState instance
     */
    constructor() {
        this._initializeGameStates();
    }

    /**
     * Initializes all game state flags
     * @private
     */
    _initializeGameStates() {
        this.isPaused = false;
        this.isGameStarted = false;
        this.isInMenu = true;
        this.isGameOver = false;
    }

    /**
     * Pauses the game and emits state change event
     */
    pause() {
        this.isPaused = true;
        this._emitStateChange();
    }

    /**
     * Resumes the game and emits state change event
     */
    resume() {
        this.isPaused = false;
        this._emitStateChange();
    }

    /**
     * Starts the game and resets relevant states
     */
    startGame() {
        this.isGameStarted = true;
        this.isInMenu = false;
        this.isPaused = false;
        this.isGameOver = false;
        this._emitStateChange();
    }

    /**
     * Shows menu and pauses the game
     */
    showMenu() {
        this.isInMenu = true;
        this.isPaused = true;
        this._emitStateChange();
    }

    /**
     * Triggers game over state
     */
    gameOver() {
        this.isGameOver = true;
        this.isPaused = true;
        this._emitStateChange();
    }

    /**
     * Checks if gameplay is currently active
     * @returns {boolean} True if game is actively running
     */
    isGameplayActive() {
        return this.isGameStarted && !this.isPaused && !this.isInMenu && !this.isGameOver;
    }

    /**
     * Emits game state change event
     * @private
     */
    _emitStateChange() {
        events.emit('GAME_STATE_CHANGED');
    }
}

/** @type {GameState} Global game state instance */
export const gameState = new GameState();
