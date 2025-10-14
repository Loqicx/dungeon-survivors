// Mobile UI utility for responsive UI scaling
export class MobileUI {
    constructor() {
        this.isMobile = this.detectMobile();
        this.scaleFactor = this.calculateScaleFactor();
        this.setupResizeListener();
    }

    detectMobile() {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
            window.innerWidth <= 1024
        );
    }

    calculateScaleFactor() {
        if (!this.isMobile) return 1;

        const baseWidth = 1024;
        const baseHeight = 768;
        const currentWidth = window.innerWidth;
        const currentHeight = window.innerHeight;

        // Use the smaller scale factor to ensure UI fits
        const widthScale = currentWidth / baseWidth;
        const heightScale = currentHeight / baseHeight;

        return Math.min(widthScale, heightScale, 1); // Cap at 1 to prevent upscaling
    }

    setupResizeListener() {
        const updateProperties = () => {
            this.isMobile = this.detectMobile();
            this.scaleFactor = this.calculateScaleFactor();
        };

        window.addEventListener('resize', updateProperties);
        window.addEventListener('orientationchange', () => {
            setTimeout(updateProperties, 100);
        });
    }

    // Helper to get canvas dimensions and scaling
    getCanvasInfo() {
        const canvas = document.getElementById('gameCanvas');
        if (!canvas) return { cssWidth: 1024, cssHeight: 768, scaleX: 1, scaleY: 1 };

        const cssWidth = parseInt(canvas.style.width) || 1024;
        const cssHeight = parseInt(canvas.style.height) || 768;
        const scaleX = canvas.width / cssWidth;
        const scaleY = canvas.height / cssHeight;

        return { cssWidth, cssHeight, scaleX, scaleY };
    }

    // Get scaled font size - CANVAS BASED
    getScaledFontSize(baseFontSize) {
        const { scaleX } = this.getCanvasInfo();

        if (!this.isMobile) return baseFontSize * scaleX;

        // Minimum font size for readability - larger on mobile
        const minFontSize = this.isMobile ? 16 : 12;
        const scaledSize = baseFontSize * this.scaleFactor * scaleX;

        return Math.max(scaledSize, minFontSize);
    }

    // Get scaled dimensions - CANVAS BASED
    getScaledSize(baseSize) {
        const { scaleX } = this.getCanvasInfo();

        if (!this.isMobile) return baseSize * scaleX;
        return baseSize * this.scaleFactor * scaleX;
    }

    // Get scaled position considering safe areas - CANVAS BASED
    getScaledPosition(baseX, baseY, isRightAligned = false, isBottomAligned = false) {
        const { cssWidth, cssHeight, scaleX, scaleY } = this.getCanvasInfo();

        const safeAreaLeft = 10;
        const safeAreaTop = 10;
        const safeAreaRight = 10;
        const safeAreaBottom = this.isMobile ? 80 : 10; // Extra space for touch controls

        let x = baseX * this.scaleFactor;
        let y = baseY * this.scaleFactor;

        // Adjust for safe areas and right alignment
        if (isRightAligned) {
            // Position relative to canvas right edge
            x = (cssWidth - baseX * this.scaleFactor - safeAreaRight) * scaleX;
        } else {
            x = Math.max(x * scaleX, safeAreaLeft * scaleX);
        }

        if (isBottomAligned) {
            y = (cssHeight - baseY * this.scaleFactor - safeAreaBottom) * scaleY;
        } else {
            y = Math.max(y * scaleY, safeAreaTop * scaleY);
        }

        return { x, y };
    }

    // Check if we're on a small screen
    isSmallScreen() {
        return window.innerWidth <= 667 || window.innerHeight <= 375;
    }

    // Get responsive UI layout - CANVAS BASED
    getUILayout() {
        const layout = {
            scorePanel: {
                width: this.getScaledSize(this.isSmallScreen() ? 180 : 220),
                height: this.getScaledSize(this.isSmallScreen() ? 100 : 140),
                position: this.getScaledPosition(this.isSmallScreen() ? 190 : 230, 20, true, false),
            },
            xpBar: {
                width: this.getScaledSize(this.isSmallScreen() ? 280 : 350),
                height: this.getScaledSize(this.isMobile ? 30 : 20),
                position: this.getScaledPosition(20, 50, false, false), // More space from top for level text
            },
            healthBar: {
                position: this.getScaledPosition(20, 60, false, false),
            },
        };

        return layout;
    }

    // Canvas scaling for different screen sizes
    getCanvasScale() {
        if (!this.isMobile) return { width: 1024, height: 768 };

        return {
            width: window.innerWidth,
            height: window.innerHeight,
        };
    }
}

// Create singleton instance
export const mobileUI = new MobileUI();
