import { Vector2 } from './Vector2.class.js';
import { gameState } from './GameState.js';
import { events } from './Events.class.js';

/**
 * Handles touch controls for mobile devices including virtual joystick and action buttons
 */
export class TouchControls {
    /**
     * Creates a new TouchControls instance
     */
    constructor() {
        this.isTouch = false;
        this.movement = new Vector2(0, 0);
        this.joystickActive = false;
        this.joystickCenter = new Vector2(0, 0);
        this.joystickRadius = 60; // Half of joystick base size (will be updated dynamically)
        this.knobRadius = 25; // Half of knob size (will be updated dynamically)

        this.initializeControls();
        this.setupEventListeners();

        // Listen for game state changes
        events.on('GAME_STATE_CHANGED', this, () => {
            this.updateVisibility();
        });
    }

    /**
     * Initializes touch control elements and detects touch device capability
     */
    initializeControls() {
        this._detectTouchCapability();
        this._getDOMElements();
        this._validateElements();
        this.hideControls();
    }

    /**
     * Detects if the device supports touch input
     * @private
     */
    _detectTouchCapability() {
        this.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /**
     * Gets references to DOM elements for touch controls
     * @private
     */
    _getDOMElements() {
        this.joystickContainer = document.getElementById('joystickContainer');
        this.joystickKnob = document.getElementById('joystickKnob');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.menuBtn = document.getElementById('menuBtn');
    }

    /**
     * Validates that required DOM elements exist
     * @private
     */
    _validateElements() {
        if (!this.joystickContainer || !this.joystickKnob) {
            console.warn('Touch controls elements not found');
            return;
        }
    }

    /**
     * Sets up all event listeners for touch controls
     */
    setupEventListeners() {
        if (!this.isTouch || !this.joystickContainer) return;

        this._setupJoystickListeners();
        this._setupActionButtonListeners();
        this._setupPreventDefaultListeners();
    }

    /**
     * Sets up joystick touch event listeners
     * @private
     */
    _setupJoystickListeners() {
        this.joystickContainer.addEventListener('touchstart', this.handleJoystickStart.bind(this), { passive: false });
        this.joystickContainer.addEventListener('touchmove', this.handleJoystickMove.bind(this), { passive: false });
        this.joystickContainer.addEventListener('touchend', this.handleJoystickEnd.bind(this), { passive: false });
    }

    /**
     * Sets up action button event listeners
     * @private
     */
    _setupActionButtonListeners() {
        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('touchstart', this.handlePauseButton.bind(this), { passive: false });
        }

        if (this.menuBtn) {
            this.menuBtn.addEventListener('touchstart', this.handleMenuButton.bind(this), { passive: false });
        }
    }

    /**
     * Sets up event listeners to prevent default touch behaviors
     * @private
     */
    _setupPreventDefaultListeners() {
        document.addEventListener('touchstart', this.preventDefaultTouch.bind(this), { passive: false });
        document.addEventListener('touchmove', this.preventDefaultTouch.bind(this), { passive: false });
    }

    /**
     * Prevents default touch behaviors like scrolling and zooming
     * @param {TouchEvent} e - The touch event
     */
    preventDefaultTouch(e) {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }

    /**
     * Handles the start of joystick touch interaction
     * @param {TouchEvent} e - The touch event
     */
    handleJoystickStart(e) {
        e.preventDefault();
        this.joystickActive = true;

        this._calculateJoystickCenter();
        this._updateJoystickDimensions();
        this.updateJoystick(e.touches[0]);
    }

    /**
     * Calculates the center position of the joystick
     * @private
     */
    _calculateJoystickCenter() {
        const rect = this.joystickContainer.getBoundingClientRect();
        this.joystickCenter.x = rect.left + rect.width / 2;
        this.joystickCenter.y = rect.top + rect.height / 2;
    }

    /**
     * Updates joystick dimensions based on current size
     * @private
     */
    _updateJoystickDimensions() {
        const rect = this.joystickContainer.getBoundingClientRect();
        this.joystickRadius = Math.min(rect.width, rect.height) / 2;
        this.knobRadius = this.joystickRadius * 0.4;
    }

    /**
     * Handles joystick movement during touch
     * @param {TouchEvent} e - The touch event
     */
    handleJoystickMove(e) {
        e.preventDefault();
        if (!this.joystickActive) return;

        this.updateJoystick(e.touches[0]);
    }

    /**
     * Handles the end of joystick touch interaction
     * @param {TouchEvent} e - The touch event
     */
    handleJoystickEnd(e) {
        e.preventDefault();
        this.joystickActive = false;
        this.movement.x = 0;
        this.movement.y = 0;

        this._resetKnobPosition();
    }

