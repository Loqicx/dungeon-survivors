// Mobile Support and Orientation Detection
export class MobileSupport {
    constructor() {
        this.init();
    }

    init() {
        this.setupOrientationDetection();
        this.setupMobileViewport();
    }

    setupOrientationDetection() {
        const checkOrientation = () => {
            const orientationWarning = document.getElementById('orientationWarning');
            const gameContainer = document.getElementById('gameContainer');

            if (!orientationWarning || !gameContainer) return;

            const isPortrait = window.innerHeight > window.innerWidth;
            const isMobile = window.innerWidth <= 768;

            if (isMobile && isPortrait) {
                orientationWarning.style.display = 'flex';
                gameContainer.style.display = 'none';
            } else {
                orientationWarning.style.display = 'none';
                gameContainer.style.display = 'flex';
            }
        };

        // Check on load
        checkOrientation();

        // Listen for orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(checkOrientation, 100); // Small delay for orientation change
        });

        // Listen for resize events
        window.addEventListener('resize', checkOrientation);
    }

    setupMobileViewport() {
        // Prevent zoom on double tap
        let lastTouchEnd = 0;
        document.addEventListener(
            'touchend',
            (event) => {
                const now = new Date().getTime();
                if (now - lastTouchEnd <= 300) {
                    event.preventDefault();
                }
                lastTouchEnd = now;
            },
            false
        );

        // Prevent pinch zoom
        document.addEventListener(
            'touchmove',
            (event) => {
                if (event.scale !== 1) {
                    event.preventDefault();
                }
            },
            { passive: false }
        );

        // Prevent context menu on long press
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }

    isMobileDevice() {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
            window.innerWidth <= 1024
        );
    }

    isLandscape() {
        return window.innerWidth > window.innerHeight;
    }

    isPortrait() {
        return window.innerHeight > window.innerWidth;
    }
}

// Initialize mobile support when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new MobileSupport();
    });
} else {
    new MobileSupport();
}
