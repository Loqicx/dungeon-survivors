import { events } from './Events.class.js';
import { GameObject } from './GameObject.class.js';
import { Vector2 } from './Vector2.class.js';

export class Camera extends GameObject {
    constructor(x, y) {
        super({});

        this.destinationPosition = new Vector2(x, y);

        // Dynamic canvas size (will be set when canvas is available)
        this.canvasWidth = 1024; // fallback values
        this.canvasHeight = 768;
        this.canvasSizeInitialized = false;
        this.hasInitialCentering = false; // Track if we've done initial centering

        events.on('PLAYER_POSITION', this, (playerPosition) => {
            this.destinationPosition = playerPosition;

            // Do initial centering on first player position update
            if (!this.hasInitialCentering) {
                this.initializeCanvasSize();
                this.centerOnPlayerImmediate(playerPosition);
                this.hasInitialCentering = true;
                // Also set destination position to avoid step() interference
                this.destinationPosition = new Vector2(playerPosition.x, playerPosition.y);
            }
        });

        // Listen for game start to reset centering flag
        events.on('START_GAME', this, () => {
            this.hasInitialCentering = false; // Reset flag for new game
            this.initializeCanvasSize();
        });

        // Initialize canvas size when game starts
        this.initializeCanvasSize();
    }

    initializeCanvasSize() {
        // Get the design dimensions, not the scaled canvas dimensions
        const canvas = document.querySelector('canvas');
        if (canvas) {
            // Use CSS size which represents the design dimensions (1024x768)
            // instead of canvas.width/height which are scaled by DPI
            const computedStyle = getComputedStyle(canvas);
            this.canvasWidth = parseInt(computedStyle.width);
            this.canvasHeight = parseInt(computedStyle.height);
            this.canvasSizeInitialized = true;
        } else {
            // If canvas not ready, try again on next frame
            requestAnimationFrame(() => this.initializeCanvasSize());
        }
    }

    lookAt(position) {
        this.destinationPosition = position;
    }

    alignCameraToPosition(playerPosition) {
        // Ensure canvas size is initialized
        if (!this.canvasSizeInitialized) {
            this.initializeCanvasSize();
        }

        const playerSizeCenter = 0;
        const halfWidth = -playerSizeCenter + this.canvasWidth / 2;
        const halfHeight = -playerSizeCenter + this.canvasHeight / 2;

        const cameraDestination = new Vector2(-playerPosition.x + halfWidth, -playerPosition.y + halfHeight);

        // Use smooth movement normally
        this.moveCamera(cameraDestination);
    }

    moveCamera(position) {
        this.position = Vector2.lerp(position, this.position, 0.95);
    }

    moveCameraImmediate(position) {
        // Move camera immediately without lerping (for game start)
        this.position = new Vector2(position.x, position.y);
    }

    centerOnPlayerImmediate(playerPosition) {
        // Ensure canvas size is initialized
        if (!this.canvasSizeInitialized) {
            this.initializeCanvasSize();
        }

        const playerSizeCenter = 0;
        const halfWidth = -playerSizeCenter + this.canvasWidth / 2;
        const halfHeight = -playerSizeCenter + this.canvasHeight / 2;

        const cameraDestination = new Vector2(-playerPosition.x + halfWidth, -playerPosition.y + halfHeight);
        this.moveCameraImmediate(cameraDestination);
    }

    step(deltaTime) {
        super.step(deltaTime);

        // Always follow the player smoothly
        this.alignCameraToPosition(this.destinationPosition);
    }
}
