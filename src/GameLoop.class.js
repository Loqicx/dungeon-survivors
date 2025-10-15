import { gameState } from './GameState.js';

/**
 * Game loop class handling fixed timestep updates and rendering
 */
export class GameLoop {
    /**
     * Creates a new GameLoop instance
     * @param {Function} update - Update function to call each frame
     * @param {Function} render - Render function to call each frame
     */
    constructor(update, render) {
        this._initializeTimingProperties();
        this._initializeCallbacks(update, render);
        this._initializeStateProperties();
    }

    /**
     * Initializes timing-related properties
     * @private
     */
    _initializeTimingProperties() {
        this.lastFraneTime = 0;
        this.totalTime = 0;
        this.targetFps = 60;
        this.timeStep = 1000 / this.targetFps;
    }

    /**
     * Initializes callback functions
     * @param {Function} update - Update callback
     * @param {Function} render - Render callback
     * @private
     */
    _initializeCallbacks(update, render) {
        this.update = update;
        this.render = render;
    }

    /**
     * Initializes state properties
     * @private
     */
    _initializeStateProperties() {
        this.reqAnimationFrameId = null;
        this.isRunning = false;
    }

    /**
     * Main game loop function called by requestAnimationFrame
     * @param {number} timestamp - Current timestamp from requestAnimationFrame
     */
    mainGameLoop = (timestamp) => {
        if (!this.isRunning) return;

        const deltaTime = this._calculateDeltaTime(timestamp);
        this._processGameUpdates(deltaTime);
        this._processRendering();
        this._scheduleNextFrame();
    };

    /**
     * Calculates delta time since last frame
     * @param {number} timestamp - Current timestamp
     * @returns {number} Delta time in milliseconds
     * @private
     */
    _calculateDeltaTime(timestamp) {
        const deltaTime = timestamp - this.lastFraneTime;
        this.lastFraneTime = timestamp;
        return deltaTime;
    }

    /**
     * Processes game updates using fixed timestep when not paused
     * @param {number} deltaTime - Time since last frame
     * @private
     */
    _processGameUpdates(deltaTime) {
        if (!gameState.isPaused) {
            this.totalTime += deltaTime;
            this._executeFixedTimeStepUpdates();
        }
    }

    /**
     * Executes update calls using fixed timestep
     * @private
     */
    _executeFixedTimeStepUpdates() {
        while (this.totalTime >= this.timeStep) {
            this.update(this.timeStep);
            this.totalTime -= this.timeStep;
        }
    }

    /**
     * Processes rendering (always called for menus)
     * @private
     */
    _processRendering() {
        this.render();
    }

    /**
     * Schedules the next frame
     * @private
     */
    _scheduleNextFrame() {
        this.reqAnimationFrameId = requestAnimationFrame(this.mainGameLoop);
    }

    /**
     * Starts the game loop if not already running
     */
    start() {
        if (!this.isRunning) {
            this._initiateGameLoop();
        }
    }

    /**
     * Initiates the game loop
     * @private
     */
    _initiateGameLoop() {
        this.isRunning = true;
        this.reqAnimationFrameId = requestAnimationFrame(this.mainGameLoop);
    }

    /**
     * Stops the game loop and cancels pending animation frames
     */
    stop() {
        this._cancelAnimationFrame();
        this.isRunning = false;
    }

    /**
     * Cancels the current animation frame request
     * @private
     */
    _cancelAnimationFrame() {
        if (this.reqAnimationFrameId) {
            cancelAnimationFrame(this.reqAnimationFrameId);
        }
    }
}
