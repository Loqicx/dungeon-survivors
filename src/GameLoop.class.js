import { gameState } from './GameState.js';

export class GameLoop {
    constructor(update, render) {
        this.lastFraneTime = 0;
        this.totalTime = 0; // Needed for fixed updates.
        this.targetFps = 60;
        this.timeStep = 1000 / this.targetFps;

        this.update = update;
        this.render = render;

        this.reqAnimationFrameId = null;
        this.isRunning = false;
    }

    mainGameLoop = (timestamp) => {
        if (!this.isRunning) return;

        let deltaTime = timestamp - this.lastFraneTime;
        this.lastFraneTime = timestamp;

        // Only update game logic if not paused
        if (!gameState.isPaused) {
            this.totalTime += deltaTime;

            while (this.totalTime >= this.timeStep) {
                this.update(this.timeStep);
                this.totalTime -= this.timeStep;
            }
        }

        // Always render (so menus can be shown)
        this.render();

        this.reqAnimationFrameId = requestAnimationFrame(this.mainGameLoop);
    };

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.reqAnimationFrameId = requestAnimationFrame(this.mainGameLoop);
        }
    }

    stop() {
        if (this.reqAnimationFrameId) {
            cancelAnimationFrame(this.reqAnimationFrameId);
        }
        this.isRunning = false;
    }
}
