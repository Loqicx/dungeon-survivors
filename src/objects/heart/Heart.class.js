import { events } from '../../Events.class';
import { GameObject } from '../../GameObject.class';
import { resources } from '../../Resource.class';
import { Sprite } from '../../Sprite.class';
import { easeInOut } from '../../utils/easing';
import { Vector2 } from '../../Vector2.class';

/**
 * Heart pickup class that provides healing to the player with floating animation
 * @extends GameObject
 */
export class Heart extends GameObject {
    /**
     * Creates a new Heart instance
     * @param {number} x - Initial X position
     * @param {number} y - Initial Y position
     */
    constructor(x, y) {
        super({ position: new Vector2(x, y) });

        this._initializeSprite();
        this._initializeFloatingAnimation();
        this._setupEventListeners();
    }

    /**
     * Initializes the heart sprite
     * @private
     */
    _initializeSprite() {
        const sprite = new Sprite({
            resource: resources.images.heart,
            position: new Vector2(-8, -8),
        });
        this.addChild(sprite);
    }

    /**
     * Initializes floating animation properties
     * @private
     */
    _initializeFloatingAnimation() {
        this.floatingPointA = this.position.duplicate();
        this.floatingPointB = this.position.duplicate();

        this.floatingPointA.y += 3;
        this.floatingPointB.y -= 3;
        this.destinationPosition = this.floatingPointA.duplicate();
        this.originPosition = this.position.duplicate();
        this.t = 0;
        this.speed = 0.008;
    }

    /**
     * Sets up event listeners for player collision detection
     * @private
     */
    _setupEventListeners() {
        events.on('PLAYER_POSITION', this, (pos) => {
            this.checkCollision(pos);
        });
    }

    /**
     * Handles floating animation between two points
     */
    handleFloatingAnimation() {
        this._updateAnimationProgress();
        this._checkAnimationCompletion();
    }

    /**
     * Updates animation progress and position
     * @private
     */
    _updateAnimationProgress() {
        if (this.t < 1) {
            this.t += this.speed;
            if (this.t > 1) this.t = 1;

            const easedT = easeInOut(this.t);
            this.position = Vector2.lerp(this.originPosition, this.destinationPosition, easedT);
        }
    }

    /**
     * Checks if animation is complete and swaps destination points
     * @private
     */
    _checkAnimationCompletion() {
        if (this.t >= 1) {
            this._swapFloatingPoints();
            this.t = 0;
        }
    }

    /**
     * Swaps the floating animation points
     * @private
     */
    _swapFloatingPoints() {
        if (Vector2.isEqual(this.destinationPosition, this.floatingPointA)) {
            this.originPosition = this.floatingPointA.duplicate();
            this.destinationPosition = this.floatingPointB.duplicate();
        } else {
            this.originPosition = this.floatingPointB.duplicate();
            this.destinationPosition = this.floatingPointA.duplicate();
        }
    }

    /**
     * Checks collision with player and handles pickup
     * @param {Vector2} pos - Player position
     */
    checkCollision(pos) {
        if (this._isPlayerNearby(pos)) {
            this._handlePickup();
        }
    }

    /**
     * Checks if player is close enough for pickup
     * @param {Vector2} pos - Player position
     * @returns {boolean} True if player is nearby
     * @private
     */
    _isPlayerNearby(pos) {
        return Vector2.distance(this.position, pos) < 24;
    }

    /**
     * Handles the heart pickup and emits events
     * @private
     */
    _handlePickup() {
        this.destroy();
        this._emitHealingEvent();
        this._emitPickupEvent();
    }

    /**
     * Emits healing event for the player
     * @private
     */
    _emitHealingEvent() {
        events.emit('HEART_COLLECTED', {
            healAmount: 25,
            position: this.position,
        });
    }

    /**
     * Emits generic pickup event for compatibility
     * @private
     */
    _emitPickupEvent() {
        events.emit('PLAYER_PICK_UP_ITEM', {
            image: resources.images.heart,
            position: this.position,
        });
    }

    /**
     * Updates the heart each frame
     * @param {number} deltaTime - Time elapsed since last frame
     */
    step(deltaTime) {
        super.step(deltaTime);
        this.handleFloatingAnimation();
    }
}
