/**
 * Mobile UI utility for responsive UI scaling and layout management
 */
export class MobileUI {
    /**
     * Creates a mobile UI manager instance
     */
    constructor() {
        this._initializeMobileDetection();
        this._setupEventListeners();
    }

    /**
     * Initializes mobile detection and scaling
     * @private
     */
    _initializeMobileDetection() {
        this.isMobile = this.detectMobile();
        this.scaleFactor = this.calculateScaleFactor();
    }

    /**
     * Sets up resize and orientation change listeners
     * @private
     */
    _setupEventListeners() {
        this._setupResizeListener();
    }

    /**
     * Detects if the device is mobile or has mobile-like dimensions
     * @returns {boolean} True if mobile device detected
     */
    detectMobile() {
        return this._isMobileUserAgent() || this._isMobileViewport();
    }

    /**
     * Checks user agent for mobile indicators
     * @returns {boolean} True if mobile user agent detected
     * @private
     */
    _isMobileUserAgent() {
        const mobilePattern = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
        return mobilePattern.test(navigator.userAgent);
    }

    /**
     * Checks viewport dimensions for mobile-like size
     * @returns {boolean} True if viewport is mobile-sized
     * @private
     */
    _isMobileViewport() {
        return window.innerWidth <= 1024;
    }

    /**
     * Calculates scale factor for responsive UI
     * @returns {number} Scale factor for UI elements
     */
    calculateScaleFactor() {
        if (!this.isMobile) return 1;

        const baseWidth = 1024;
        const baseHeight = 768;
        const { currentWidth, currentHeight } = this._getCurrentDimensions();

        return this._calculateOptimalScale(baseWidth, baseHeight, currentWidth, currentHeight);
    }

    /**
     * Gets current window dimensions
     * @returns {Object} Current width and height
     * @private
     */
    _getCurrentDimensions() {
        return {
            currentWidth: window.innerWidth,
            currentHeight: window.innerHeight,
        };
    }

    /**
     * Calculates optimal scale to fit content
     * @param {number} baseWidth - Base design width
     * @param {number} baseHeight - Base design height
     * @param {number} currentWidth - Current viewport width
     * @param {number} currentHeight - Current viewport height
     * @returns {number} Optimal scale factor
     * @private
     */
    _calculateOptimalScale(baseWidth, baseHeight, currentWidth, currentHeight) {
        const widthScale = currentWidth / baseWidth;
        const heightScale = currentHeight / baseHeight;

        return Math.min(widthScale, heightScale, 1); // Cap at 1 to prevent upscaling
    }

    /**
     * Sets up window resize and orientation change listeners
     * @private
     */
    _setupResizeListener() {
        const updateProperties = () => {
            this._updateMobileProperties();
        };

        window.addEventListener('resize', updateProperties);
        window.addEventListener('orientationchange', () => {
            setTimeout(updateProperties, 100);
        });
    }

    /**
     * Updates mobile detection and scale factor
     * @private
     */
    _updateMobileProperties() {
        this.isMobile = this.detectMobile();
        this.scaleFactor = this.calculateScaleFactor();
    }

    /**
     * Gets canvas dimensions and scaling information
     * @returns {Object} Canvas info with dimensions and scale factors
     */
    getCanvasInfo() {
        const canvas = document.getElementById('gameCanvas');
        if (!canvas) return this._getDefaultCanvasInfo();

        return this._extractCanvasInfo(canvas);
    }

    /**
     * Gets default canvas info when canvas is not available
     * @returns {Object} Default canvas dimensions
     * @private
     */
    _getDefaultCanvasInfo() {
        return {
            cssWidth: 1024,
            cssHeight: 768,
            scaleX: 1,
            scaleY: 1,
        };
    }

    /**
     * Extracts canvas information from DOM element
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Object} Canvas dimensions and scale factors
     * @private
     */
    _extractCanvasInfo(canvas) {
        const cssWidth = parseInt(canvas.style.width) || 1024;
        const cssHeight = parseInt(canvas.style.height) || 768;
        const scaleX = canvas.width / cssWidth;
        const scaleY = canvas.height / cssHeight;

        return { cssWidth, cssHeight, scaleX, scaleY };
    }

    /**
     * Gets scaled font size for canvas rendering
     * @param {number} baseFontSize - Base font size in pixels
     * @returns {number} Scaled font size
     */
    getScaledFontSize(baseFontSize) {
        const { scaleX } = this.getCanvasInfo();

        if (!this.isMobile) return baseFontSize * scaleX;

        return this._calculateScaledFontSize(baseFontSize, scaleX);
    }

    /**
     * Calculates scaled font size with minimum size constraints
     * @param {number} baseFontSize - Base font size
     * @param {number} scaleX - Horizontal scale factor
     * @returns {number} Scaled font size
     * @private
     */
    _calculateScaledFontSize(baseFontSize, scaleX) {
        const minFontSize = this.isMobile ? 16 : 12;
        const scaledSize = baseFontSize * this.scaleFactor * scaleX;

        return Math.max(scaledSize, minFontSize);
    }

