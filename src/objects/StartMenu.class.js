import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { gameState } from '../GameState.js';

/**
 * Start menu for game initialization and navigation
 * @extends GameObject
 */
export class StartMenu extends GameObject {
    /**
     * Creates a start menu instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeMenuState();
        this._setupEventListeners();
        this._setupMouseTracking();
    }

    /**
     * Initializes menu state and options
     * @private
     */
    _initializeMenuState() {
        this.isVisible = true;
        this.selectedOption = 0;
        this.options = ['Start Game', 'Instructions'];
        this.showingInstructions = false;
        this.instructionsText = '';
        this.mousePos = { x: 0, y: 0 };
    }

    /**
     * Sets up event listeners for input handling
     * @private
     */
    _setupEventListeners() {
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
        events.on('MOUSE_CLICK', this, this.handleMouseClick.bind(this));
    }

    /**
     * Sets up mouse position tracking
     * @private
     */
    _setupMouseTracking() {
        document.addEventListener('mousemove', (e) => {
            this._updateMousePosition(e);
        });
    }

    /**
     * Updates mouse position for hover effects
     * @param {MouseEvent} e - Mouse event
     * @private
     */
    _updateMousePosition(e) {
        const canvas = document.querySelector('canvas');
        const rect = canvas.getBoundingClientRect();
        this.mousePos.x = e.clientX - rect.left;
        this.mousePos.y = e.clientY - rect.top;
    }

    /**
     * Handles keyboard input for menu navigation
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyPress(event) {
        if (!this.isVisible) return;
        this._processKeyboardInput(event);
    }

    /**
     * Processes keyboard input for menu navigation
     * @param {KeyboardEvent} event - Keyboard event
     * @private
     */
    _processKeyboardInput(event) {
        switch (event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this._navigateUp();
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this._navigateDown();
                break;
            case 'Enter':
            case ' ':
                this.selectOption();
                break;
        }
    }

    /**
     * Navigates menu selection up
     * @private
     */
    _navigateUp() {
        this.selectedOption = Math.max(0, this.selectedOption - 1);
    }

    /**
     * Navigates menu selection down
     * @private
     */
    _navigateDown() {
        this.selectedOption = Math.min(this.options.length - 1, this.selectedOption + 1);
    }

    /**
     * Handles mouse click events on menu options
     * @param {Object} event - Mouse click event data
     */
    handleMouseClick(event) {
        if (!this.isVisible) return;

        const optionIndex = this._getClickedOptionIndex(event.x, event.y);
        if (optionIndex !== -1) {
            this.selectedOption = optionIndex;
            this.selectOption();
        }
    }

    /**
     * Gets the option index from click coordinates
     * @param {number} x - Click X coordinate
     * @param {number} y - Click Y coordinate
     * @returns {number} Option index or -1 if no option clicked
     * @private
     */
    _getClickedOptionIndex(x, y) {
        const canvas = document.querySelector('canvas');
        const { startY, optionHeight } = this._getMenuLayout(canvas);

        for (let i = 0; i < this.options.length; i++) {
            if (this._isClickOnOption(x, y, i, canvas, startY, optionHeight)) {
                return i;
            }
        }

        return -1;
    }

    /**
     * Gets menu layout configuration
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Object} Menu layout data
     * @private
     */
    _getMenuLayout(canvas) {
        return {
            startY: canvas.height / 2,
            optionHeight: 60,
        };
    }

    /**
     * Checks if click is on a specific option
     * @param {number} x - Click X coordinate
     * @param {number} y - Click Y coordinate
     * @param {number} optionIndex - Option index to check
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {number} startY - Menu start Y position
     * @param {number} optionHeight - Height between options
     * @returns {boolean} True if click is on option
     * @private
     */
    _isClickOnOption(x, y, optionIndex, canvas, startY, optionHeight) {
        const optionY = startY + optionIndex * optionHeight;
        const buttonTop = optionY - 30;
        const buttonBottom = optionY + 20;
        const buttonLeft = canvas.width / 2 - 150;
        const buttonRight = canvas.width / 2 + 150;

        return x >= buttonLeft && x <= buttonRight && y >= buttonTop && y <= buttonBottom;
    }

    /**
     * Legacy click handler (deprecated)
     * @param {Event} event - Click event
     * @deprecated
     */
    handleClick(event) {
        // Legacy method - can be removed later
    }

    /**
     * Legacy touch handler (deprecated)
     * @param {Event} event - Touch event
     * @deprecated
     */
    handleTouch(event) {
        // Legacy method - can be removed later
    }

    /**
     * Executes the selected menu option
     */
    selectOption() {
        switch (this.selectedOption) {
            case 0:
                this.startGame();
                break;
            case 1:
                this.showInstructions();
                break;
        }
    }

    /**
     * Starts the game and transitions from menu
     */
    startGame() {
        this._hideMenu();
        this._initializeGameState();
        this._startGameSystems();
        this._cleanupEventListeners();
    }

    /**
     * Hides the start menu
     * @private
     */
    _hideMenu() {
        this.isVisible = false;
    }

    /**
     * Initializes game state for gameplay
     * @private
     */
    _initializeGameState() {
        gameState.startGame();
    }

    /**
     * Starts game systems and audio
     * @private
     */
    _startGameSystems() {
        events.emit('START_GAME');
        soundManager.startBGM();
    }

