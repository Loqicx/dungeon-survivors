import { Vector2 } from './Vector2.class.js';
import { TouchControls } from './TouchControls.class.js';

export const LEFT = 'LEFT';
export const RIGHT = 'RIGHT';
export const UP = 'UP';
export const DOWN = 'DOWN';

export class Input {
    constructor() {
        this.horizontalAxis = 0; // 0 = no movement, 1 = moving right, -1 = moving left;
        this.verticalAxis = 0; // 0 = no movement, 1 = moving down, -1 = moving up;
        this.direction = new Vector2(0, 0);

        // Initialize touch controls
        this.touchControls = new TouchControls();

        // Update touch controls visibility initially
        this.touchControls.updateVisibility();

        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyW') {
                this.onArrowPressed(UP);
            }
            if (e.code === 'KeyS') {
                this.onArrowPressed(DOWN);
            }
            if (e.code === 'KeyA') {
                this.onArrowPressed(LEFT);
            }
            if (e.code === 'KeyD') {
                this.onArrowPressed(RIGHT);
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.code === 'KeyW') {
                this.onArrowReleased(UP);
            }
            if (e.code === 'KeyS') {
                this.onArrowReleased(DOWN);
            }
            if (e.code === 'KeyA') {
                this.onArrowReleased(LEFT);
            }
            if (e.code === 'KeyD') {
                this.onArrowReleased(RIGHT);
            }
        });
    }

    getDirection() {
        // Use touch input if touch controls are active, otherwise use keyboard
        if (this.touchControls.isActive()) {
            const touchMovement = this.touchControls.getMovementInput();
            this.direction.x = touchMovement.x;
            this.direction.y = touchMovement.y;
        } else {
            this.direction.x = this.horizontalAxis;
            this.direction.y = this.verticalAxis;
        }

        // Normalize the direction vector to prevent faster diagonal movement
        const length = Math.sqrt(this.direction.x * this.direction.x + this.direction.y * this.direction.y);

        if (length > 0) {
            this.direction.x = this.direction.x / length;
            this.direction.y = this.direction.y / length;
        }

        return this.direction;
    }
    isOmniDirection() {
        return this.horizontalAxis !== 0 && this.verticalAxis !== 0;
    }

    isMoving() {
        if (this.touchControls.isActive()) {
            const touchMovement = this.touchControls.getMovementInput();
            return Math.abs(touchMovement.x) > 0.1 || Math.abs(touchMovement.y) > 0.1;
        }
        return this.horizontalAxis !== 0 || this.verticalAxis !== 0;
    }

    onArrowPressed(direction) {
        if (direction === LEFT) this.horizontalAxis = -1;
        if (direction === RIGHT) this.horizontalAxis = 1;
        if (direction === UP) this.verticalAxis = -1;
        if (direction === DOWN) this.verticalAxis = 1;
    }

    onArrowReleased(direction) {
        if (direction === LEFT || direction === RIGHT) this.horizontalAxis = 0;
        if (direction === UP || direction === DOWN) this.verticalAxis = 0;
    }

    update() {
        // Update touch controls visibility based on game state
        this.touchControls.updateVisibility();
    }
}
