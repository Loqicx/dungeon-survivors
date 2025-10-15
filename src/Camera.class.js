import { events } from './Events.class.js';
import { GameObject } from './GameObject.class.js';
import { Vector2 } from './Vector2.class.js';

/**
 * Camera system that follows the player and manages viewport transformations
 * @extends GameObject
 */
export class Camera extends GameObject {
    /**
     * Creates a new Camera instance
     * @param {number} x - Initial camera x position
     * @param {number} y - Initial camera y position
     */
    constructor(x, y) {
        super({});

        this.destinationPosition = new Vector2(x, y);
        this.canvasWidth = 1024; // fallback values
        this.canvasHeight = 768;
        this.canvasSizeInitialized = false;
        this.hasInitialCentering = false;

        this._setupEventListeners();
        this.initializeCanvasSize();
    }

    /**
     * Sets up event listeners for player position and game start events
     * @private
     */
    _setupEventListeners() {
        events.on('PLAYER_POSITION', this, this._handlePlayerPosition.bind(this));
        events.on('START_GAME', this, this._handleGameStart.bind(this));
    }

    /**
     * Handles player position updates and initial centering
     * @param {Vector2} playerPosition - The player's current position
     * @private
     */
    _handlePlayerPosition(playerPosition) {
        this.destinationPosition = playerPosition;

        if (!this.hasInitialCentering) {
            this._performInitialCentering(playerPosition);
        }
    }

    /**
     * Performs initial camera centering on the player
     * @param {Vector2} playerPosition - The player's position to center on
     * @private
     */
    _performInitialCentering(playerPosition) {
        this.initializeCanvasSize();
        this.centerOnPlayerImmediate(playerPosition);
        this.hasInitialCentering = true;
        this.destinationPosition = new Vector2(playerPosition.x, playerPosition.y);
    }

    /**
     * Handles game start event
     * @private
     */
    _handleGameStart() {
        this.hasInitialCentering = false;
        this.initializeCanvasSize();
    }

    /**
     * Initializes canvas dimensions from CSS computed styles
     */
    initializeCanvasSize() {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            this._extractCanvasDimensions(canvas);
        } else {
            this._retryCanvasInitialization();
        }
    }

    /**
     * Extracts canvas dimensions from CSS computed styles
     * @param {HTMLCanvasElement} canvas - The canvas element
     * @private
     */
    _extractCanvasDimensions(canvas) {
        const computedStyle = getComputedStyle(canvas);
        this.canvasWidth = parseInt(computedStyle.width);
        this.canvasHeight = parseInt(computedStyle.height);
        this.canvasSizeInitialized = true;
    }

    /**
     * Retries canvas initialization on next animation frame
     * @private
     */
    _retryCanvasInitialization() {
        requestAnimationFrame(() => this.initializeCanvasSize());
    }

    /**
     * Sets the camera's target position
     * @param {Vector2} position - The position to look at
     */
    lookAt(position) {
        this.destinationPosition = position;
    }

    /**
     * Aligns the camera to follow the player position
     * @param {Vector2} playerPosition - The player's position
     */
    alignCameraToPosition(playerPosition) {
        this._ensureCanvasSizeInitialized();
        const cameraDestination = this._calculateCameraDestination(playerPosition);
        this.moveCamera(cameraDestination);
    }

    /**
     * Ensures canvas size is initialized before positioning
     * @private
     */
    _ensureCanvasSizeInitialized() {
        if (!this.canvasSizeInitialized) {
            this.initializeCanvasSize();
        }
    }

    /**
     * Calculates the camera destination position
     * @param {Vector2} playerPosition - The player's position
     * @returns {Vector2} The calculated camera destination
     * @private
     */
    _calculateCameraDestination(playerPosition) {
        const playerSizeCenter = 0;
        const halfWidth = -playerSizeCenter + this.canvasWidth / 2;
        const halfHeight = -playerSizeCenter + this.canvasHeight / 2;

        return new Vector2(-playerPosition.x + halfWidth, -playerPosition.y + halfHeight);
    }

    /**
     * Smoothly moves the camera towards the target position
     * @param {Vector2} position - The target position for the camera
     */
    moveCamera(position) {
        this.position = Vector2.lerp(position, this.position, 0.95);
    }

    /**
     * Immediately moves the camera to the specified position
     * @param {Vector2} position - The position to move the camera to
     */
    moveCameraImmediate(position) {
        this.position = new Vector2(position.x, position.y);
    }

    /**
     * Immediately centers the camera on the player position
     * @param {Vector2} playerPosition - The player's position
     */
    centerOnPlayerImmediate(playerPosition) {
        this._ensureCanvasSizeInitialized();
        const cameraDestination = this._calculateCameraDestination(playerPosition);
        this.moveCameraImmediate(cameraDestination);
    }

    /**
     * Updates the camera each frame
     * @param {number} deltaTime - Time since last frame
     */
    step(deltaTime) {
        super.step(deltaTime);
        this.alignCameraToPosition(this.destinationPosition);
    }
}
