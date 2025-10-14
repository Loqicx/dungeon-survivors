import { Vector2 } from './Vector2.class.js';
import { gameState } from './GameState.js';
import { events } from './Events.class.js';

export class TouchControls {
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

    initializeControls() {
        // Check if we're on a touch device
        this.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

        // Get DOM elements
        this.joystickContainer = document.getElementById('joystickContainer');
        this.joystickKnob = document.getElementById('joystickKnob');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.menuBtn = document.getElementById('menuBtn');

        if (!this.joystickContainer || !this.joystickKnob) {
            console.warn('Touch controls elements not found');
            return;
        }

        // Initially hide all controls
        this.hideControls();
    }

    setupEventListeners() {
        if (!this.isTouch || !this.joystickContainer) return;

        // Joystick events
        this.joystickContainer.addEventListener('touchstart', this.handleJoystickStart.bind(this), { passive: false });
        this.joystickContainer.addEventListener('touchmove', this.handleJoystickMove.bind(this), { passive: false });
        this.joystickContainer.addEventListener('touchend', this.handleJoystickEnd.bind(this), { passive: false });

        // Action button events
        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('touchstart', this.handlePauseButton.bind(this), { passive: false });
        }

        if (this.menuBtn) {
            this.menuBtn.addEventListener('touchstart', this.handleMenuButton.bind(this), { passive: false });
        }

        // Prevent default touch behaviors
        document.addEventListener('touchstart', this.preventDefaultTouch.bind(this), { passive: false });
        document.addEventListener('touchmove', this.preventDefaultTouch.bind(this), { passive: false });
    }

    preventDefaultTouch(e) {
        // Prevent scrolling and zooming on touch devices
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }

    handleJoystickStart(e) {
        e.preventDefault();
        this.joystickActive = true;

        const rect = this.joystickContainer.getBoundingClientRect();

        // Calculate center more precisely
        this.joystickCenter.x = rect.left + rect.width / 2;
        this.joystickCenter.y = rect.top + rect.height / 2;

        // Update radius based on current size
        this.joystickRadius = Math.min(rect.width, rect.height) / 2;
        this.knobRadius = this.joystickRadius * 0.4; // Proportional to base size

        this.updateJoystick(e.touches[0]);
    }
    handleJoystickMove(e) {
        e.preventDefault();
        if (!this.joystickActive) return;

        this.updateJoystick(e.touches[0]);
    }

    handleJoystickEnd(e) {
        e.preventDefault();
        this.joystickActive = false;
        this.movement.x = 0;
        this.movement.y = 0;

        // Reset knob position to center with proper transform
        this.joystickKnob.style.left = '50%';
        this.joystickKnob.style.top = '50%';
        this.joystickKnob.style.transform = 'translate(-50%, -50%)';
    }

    updateJoystick(touch) {
        const deltaX = touch.clientX - this.joystickCenter.x;
        const deltaY = touch.clientY - this.joystickCenter.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // Calculate movement vector (-1 to 1)
        if (distance > 5) {
            // Dead zone
            const maxDistance = this.joystickRadius - this.knobRadius;
            const clampedDistance = Math.min(distance, maxDistance);

            this.movement.x = (deltaX / clampedDistance) * (clampedDistance / maxDistance);
            this.movement.y = (deltaY / clampedDistance) * (clampedDistance / maxDistance);

            // Update knob visual position - use only transform, reset left/top
            const knobX = (deltaX / distance) * clampedDistance;
            const knobY = (deltaY / distance) * clampedDistance;

            // Reset left/top to center and use only transform
            this.joystickKnob.style.left = '50%';
            this.joystickKnob.style.top = '50%';
            this.joystickKnob.style.transform = `translate(-50%, -50%) translate(${knobX}px, ${knobY}px)`;
        } else {
            this.movement.x = 0;
            this.movement.y = 0;
            // Reset to center
            this.joystickKnob.style.left = '50%';
            this.joystickKnob.style.top = '50%';
            this.joystickKnob.style.transform = 'translate(-50%, -50%)';
        }
    }

    handlePauseButton(e) {
        e.preventDefault();
        // Dispatch custom event for pause
        window.dispatchEvent(new CustomEvent('touchPause'));
    }

    handleMenuButton(e) {
        e.preventDefault();
        // Dispatch custom event for menu
        window.dispatchEvent(new CustomEvent('touchMenu'));
    }

    getMovementInput() {
        return this.movement;
    }

    isActive() {
        // Only show touch controls during actual gameplay
        return this.isTouch && this.isMobileDevice() && gameState.isGameplayActive();
    }

    showControls() {
        const mobileControls = document.querySelector('.mobile-controls');
        if (mobileControls) {
            mobileControls.classList.add('show');
        }
    }

    hideControls() {
        const mobileControls = document.querySelector('.mobile-controls');
        if (mobileControls) {
            mobileControls.classList.remove('show');
        }
    }

    updateVisibility() {
        if (this.isActive()) {
            this.showControls();
        } else {
            this.hideControls();
        }
    }

    isMobileDevice() {
        return (
            window.innerWidth <= 1024 ||
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        );
    }

    destroy() {
        // Clean up event listeners
        if (this.joystickContainer) {
            this.joystickContainer.removeEventListener('touchstart', this.handleJoystickStart.bind(this));
            this.joystickContainer.removeEventListener('touchmove', this.handleJoystickMove.bind(this));
            this.joystickContainer.removeEventListener('touchend', this.handleJoystickEnd.bind(this));
        }

        if (this.pauseBtn) {
            this.pauseBtn.removeEventListener('touchstart', this.handlePauseButton.bind(this));
        }

        if (this.menuBtn) {
            this.menuBtn.removeEventListener('touchstart', this.handleMenuButton.bind(this));
        }
    }
}
