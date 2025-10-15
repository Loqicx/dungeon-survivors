import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { gameState } from '../GameState.js';

/**
 * Pause menu system for game interruption and navigation
 * @extends GameObject
 */
export class PauseMenu extends GameObject {
    /**
     * Creates a pause menu instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeMenuState();
        this._setupReferences();
        this._setupEventListeners();
        this._setupWindowEventHandlers();
        this._setupMouseTracking();
    }

    /**
     * Initializes menu state properties
     * @private
     */
    _initializeMenuState() {
        this.isVisible = false;
        this.selectedOption = 0;
        this.options = ['Resume', 'Main Menu'];
    }

    /**
     * Sets up references to game systems
     * @private
     */
    _setupReferences() {
        this.gameLoop = null;
        this.renderCallback = null;
        this.mousePos = { x: 0, y: 0 };
    }

    /**
     * Sets up event listeners for pause menu
     * @private
     */
    _setupEventListeners() {
        events.on('GAME_LOOP_READY', this, (gameLoop) => {
            this.gameLoop = gameLoop;
        });

        events.on('RENDER_CALLBACK_READY', this, (renderCallback) => {
            this.renderCallback = renderCallback;
        });

        document.addEventListener('keydown', this.handleKeyPress.bind(this));
        events.on('MOUSE_CLICK', this, this.handleMouseClick.bind(this));
        window.addEventListener('touchPause', this.handleTouchPause.bind(this));
    }

    /**
     * Sets up window focus/blur event handlers
     * @private
     */
    _setupWindowEventHandlers() {
        window.addEventListener('blur', () => {
            if (gameState.isGameplayActive() && !this.isVisible) {
                this.pauseGame();
            }
        });

        window.addEventListener('focus', () => {
            // Don't auto-resume, let player choose
        });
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
        if (canvas) {
            const rect = canvas.getBoundingClientRect();
            this.mousePos.x = e.clientX - rect.left;
            this.mousePos.y = e.clientY - rect.top;
        }
    }

    /**
     * Handles keyboard input events
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyPress(event) {
        if (event.key === 'Escape') {
            this._handleEscapeKey();
            return;
        }

        if (!this.isVisible) return;
        this._handleMenuNavigation(event);
    }

    /**
     * Handles ESC key press for pause toggle
     * @private
     */
    _handleEscapeKey() {
        if (gameState.isGameStarted && !gameState.isGameOver && !gameState.isInMenu) {
            this.togglePause();
        }
    }