    /**
     * Cleans up event listeners when starting game
     * @private
     */
    _cleanupEventListeners() {
        document.removeEventListener('keydown', this.handleKeyPress.bind(this));
        events.off('MOUSE_CLICK', this);
    }

    /**
     * Shows the instructions screen
     */
    showInstructions() {
        this.showInstructionsOverlay();
    }

    /**
     * Displays instructions overlay with game controls and info
     */
    showInstructionsOverlay() {
        const instructionsText = this._getInstructionsText();
        this._displayInstructions(instructionsText);
        this._setupInstructionsCloseHandler();
    }

    /**
     * Gets the instructions text content
     * @returns {string} Formatted instructions text
     * @private
     */
    _getInstructionsText() {
        return `DUNGEON SURVIVORS TD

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
    }

    /**
     * Displays instructions on screen
     * @param {string} instructionsText - Text to display
     * @private
     */
    _displayInstructions(instructionsText) {
        this.showingInstructions = true;
        this.instructionsText = instructionsText;
    }

    /**
     * Sets up event handler for closing instructions
     * @private
     */
    _setupInstructionsCloseHandler() {
        const closeInstructions = (event) => {
            this._closeInstructions();
            this._removeInstructionsListeners(closeInstructions);
        };

        document.addEventListener('keydown', closeInstructions);
        document.addEventListener('click', closeInstructions);
    }

    /**
     * Closes the instructions overlay
     * @private
     */
    _closeInstructions() {
        this.showingInstructions = false;
        this.instructionsText = '';
    }

    /**
     * Removes instructions event listeners
     * @param {Function} closeInstructions - Close handler function
     * @private
     */
    _removeInstructionsListeners(closeInstructions) {
        document.removeEventListener('keydown', closeInstructions);
        document.removeEventListener('click', closeInstructions);
    }

    /**
     * Draws the start menu
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position (unused in UI)
     * @param {number} y - Y position (unused in UI)
     */
    draw(ctx, x, y) {
        if (!this.isVisible) return;

        this._setupScreenSpaceRendering(ctx);
        this._renderMenuContent(ctx);
        ctx.restore();
    }

    /**
     * Sets up screen space rendering for UI
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _setupScreenSpaceRendering(ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    /**
     * Renders main menu content
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _renderMenuContent(ctx) {
        const canvas = ctx.canvas;

        this._drawBackground(ctx, canvas);

        if (this.showingInstructions) {
            this.drawInstructions(ctx, canvas);
        } else {
            this._drawMainMenu(ctx, canvas);
        }
    }

    /**
     * Draws background overlay
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawBackground(ctx, canvas) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    /**
     * Draws the main menu elements
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawMainMenu(ctx, canvas) {
        this._drawTitle(ctx, canvas);
        this._drawSubtitle(ctx, canvas);
        this._drawMenuOptions(ctx, canvas);
        this._drawControlsHelp(ctx, canvas);
    }

    /**
     * Draws the title text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawTitle(ctx, canvas) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('DUNGEON SURVIVORS', canvas.width / 2, canvas.height / 2 - 100);
    }

    /**
     * Draws the subtitle text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawSubtitle(ctx, canvas) {
        ctx.fillStyle = '#CCCCCC';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('A Vampire Survivors inspired game', canvas.width / 2, canvas.height / 2 - 60);
    }

    /**
     * Draws all menu options
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawMenuOptions(ctx, canvas) {
        const startY = canvas.height / 2;
        const optionHeight = 60;

        for (let i = 0; i < this.options.length; i++) {
            this._drawSingleOption(ctx, canvas, i, startY, optionHeight);
        }
    }

    /**
     * Draws a single menu option
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {number} index - Option index
     * @param {number} startY - Starting Y position
     * @param {number} optionHeight - Height between options
     * @private
     */
    _drawSingleOption(ctx, canvas, index, startY, optionHeight) {
        const isSelected = index === this.selectedOption;
        const isHovered = this.isMouseOverOption(index, canvas);
        const y = startY + index * optionHeight;

        this._drawOptionHighlight(ctx, canvas, isSelected, isHovered, y);
        this._drawOptionText(ctx, canvas, index, isSelected, isHovered, y);
    }

    /**
     * Draws option highlight background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {boolean} isSelected - Is option selected
     * @param {boolean} isHovered - Is option hovered
     * @param {number} y - Y position
     * @private
     */
    _drawOptionHighlight(ctx, canvas, isSelected, isHovered, y) {
        if (isSelected || isHovered) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - 150, y - 30, 300, 50);
        }
    }

    /**
     * Draws option text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {number} index - Option index
     * @param {boolean} isSelected - Is option selected
     * @param {boolean} isHovered - Is option hovered
     * @param {number} y - Y position
     * @private
     */
    _drawOptionText(ctx, canvas, index, isSelected, isHovered, y) {
        ctx.fillStyle = isSelected || isHovered ? '#FFD700' : '#FFFFFF';
        ctx.font = isSelected || isHovered ? 'bold 24px Arial' : '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.options[index], canvas.width / 2, y);
    }

    /**
     * Draws controls help text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawControlsHelp(ctx, canvas) {
        ctx.fillStyle = '#888888';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        const helpText = 'Use WASD/Arrow keys to navigate, Enter/Space/Click to select';
        ctx.fillText(helpText, canvas.width / 2, canvas.height - 50);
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
