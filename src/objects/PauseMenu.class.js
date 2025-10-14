import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { gameState } from '../GameState.js';

export class PauseMenu extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.isVisible = false;
        this.selectedOption = 0;
        this.options = ['Resume', 'Main Menu'];
        this.gameLoop = null;
        this.renderCallback = null;

        // Listen for events
        events.on('GAME_LOOP_READY', this, (gameLoop) => {
            this.gameLoop = gameLoop;
        });

        events.on('RENDER_CALLBACK_READY', this, (renderCallback) => {
            this.renderCallback = renderCallback;
        });

        // Listen for ESC key and focus events
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
        events.on('MOUSE_CLICK', this, this.handleMouseClick.bind(this));

        // Listen for touch events for mobile
        window.addEventListener('touchPause', this.handleTouchPause.bind(this));

        // Auto-pause when window loses focus
        window.addEventListener('blur', () => {
            // Only auto-pause if game is actively playing (not in game over, menu, or already paused)
            if (gameState.isGameplayActive() && !this.isVisible) {
                this.pauseGame();
            }
        });

        // Auto-resume when window gains focus (optional)
        window.addEventListener('focus', () => {
            // Don't auto-resume, let player choose
        });

        this.mousePos = { x: 0, y: 0 };
        document.addEventListener('mousemove', (e) => {
            const canvas = document.querySelector('canvas');
            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                this.mousePos.x = e.clientX - rect.left;
                this.mousePos.y = e.clientY - rect.top;
            }
        });
    }

    handleKeyPress(event) {
        if (event.key === 'Escape') {
            // Only allow pause toggle if game is started and not in game over or menu
            if (gameState.isGameStarted && !gameState.isGameOver && !gameState.isInMenu) {
                this.togglePause();
            }
            return;
        }

        if (!this.isVisible) return;

        switch (event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.selectedOption = Math.max(0, this.selectedOption - 1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.selectedOption = Math.min(this.options.length - 1, this.selectedOption + 1);
                break;
            case 'Enter':
            case ' ':
                this.selectOption();
                break;
        }
    }

    handleMouseClick(event) {
        if (!this.isVisible) return;

        const x = event.x;
        const y = event.y;

        // Check if click/touch is on menu options
        const canvas = document.querySelector('canvas');
        const startY = canvas.height / 2;
        const optionHeight = 60;

        for (let i = 0; i < this.options.length; i++) {
            const optionY = startY + i * optionHeight;
            const buttonTop = optionY - 30;
            const buttonBottom = optionY + 20;

            // Button horizontal bounds (same as rendering)
            const buttonLeft = canvas.width / 2 - 100;
            const buttonRight = canvas.width / 2 + 100;

            if (x >= buttonLeft && x <= buttonRight && y >= buttonTop && y <= buttonBottom) {
                this.selectedOption = i;
                this.selectOption();
                break;
            }
        }
    }

    handleClick(event) {
        // Legacy method
    }

    handleTouch(event) {
        // Legacy method
    }

    togglePause() {
        if (this.isVisible) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }

    pauseGame() {
        this.isVisible = true;
        gameState.pause();
        events.emit('GAME_PAUSED');
    }

    resumeGame() {
        this.isVisible = false;
        gameState.resume();
        events.emit('GAME_RESUMED');
    }

    handleTouchPause() {
        if (gameState.isGameStarted) {
            if (this.isVisible) {
                this.resumeGame();
            } else {
                this.pauseGame();
            }
        }
    }

    selectOption() {
        switch (this.selectedOption) {
            case 0: // Resume
                this.resumeGame();
                break;
            case 1: // Main Menu
                this.returnToMainMenu();
                break;
        }
    }

    returnToMainMenu() {
        // Stop game and reset state
        gameState.showMenu();
        this.isVisible = false;

        // Stop all sounds
        soundManager.stopBGM();

        // Reload the page to restart completely
        window.location.reload();
    }

    draw(ctx, x, y) {
        if (!this.isVisible) return;

        // Save context
        ctx.save();

        // Reset transform to draw UI in screen space
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        const canvas = ctx.canvas;

        // Draw background overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME PAUSED', canvas.width / 2, canvas.height / 2 - 80);

        // Draw menu options
        const startY = canvas.height / 2;
        const optionHeight = 60;

        for (let i = 0; i < this.options.length; i++) {
            const isSelected = i === this.selectedOption;
            const isHovered = this.isMouseOverOption(i, canvas);

            // Highlight selection
            if (isSelected || isHovered) {
                ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
                ctx.fillRect(canvas.width / 2 - 100, startY + i * optionHeight - 20, 200, 50);
            }

            // Draw option text
            ctx.fillStyle = isSelected || isHovered ? '#FFD700' : '#FFFFFF';
            ctx.font = isSelected || isHovered ? 'bold 24px Arial' : '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.options[i], canvas.width / 2, startY + i * optionHeight);
        }

        // Draw instructions
        ctx.fillStyle = '#888888';
        ctx.font = '14px Arial';
        ctx.fillText(
            'ESC - Toggle pause | WASD/Arrow keys - Navigate | Enter/Space/Click - Select',
            canvas.width / 2,
            canvas.height - 50
        );

        // Restore context
        ctx.restore();
    }

    isMouseOverOption(optionIndex, canvas) {
        const startY = canvas.height / 2;
        const optionHeight = 60;
        const optionY = startY + optionIndex * optionHeight;

        return (
            this.mousePos.x >= canvas.width / 2 - 100 &&
            this.mousePos.x <= canvas.width / 2 + 100 &&
            this.mousePos.y >= optionY - 20 &&
            this.mousePos.y <= optionY + 30
        );
    }
}