    /**
     * Handles menu navigation keys
     * @param {KeyboardEvent} event - Keyboard event
     * @private
     */
    _handleMenuNavigation(event) {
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

    /**
     * Handles mouse click events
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
     * Gets the menu option index from click coordinates
     * @param {number} x - Click X coordinate
     * @param {number} y - Click Y coordinate
     * @returns {number} Option index or -1 if no option clicked
     * @private
     */
    _getClickedOptionIndex(x, y) {
        const canvas = document.querySelector('canvas');
        const { startY, optionHeight, buttonLeft, buttonRight } = this._getMenuLayout(canvas);

        for (let i = 0; i < this.options.length; i++) {
            const { buttonTop, buttonBottom } = this._getOptionBounds(startY, i, optionHeight);

            if (x >= buttonLeft && x <= buttonRight && y >= buttonTop && y <= buttonBottom) {
                return i;
            }
        }

        return -1;
    }

    /**
     * Gets menu layout dimensions
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Object} Layout dimensions
     * @private
     */
    _getMenuLayout(canvas) {
        const startY = canvas.height / 2;
        const optionHeight = 60;
        const buttonLeft = canvas.width / 2 - 100;
        const buttonRight = canvas.width / 2 + 100;

        return { startY, optionHeight, buttonLeft, buttonRight };
    }

    /**
     * Gets bounds for a specific option
     * @param {number} startY - Starting Y position
     * @param {number} index - Option index
     * @param {number} optionHeight - Height between options
     * @returns {Object} Button bounds
     * @private
     */
    _getOptionBounds(startY, index, optionHeight) {
        const optionY = startY + index * optionHeight;
        return {
            buttonTop: optionY - 30,
            buttonBottom: optionY + 20,
        };
    }

    /**
     * Legacy click handler (no longer used)
     * @param {Event} event - Click event
     * @deprecated
     */
    handleClick(event) {
        // Legacy method
    }

    /**
     * Legacy touch handler (no longer used)
     * @param {Event} event - Touch event
     * @deprecated
     */
    handleTouch(event) {
        // Legacy method
    }

    /**
     * Toggles pause state
     */
    togglePause() {
        if (this.isVisible) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }

    /**
     * Pauses the game and shows menu
     */
    pauseGame() {
        this.isVisible = true;
        gameState.pause();
        events.emit('GAME_PAUSED');
    }

    /**
     * Resumes the game and hides menu
     */
    resumeGame() {
        this.isVisible = false;
        gameState.resume();
        events.emit('GAME_RESUMED');
    }

    /**
     * Handles touch pause events for mobile
     */
    handleTouchPause() {
        if (gameState.isGameStarted) {
            this.togglePause();
        }
    }

    /**
     * Executes the selected menu option
     */
    selectOption() {
        switch (this.selectedOption) {
            case 0:
                this.resumeGame();
                break;
            case 1:
                this.returnToMainMenu();
                break;
        }
    }

    /**
     * Returns to main menu and resets game
     */
    returnToMainMenu() {
        this._stopGameAndReset();
        this._reloadPage();
    }

    /**
     * Stops game and resets state
     * @private
     */
    _stopGameAndReset() {
        gameState.showMenu();
        this.isVisible = false;
        soundManager.stopBGM();
    }

    /**
     * Reloads the page to restart completely
     * @private
     */
    _reloadPage() {
        window.location.reload();
    }

    /**
     * Draws the pause menu
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position (unused in UI)
     * @param {number} y - Y position (unused in UI)
     */
    draw(ctx, x, y) {
        if (!this.isVisible) return;

        this._setupScreenSpaceRendering(ctx);
        this._renderMenuElements(ctx);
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
     * Renders all menu elements
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _renderMenuElements(ctx) {
        const canvas = ctx.canvas;

        this._drawBackgroundOverlay(ctx, canvas);
        this._drawTitle(ctx, canvas);
        this._drawMenuOptions(ctx, canvas);
        this._drawInstructions(ctx, canvas);
    }

    /**
     * Draws semi-transparent background overlay
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawBackgroundOverlay(ctx, canvas) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    /**
     * Draws pause menu title
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawTitle(ctx, canvas) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME PAUSED', canvas.width / 2, canvas.height / 2 - 80);
    }

    /**
     * Draws menu options with selection highlighting
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawMenuOptions(ctx, canvas) {
        const { startY, optionHeight } = this._getMenuLayout(canvas);

        for (let i = 0; i < this.options.length; i++) {
            const isSelected = i === this.selectedOption;
            const isHovered = this.isMouseOverOption(i, canvas);

            this._drawOptionBackground(ctx, canvas, i, startY, optionHeight, isSelected, isHovered);
            this._drawOptionText(ctx, canvas, i, startY, optionHeight, isSelected, isHovered);
        }
    }

    /**
     * Draws option background highlight
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {number} index - Option index
     * @param {number} startY - Starting Y position
     * @param {number} optionHeight - Height between options
     * @param {boolean} isSelected - Whether option is selected
     * @param {boolean} isHovered - Whether option is hovered
     * @private
     */
    _drawOptionBackground(ctx, canvas, index, startY, optionHeight, isSelected, isHovered) {
        if (isSelected || isHovered) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fillRect(canvas.width / 2 - 100, startY + index * optionHeight - 20, 200, 50);
        }
    }

    /**
     * Draws option text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {number} index - Option index
     * @param {number} startY - Starting Y position
     * @param {number} optionHeight - Height between options
     * @param {boolean} isSelected - Whether option is selected
     * @param {boolean} isHovered - Whether option is hovered
     * @private
     */
    _drawOptionText(ctx, canvas, index, startY, optionHeight, isSelected, isHovered) {
        ctx.fillStyle = isSelected || isHovered ? '#FFD700' : '#FFFFFF';
        ctx.font = isSelected || isHovered ? 'bold 24px Arial' : '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.options[index], canvas.width / 2, startY + index * optionHeight);
    }

    /**
     * Draws control instructions
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @private
     */
    _drawInstructions(ctx, canvas) {
        ctx.fillStyle = '#888888';
        ctx.font = '14px Arial';
        const instructions = 'ESC - Toggle pause | WASD/Arrow keys - Navigate | Enter/Space/Click - Select';
        ctx.fillText(instructions, canvas.width / 2, canvas.height - 50);
    }

    /**
     * Checks if mouse is over a specific menu option
     * @param {number} optionIndex - Index of option to check
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {boolean} True if mouse is over option
     */
    isMouseOverOption(optionIndex, canvas) {
        const { startY, optionHeight } = this._getMenuLayout(canvas);
        const optionY = startY + optionIndex * optionHeight;

        return (
            this.mousePos.x >= canvas.width / 2 - 100 &&
            this.mousePos.x <= canvas.width / 2 + 100 &&
            this.mousePos.y >= optionY - 20 &&
            this.mousePos.y <= optionY + 30
        );
    }
}