    /**
     * Resets the knob to center position
     * @private
     */
    _resetKnobPosition() {
        this.joystickKnob.style.left = '50%';
        this.joystickKnob.style.top = '50%';
        this.joystickKnob.style.transform = 'translate(-50%, -50%)';
    }

    /**
     * Updates joystick position and movement values based on touch input
     * @param {Touch} touch - The touch object from the touch event
     */
    updateJoystick(touch) {
        const deltaX = touch.clientX - this.joystickCenter.x;
        const deltaY = touch.clientY - this.joystickCenter.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        if (distance > 5) {
            this._updateMovementFromTouch(deltaX, deltaY, distance);
            this._updateKnobVisualPosition(deltaX, deltaY, distance);
        } else {
            this._resetMovementAndKnob();
        }
    }

    /**
     * Updates movement values from touch input
     * @param {number} deltaX - X distance from center
     * @param {number} deltaY - Y distance from center
     * @param {number} distance - Total distance from center
     * @private
     */
    _updateMovementFromTouch(deltaX, deltaY, distance) {
        const maxDistance = this.joystickRadius - this.knobRadius;
        const clampedDistance = Math.min(distance, maxDistance);

        this.movement.x = (deltaX / clampedDistance) * (clampedDistance / maxDistance);
        this.movement.y = (deltaY / clampedDistance) * (clampedDistance / maxDistance);
    }

    /**
     * Updates the visual position of the joystick knob
     * @param {number} deltaX - X distance from center
     * @param {number} deltaY - Y distance from center
     * @param {number} distance - Total distance from center
     * @private
     */
    _updateKnobVisualPosition(deltaX, deltaY, distance) {
        const maxDistance = this.joystickRadius - this.knobRadius;
        const clampedDistance = Math.min(distance, maxDistance);

        const knobX = (deltaX / distance) * clampedDistance;
        const knobY = (deltaY / distance) * clampedDistance;

        this.joystickKnob.style.left = '50%';
        this.joystickKnob.style.top = '50%';
        this.joystickKnob.style.transform = `translate(-50%, -50%) translate(${knobX}px, ${knobY}px)`;
    }

    /**
     * Resets movement and knob position when touch is in dead zone
     * @private
     */
    _resetMovementAndKnob() {
        this.movement.x = 0;
        this.movement.y = 0;
        this._resetKnobPosition();
    }

    /**
     * Handles pause button touch events
     * @param {TouchEvent} e - The touch event
     */
    handlePauseButton(e) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('touchPause'));
    }

    /**
     * Handles menu button touch events
     * @param {TouchEvent} e - The touch event
     */
    handleMenuButton(e) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('touchMenu'));
    }

    /**
     * Gets the current movement input vector
     * @returns {Vector2} The movement vector with x and y values from -1 to 1
     */
    getMovementInput() {
        return this.movement;
    }

    /**
     * Determines if touch controls should be active
     * @returns {boolean} True if controls should be shown and active
     */
    isActive() {
        return this.isTouch && this.isMobileDevice() && gameState.isGameplayActive();
    }

    /**
     * Shows the mobile touch controls
     */
    showControls() {
        const mobileControls = document.querySelector('.mobile-controls');
        if (mobileControls) {
            mobileControls.classList.add('show');
        }
    }

    /**
     * Hides the mobile touch controls
     */
    hideControls() {
        const mobileControls = document.querySelector('.mobile-controls');
        if (mobileControls) {
            mobileControls.classList.remove('show');
        }
    }

    /**
     * Updates the visibility of touch controls based on game state
     */
    updateVisibility() {
        if (this.isActive()) {
            this.showControls();
        } else {
            this.hideControls();
        }
    }

    /**
     * Detects if the current device is a mobile device
     * @returns {boolean} True if device is mobile
     */
    isMobileDevice() {
        return (
            window.innerWidth <= 1024 ||
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        );
    }

    /**
     * Cleans up event listeners and resources
     */
    destroy() {
        this._cleanupJoystickListeners();
        this._cleanupActionButtonListeners();
    }

    /**
     * Removes joystick event listeners
     * @private
     */
    _cleanupJoystickListeners() {
        if (this.joystickContainer) {
            this.joystickContainer.removeEventListener('touchstart', this.handleJoystickStart.bind(this));
            this.joystickContainer.removeEventListener('touchmove', this.handleJoystickMove.bind(this));
            this.joystickContainer.removeEventListener('touchend', this.handleJoystickEnd.bind(this));
        }
    }

    /**
     * Removes action button event listeners
     * @private
     */
    _cleanupActionButtonListeners() {
        if (this.pauseBtn) {
            this.pauseBtn.removeEventListener('touchstart', this.handlePauseButton.bind(this));
        }

        if (this.menuBtn) {
            this.menuBtn.removeEventListener('touchstart', this.handleMenuButton.bind(this));
        }
    }
}
