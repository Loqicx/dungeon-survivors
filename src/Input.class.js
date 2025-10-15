import { Vector2 } from './Vector2.class.js';
import { TouchControls } from './TouchControls.class.js';

/** @type {string} Left direction constant */
export const LEFT = 'LEFT';
/** @type {string} Right direction constant */
export const RIGHT = 'RIGHT';
/** @type {string} Up direction constant */
export const UP = 'UP';
/** @type {string} Down direction constant */
export const DOWN = 'DOWN';

/**
 * Input management class handling keyboard and touch controls
 */
export class Input {
    /**
     * Creates a new Input instance
     */
    constructor() {
        this._initializeInputState();
        this._initializeTouchControls();
        this._setupKeyboardListeners();
    }

    /**
     * Initializes input state properties
     * @private
     */
    _initializeInputState() {
        this.horizontalAxis = 0;
        this.verticalAxis = 0;
        this.direction = new Vector2(0, 0);
    }

    /**
     * Initializes touch controls system
     * @private
     */
    _initializeTouchControls() {
        this.touchControls = new TouchControls();
        this.touchControls.updateVisibility();
    }

    /**
     * Sets up keyboard event listeners
     * @private
     */
    _setupKeyboardListeners() {
        document.addEventListener('keydown', this._handleKeyDown.bind(this));
        document.addEventListener('keyup', this._handleKeyUp.bind(this));
    }

    /**
     * Handles keydown events
     * @param {KeyboardEvent} e - Keyboard event
     * @private
     */
    _handleKeyDown(e) {
        const keyMap = {
            KeyW: UP,
            KeyS: DOWN,
            KeyA: LEFT,
            KeyD: RIGHT,
        };

        if (keyMap[e.code]) {
            this.onArrowPressed(keyMap[e.code]);
        }
    }

    /**
     * Handles keyup events
     * @param {KeyboardEvent} e - Keyboard event
     * @private
     */
    _handleKeyUp(e) {
        const keyMap = {
            KeyW: UP,
            KeyS: DOWN,
            KeyA: LEFT,
            KeyD: RIGHT,
        };

        if (keyMap[e.code]) {
            this.onArrowReleased(keyMap[e.code]);
        }
    }

    /**
     * Gets normalized movement direction from active input source
     * @returns {Vector2} Normalized direction vector
     */
    getDirection() {
        this._updateDirectionFromInput();
        this._normalizeDirection();
        return this.direction;
    }

    /**
     * Updates direction from either touch or keyboard input
     * @private
     */
    _updateDirectionFromInput() {
        if (this.touchControls.isActive()) {
            const touchMovement = this.touchControls.getMovementInput();
            this.direction.x = touchMovement.x;
            this.direction.y = touchMovement.y;
        } else {
            this.direction.x = this.horizontalAxis;
            this.direction.y = this.verticalAxis;
        }
    }

    /**
     * Normalizes direction vector to prevent faster diagonal movement
     * @private
     */
    _normalizeDirection() {
        const length = Math.sqrt(this.direction.x * this.direction.x + this.direction.y * this.direction.y);

        if (length > 0) {
            this.direction.x = this.direction.x / length;
            this.direction.y = this.direction.y / length;
        }
    }
    /**
     * Checks if player is moving in multiple directions (diagonal)
     * @returns {boolean} True if moving diagonally
     */
    isOmniDirection() {
        return this.horizontalAxis !== 0 && this.verticalAxis !== 0;
    }

    /**
     * Checks if player is currently moving
     * @returns {boolean} True if any movement is detected
     */
    isMoving() {
        if (this.touchControls.isActive()) {
            return this._isTouchMoving();
        }
        return this._isKeyboardMoving();
    }

    /**
     * Checks if touch controls detect movement
     * @returns {boolean} True if touch movement detected
     * @private
     */
    _isTouchMoving() {
        const touchMovement = this.touchControls.getMovementInput();
        return Math.abs(touchMovement.x) > 0.1 || Math.abs(touchMovement.y) > 0.1;
    }

    /**
     * Checks if keyboard input detects movement
     * @returns {boolean} True if keyboard movement detected
     * @private
     */
    _isKeyboardMoving() {
        return this.horizontalAxis !== 0 || this.verticalAxis !== 0;
    }

    /**
     * Handles arrow key press events
     * @param {string} direction - Direction constant (UP, DOWN, LEFT, RIGHT)
     */
    onArrowPressed(direction) {
        switch (direction) {
            case LEFT:
                this.horizontalAxis = -1;
                break;
            case RIGHT:
                this.horizontalAxis = 1;
                break;
            case UP:
                this.verticalAxis = -1;
                break;
            case DOWN:
                this.verticalAxis = 1;
                break;
        }
    }

    /**
     * Handles arrow key release events
     * @param {string} direction - Direction constant (UP, DOWN, LEFT, RIGHT)
     */
    onArrowReleased(direction) {
        if (direction === LEFT || direction === RIGHT) {
            this.horizontalAxis = 0;
        }
        if (direction === UP || direction === DOWN) {
            this.verticalAxis = 0;
        }
    }

    /**
     * Updates input system each frame
     */
    update() {
        this.touchControls.updateVisibility();
    }
}