    /**
     * Gets scaled dimensions for UI elements
     * @param {number} baseSize - Base size in pixels
     * @returns {number} Scaled size
     */
    getScaledSize(baseSize) {
        const { scaleX } = this.getCanvasInfo();

        if (!this.isMobile) return baseSize * scaleX;
        return baseSize * this.scaleFactor * scaleX;
    }

    /**
     * Gets scaled position considering safe areas and alignment
     * @param {number} baseX - Base X position
     * @param {number} baseY - Base Y position
     * @param {boolean} [isRightAligned=false] - Whether to align to right edge
     * @param {boolean} [isBottomAligned=false] - Whether to align to bottom edge
     * @returns {Object} Scaled position coordinates
     */
    getScaledPosition(baseX, baseY, isRightAligned = false, isBottomAligned = false) {
        const { cssWidth, cssHeight, scaleX, scaleY } = this.getCanvasInfo();
        const safeAreas = this._getSafeAreas();

        let x = this._calculateXPosition(baseX, cssWidth, scaleX, safeAreas, isRightAligned);
        let y = this._calculateYPosition(baseY, cssHeight, scaleY, safeAreas, isBottomAligned);

        return { x, y };
    }

    /**
     * Gets safe area dimensions
     * @returns {Object} Safe area measurements
     * @private
     */
    _getSafeAreas() {
        return {
            left: 10,
            top: 10,
            right: 10,
            bottom: this.isMobile ? 80 : 10, // Extra space for touch controls
        };
    }

    /**
     * Calculates X position with alignment and safe areas
     * @param {number} baseX - Base X coordinate
     * @param {number} cssWidth - Canvas CSS width
     * @param {number} scaleX - X scale factor
     * @param {Object} safeAreas - Safe area measurements
     * @param {boolean} isRightAligned - Right alignment flag
     * @returns {number} Calculated X position
     * @private
     */
    _calculateXPosition(baseX, cssWidth, scaleX, safeAreas, isRightAligned) {
        let x = baseX * this.scaleFactor;

        if (isRightAligned) {
            return (cssWidth - baseX * this.scaleFactor - safeAreas.right) * scaleX;
        } else {
            return Math.max(x * scaleX, safeAreas.left * scaleX);
        }
    }

    /**
     * Calculates Y position with alignment and safe areas
     * @param {number} baseY - Base Y coordinate
     * @param {number} cssHeight - Canvas CSS height
     * @param {number} scaleY - Y scale factor
     * @param {Object} safeAreas - Safe area measurements
     * @param {boolean} isBottomAligned - Bottom alignment flag
     * @returns {number} Calculated Y position
     * @private
     */
    _calculateYPosition(baseY, cssHeight, scaleY, safeAreas, isBottomAligned) {
        let y = baseY * this.scaleFactor;

        if (isBottomAligned) {
            return (cssHeight - baseY * this.scaleFactor - safeAreas.bottom) * scaleY;
        } else {
            return Math.max(y * scaleY, safeAreas.top * scaleY);
        }
    }

    /**
     * Checks if current viewport is considered small screen
     * @returns {boolean} True if small screen detected
     */
    isSmallScreen() {
        return window.innerWidth <= 667 || window.innerHeight <= 375;
    }

    /**
     * Gets responsive UI layout configuration
     * @returns {Object} Layout configuration for UI elements
     */
    getUILayout() {
        return {
            scorePanel: this._getScorePanelLayout(),
            xpBar: this._getXPBarLayout(),
            healthBar: this._getHealthBarLayout(),
        };
    }

    /**
     * Gets score panel layout configuration
     * @returns {Object} Score panel layout properties
     * @private
     */
    _getScorePanelLayout() {
        const width = this.getScaledSize(this.isSmallScreen() ? 180 : 220);
        const height = this.getScaledSize(this.isSmallScreen() ? 100 : 140);
        const position = this.getScaledPosition(this.isSmallScreen() ? 190 : 230, 20, true, false);

        return { width, height, position };
    }

    /**
     * Gets XP bar layout configuration
     * @returns {Object} XP bar layout properties
     * @private
     */
    _getXPBarLayout() {
        const width = this.getScaledSize(this.isSmallScreen() ? 280 : 350);
        const height = this.getScaledSize(this.isMobile ? 30 : 20);
        const position = this.getScaledPosition(20, 50, false, false);

        return { width, height, position };
    }

    /**
     * Gets health bar layout configuration
     * @returns {Object} Health bar layout properties
     * @private
     */
    _getHealthBarLayout() {
        const position = this.getScaledPosition(20, 60, false, false);
        return { position };
    }

    /**
     * Gets canvas scale for different screen sizes
     * @returns {Object} Canvas dimensions for current screen
     */
    getCanvasScale() {
        if (!this.isMobile) {
            return { width: 1024, height: 768 };
        }

        return {
            width: window.innerWidth,
            height: window.innerHeight,
        };
    }
}

// Create singleton instance
export const mobileUI = new MobileUI();
