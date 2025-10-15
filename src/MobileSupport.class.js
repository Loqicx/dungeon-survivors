/**
 * Handles mobile device support and orientation detection
 */
export class MobileSupport {
    /**
     * Creates a new mobile support instance
     */
    constructor() {
        this.init();
    }

    /**
     * Initializes mobile support features
     */
    init() {
        this.setupOrientationDetection();
        this.setupMobileViewport();
    }

    /**
     * Sets up orientation detection and UI toggling
     */
    setupOrientationDetection() {
        this._createOrientationChecker();
        this._registerOrientationListeners();
    }

    /**
     * Creates the orientation checking function
     * @private
     */
    _createOrientationChecker() {
        this.checkOrientation = () => {
            const elements = this._getOrientationElements();
            if (!elements.warning || !elements.container) return;

            const shouldShowWarning = this._shouldShowOrientationWarning();
            this._toggleOrientationDisplay(elements, shouldShowWarning);
        };
    }

    /**
     * Gets orientation-related DOM elements
     * @returns {Object} Object with warning and container elements
     * @private
     */
    _getOrientationElements() {
        return {
            warning: document.getElementById('orientationWarning'),
            container: document.getElementById('gameContainer'),
        };
    }

    /**
     * Determines if orientation warning should be shown
     * @returns {boolean} True if warning should be displayed
     * @private
     */
    _shouldShowOrientationWarning() {
        const isPortrait = window.innerHeight > window.innerWidth;
        const isMobile = window.innerWidth <= 768;
        return isMobile && isPortrait;
    }

    /**
     * Toggles orientation display based on state
     * @param {Object} elements - DOM elements to toggle
     * @param {boolean} showWarning - Whether to show warning
     * @private
     */
    _toggleOrientationDisplay(elements, showWarning) {
        if (showWarning) {
            elements.warning.style.display = 'flex';
            elements.container.style.display = 'none';
        } else {
            elements.warning.style.display = 'none';
            elements.container.style.display = 'flex';
        }
    }

    /**
     * Registers orientation change listeners
     * @private
     */
    _registerOrientationListeners() {
        // Check on load
        this.checkOrientation();

        // Listen for orientation changes with delay
        window.addEventListener('orientationchange', () => {
            setTimeout(this.checkOrientation, 100);
        });

        // Listen for resize events
        window.addEventListener('resize', this.checkOrientation);
    }

    /**
     * Sets up mobile viewport optimizations
     */
    setupMobileViewport() {
        this._preventDoubleTabZoom();
        this._preventPinchZoom();
        this._preventContextMenu();
    }

    /**
     * Prevents zoom on double tap
     * @private
     */
    _preventDoubleTabZoom() {
        let lastTouchEnd = 0;

        document.addEventListener(
            'touchend',
            (event) => {
                const now = new Date().getTime();
                if (this._isDoubleTab(now, lastTouchEnd)) {
                    event.preventDefault();
                }
                lastTouchEnd = now;
            },
            false
        );
    }

    /**
     * Checks if current touch is a double tap
     * @param {number} now - Current timestamp
     * @param {number} lastTouchEnd - Last touch end timestamp
     * @returns {boolean} True if double tap detected
     * @private
     */
    _isDoubleTab(now, lastTouchEnd) {
        return now - lastTouchEnd <= 300;
    }

    /**
     * Prevents pinch zoom gestures
     * @private
     */
    _preventPinchZoom() {
        document.addEventListener(
            'touchmove',
            (event) => {
                if (this._isPinchGesture(event)) {
                    event.preventDefault();
                }
            },
            { passive: false }
        );
    }

    /**
     * Checks if touch event is a pinch gesture
     * @param {TouchEvent} event - Touch event
     * @returns {boolean} True if pinch gesture detected
     * @private
     */
    _isPinchGesture(event) {
        return event.scale !== 1;
    }

    /**
     * Prevents context menu on long press
     * @private
     */
    _preventContextMenu() {
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }

    /**
     * Detects if current device is mobile
     * @returns {boolean} True if mobile device detected
     */
    isMobileDevice() {
        return this._isMobileUserAgent() || this._isMobileScreenSize();
    }

    /**
     * Checks user agent for mobile indicators
     * @returns {boolean} True if mobile user agent detected
     * @private
     */
    _isMobileUserAgent() {
        const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
        return mobileRegex.test(navigator.userAgent);
    }

    /**
     * Checks screen size for mobile indicators
     * @returns {boolean} True if mobile screen size detected
     * @private
     */
    _isMobileScreenSize() {
        return window.innerWidth <= 1024;
    }

    /**
     * Detects if device is in landscape orientation
     * @returns {boolean} True if landscape orientation
     */
    isLandscape() {
        return window.innerWidth > window.innerHeight;
    }

    /**
     * Detects if device is in portrait orientation
     * @returns {boolean} True if portrait orientation
     */
    isPortrait() {
        return window.innerHeight > window.innerWidth;
    }
}

/**
 * Initializes mobile support when DOM is ready
 * @private
 */
function _initializeMobileSupport() {
    new MobileSupport();
}

// Initialize mobile support when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initializeMobileSupport);
} else {
    _initializeMobileSupport();
}
