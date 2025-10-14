import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { gameState } from '../GameState.js';

export class StartMenu extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.isVisible = true;
        this.selectedOption = 0;
        this.options = ['Start Game', 'Instructions'];
        this.showingInstructions = false;
        this.instructionsText = '';

        // Listen for input
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
        events.on('MOUSE_CLICK', this, this.handleMouseClick.bind(this));

        this.mousePos = { x: 0, y: 0 };
        document.addEventListener('mousemove', (e) => {
            const canvas = document.querySelector('canvas');
            const rect = canvas.getBoundingClientRect();
            this.mousePos.x = e.clientX - rect.left;
            this.mousePos.y = e.clientY - rect.top;
        });
    }

    handleKeyPress(event) {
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

        // Check each option with proper button area (both X and Y)
        for (let i = 0; i < this.options.length; i++) {
            const optionY = startY + i * optionHeight;
            const buttonTop = optionY - 30; // Same as rendering: startY + i * optionHeight - 30
            const buttonBottom = optionY + 20; // Allow for text height

            // Button horizontal bounds (same as rendering: canvas.width / 2 - 150, width: 300)
            const buttonLeft = canvas.width / 2 - 150;
            const buttonRight = canvas.width / 2 + 150;

            if (x >= buttonLeft && x <= buttonRight && y >= buttonTop && y <= buttonBottom) {
                this.selectedOption = i;
                this.selectOption();
                break;
            }
        }
    }

    handleClick(event) {
        // Legacy method - can be removed later
    }

    handleTouch(event) {
        // Legacy method - can be removed later
    }

    selectOption() {
        switch (this.selectedOption) {
            case 0: // Start Game
                this.startGame();
                break;
            case 1: // Instructions
                this.showInstructions();
                break;
        }
    }

    startGame() {
        this.isVisible = false;
        gameState.startGame();

        events.emit('START_GAME');
        soundManager.startBGM();

        // Remove event listeners
        document.removeEventListener('keydown', this.handleKeyPress.bind(this));
        events.off('MOUSE_CLICK', this);
    }

    showInstructions() {
        // Use a non-blocking method instead of alert
        this.showInstructionsOverlay();
    }

    showInstructionsOverlay() {
        // Create a temporary instructions overlay
        const instructionsText = `DUNGEON SURVIVORS TD

CONTROLS:
• WASD - Move player
• M - Toggle sound
• ESC - Pause game

GAMEPLAY:
• Survive waves of enemies
• Collect XP to level up
• Choose upgrades to become stronger
• Collect hearts to restore health
• Don't let enemies touch you!

Press any key to continue...`;

        // Store instructions for rendering
        this.showingInstructions = true;
        this.instructionsText = instructionsText;

        // Add temporary event listener for closing instructions
        const closeInstructions = (event) => {
            this.showingInstructions = false;
            this.instructionsText = '';
            document.removeEventListener('keydown', closeInstructions);
            document.removeEventListener('click', closeInstructions);
        };

        document.addEventListener('keydown', closeInstructions);
        document.addEventListener('click', closeInstructions);
    }

    draw(ctx, x, y) {
        if (!this.isVisible) return;

        // Save context
        ctx.save();

        // Reset transform to draw UI in screen space
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        const canvas = ctx.canvas;

        // Draw background overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // If showing instructions, show them instead of the menu
        if (this.showingInstructions) {
            this.drawInstructions(ctx, canvas);
        } else {
            // Draw title
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('DUNGEON SURVIVORS', canvas.width / 2, canvas.height / 2 - 100);

            // Draw subtitle
            ctx.fillStyle = '#CCCCCC';
            ctx.font = '18px Arial';
            ctx.fillText('A Vampire Survivors inspired game', canvas.width / 2, canvas.height / 2 - 60);

            // Draw menu options
            const startY = canvas.height / 2;
            const optionHeight = 60;

            for (let i = 0; i < this.options.length; i++) {
                const isSelected = i === this.selectedOption;
                const isHovered = this.isMouseOverOption(i, canvas);

                // Highlight selection
                if (isSelected || isHovered) {
                    ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
                    ctx.fillRect(canvas.width / 2 - 150, startY + i * optionHeight - 30, 300, 50);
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
                'Use WASD/Arrow keys to navigate, Enter/Space/Click to select',
                canvas.width / 2,
                canvas.height - 50
            );
        }

        // Restore context
        ctx.restore();
    }

    drawInstructions(ctx, canvas) {
        // Draw title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('DUNGEON SURVIVORS', canvas.width / 2, 100);

        // Draw instructions text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px Arial';
        ctx.textAlign = 'left';

        const lines = this.instructionsText.split('\n');
        const startY = 180;
        const lineHeight = 30;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.includes('CONTROLS:') || line.includes('GAMEPLAY:')) {
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 20px Arial';
            } else if (line.startsWith('•')) {
                ctx.fillStyle = '#CCCCCC';
                ctx.font = '16px Arial';
            } else if (line === 'DUNGEON SURVIVORS') {
                continue; // Skip title line as we already drew it
            } else {
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '18px Arial';
            }

            ctx.textAlign = 'center';
            ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
        }

        // Draw continue instruction
        ctx.fillStyle = '#888888';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Press any key or click to continue...', canvas.width / 2, canvas.height - 50);
    }

    isMouseOverOption(optionIndex, canvas) {
        const startY = canvas.height / 2;
        const optionHeight = 60;
        const optionY = startY + optionIndex * optionHeight;

        return (
            this.mousePos.x >= canvas.width / 2 - 150 &&
            this.mousePos.x <= canvas.width / 2 + 150 &&
            this.mousePos.y >= optionY - 20 &&
            this.mousePos.y <= optionY + 30
        );
    }
}
