import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

/**
 * Upgrade menu system for player progression
 * @extends GameObject
 */
export class UpgradeMenu extends GameObject {
    /**
     * Creates an upgrade menu instance
     */
    constructor() {
        super({ position: new Vector2(0, 0) });

        this._initializeMenuState();
        this._initializeUpgradeDefinitions();
        this._setupEventListeners();
        this._setupInputControls();
    }

    /**
     * Initializes menu state properties
     * @private
     */
    _initializeMenuState() {
        this.isVisible = false;
        this.upgradeOptions = [];
        this.selectedIndex = 0;
        this.upgradeQueue = [];
        this.isProcessingQueue = false;
    }

    /**
     * Defines all available upgrade options
     * @private
     */
    _initializeUpgradeDefinitions() {
        this.allUpgrades = [
            {
                id: 'damage',
                name: 'Damage Boost',
                description: '+3 projectile damage',
                icon: '⚔️',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'damage', value: 3 }),
            },
            {
                id: 'projectileCount',
                name: 'Multi Shot',
                description: '+1 projectile per shot',
                icon: '🔫',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'projectileCount', value: 1 }),
            },
            {
                id: 'spread',
                name: 'Precision',
                description: 'Reduce projectile spread by 10%',
                icon: '🎯',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'spread', value: 0.1 }),
            },
            {
                id: 'projectileSpeed',
                name: 'Velocity',
                description: '+50 projectile speed',
                icon: '💨',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'projectileSpeed', value: 50 }),
            },
            {
                id: 'moveSpeed',
                name: 'Agility',
                description: 'Increase movement speed',
                icon: '👟',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'moveSpeed', value: 0.2 }),
            },
            {
                id: 'fireRate',
                name: 'Attack Speed',
                description: '15% faster shooting',
                icon: '⚡',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'fireRate', value: 0.15 }),
            },
            {
                id: 'maxHealth',
                name: 'Vitality',
                description: '+20 maximum health',
                icon: '❤️',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'maxHealth', value: 20 }),
            },
            {
                id: 'heal',
                name: 'Regeneration',
                description: 'Heal 40% of max health',
                icon: '💚',
                apply: () => events.emit('APPLY_UPGRADE', { type: 'heal', value: 0.4 }),
            },
        ];
    }

    /**
     * Sets up event listeners for menu operations
     * @private
     */
    _setupEventListeners() {
        events.on('LEVEL_UP', this, this.queueUpgrade.bind(this));

        this.gameLoop = null;
        this.renderCallback = null;

        events.on('GAME_LOOP_READY', this, (gameLoop) => {
            this.gameLoop = gameLoop;
        });

        events.on('RENDER_CALLBACK_READY', this, (renderCallback) => {
            this.renderCallback = renderCallback;
        });
    }

    /**
     * Sets up input controls for menu interaction
     * @private
     */
    _setupInputControls() {
        this._setupKeyboardControls();
        this._setupMouseControls();
    }

    /**
     * Sets up keyboard input handlers
     * @private
     */
    _setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.isVisible) return;
            this._handleKeyboardInput(e);
        });
    }

    /**
     * Handles keyboard input for menu navigation
     * @param {KeyboardEvent} e - Keyboard event
     * @private
     */
    _handleKeyboardInput(e) {
        switch (e.code) {
            case 'Digit1':
                this.selectUpgrade(0);
                break;
            case 'Digit2':
                this.selectUpgrade(1);
                break;
            case 'Digit3':
                this.selectUpgrade(2);
                break;
            case 'ArrowLeft':
                this.selectedIndex = Math.max(0, this.selectedIndex - 1);
                break;
            case 'ArrowRight':
                this.selectedIndex = Math.min(2, this.selectedIndex + 1);
                break;
            case 'Enter':
            case 'Space':
                this.selectUpgrade(this.selectedIndex);
                break;
        }
    }

    /**
     * Sets up mouse input handlers
     * @private
     */
    _setupMouseControls() {
        this._setupClickHandler();
        this._setupHoverHandler();
    }

    /**
     * Sets up mouse click event handling
     * @private
     */
    _setupClickHandler() {
        events.on('MOUSE_CLICK', this, (clickData) => {
            if (!this.isVisible) return;

            const { x, y } = clickData;
            const cardIndex = this.getCardIndexFromMousePosition(x, y);

            if (cardIndex !== -1) {
                this.selectUpgrade(cardIndex);
            }
        });
    }

    /**
     * Sets up mouse hover effect handling
     * @private
     */
    _setupHoverHandler() {
        document.addEventListener('mousemove', (e) => {
            if (!this.isVisible) return;
            this._handleMouseMove(e);
        });
    }

    /**
     * Handles mouse movement for hover effects
     * @param {MouseEvent} e - Mouse event
     * @private
     */
    _handleMouseMove(e) {
        const canvas = document.querySelector('canvas');
        if (!canvas) return;

        const { mouseX, mouseY } = this._getScaledMousePosition(e, canvas);
        const cardIndex = this.getCardIndexFromMousePosition(mouseX, mouseY);

        if (cardIndex !== -1) {
            this.selectedIndex = cardIndex;
            canvas.style.cursor = 'pointer';
        } else {
            canvas.style.cursor = 'default';
        }
    }

    /**
     * Gets scaled mouse position relative to canvas
     * @param {MouseEvent} e - Mouse event
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Object} Scaled mouse coordinates
     * @private
     */
    _getScaledMousePosition(e, canvas) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            mouseX: (e.clientX - rect.left) * scaleX,
            mouseY: (e.clientY - rect.top) * scaleY,
        };
    }

    /**
     * Queues an upgrade for processing
     * @param {Object} levelData - Level up data
     */
    queueUpgrade(levelData) {
        this.upgradeQueue.push(levelData);
        this.processUpgradeQueue();
    }

    /**
     * Processes the upgrade queue
     */
    processUpgradeQueue() {
        if (this._shouldSkipQueueProcessing()) return;

        this._startQueueProcessing();
    }

    /**
     * Checks if queue processing should be skipped
     * @returns {boolean} True if processing should be skipped
     * @private
     */
    _shouldSkipQueueProcessing() {
        return this.isProcessingQueue || this.upgradeQueue.length === 0 || this.isVisible;
    }

    /**
     * Starts processing the upgrade queue
     * @private
     */
    _startQueueProcessing() {
        this.isProcessingQueue = true;
        this.showUpgradeMenu(this.upgradeQueue.shift());
    }

    /**
     * Shows the upgrade menu with options
     * @param {Object} levelData - Level up data
     */
    showUpgradeMenu(levelData) {
        this._initializeMenuDisplay();
        this._pauseGame();
    }

    /**
     * Initializes menu display properties
     * @private
     */
    _initializeMenuDisplay() {
        this.isVisible = true;
        this.selectedIndex = 0;
        this.upgradeOptions = this.getRandomUpgrades(3);
    }

    /**
     * Pauses the game during upgrade selection
     * @private
     */
    _pauseGame() {
        events.emit('GAME_PAUSE_STATE', true);
    }

    /**
     * Gets random upgrade options
     * @param {number} count - Number of upgrades to select
     * @returns {Array} Array of upgrade options
     */
    getRandomUpgrades(count) {
        const shuffled = [...this.allUpgrades].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    }

    /**
     * Selects an upgrade option
     * @param {number} index - Index of upgrade to select
     */
    selectUpgrade(index) {
        if (index < 0 || index >= this.upgradeOptions.length) return;

        const selectedUpgrade = this.upgradeOptions[index];
        selectedUpgrade.apply();

        this.hideUpgradeMenu();
    }

    /**
     * Hides the upgrade menu and resumes game
     */
    hideUpgradeMenu() {
        this._resetMenuState();
        this._resetCursor();
        this._handleQueueCompletion();
    }

    /**
     * Resets menu state to hidden
     * @private
     */
    _resetMenuState() {
        this.isVisible = false;
        this.upgradeOptions = [];
        this.isProcessingQueue = false;
    }

    /**
     * Resets canvas cursor to default
     * @private
     */
    _resetCursor() {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            canvas.style.cursor = 'default';
        }
    }

    /**
     * Handles completion of upgrade queue processing
     * @private
     */
    _handleQueueCompletion() {
        if (this.upgradeQueue.length > 0) {
            setTimeout(() => {
                this.processUpgradeQueue();
            }, 100);
        } else {
            events.emit('GAME_PAUSE_STATE', false);
        }
    }

    /**
     * Gets card index from mouse position
     * @param {number} mouseX - Mouse X coordinate
     * @param {number} mouseY - Mouse Y coordinate
     * @returns {number} Card index or -1 if none found
     */
    getCardIndexFromMousePosition(mouseX, mouseY) {
        const canvas = document.querySelector('canvas');
        if (!canvas) return -1;

        const { cardWidth, cardHeight, spacing, startX, startY } = this._getCardDimensions(canvas);

        for (let i = 0; i < 3; i++) {
            if (this._isMouseOverCard(mouseX, mouseY, i, cardWidth, cardHeight, spacing, startX, startY)) {
                return i;
            }
        }

        return -1;
    }

    /**
     * Gets card layout dimensions
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Object} Card dimension properties
     * @private
     */
    _getCardDimensions(canvas) {
        const cardWidth = 200;
        const cardHeight = 150;
        const spacing = 20;
        const totalWidth = cardWidth * 3 + spacing * 2;
        const startX = (canvas.width - totalWidth) / 2;
        const startY = 180;

        return { cardWidth, cardHeight, spacing, startX, startY };
    }

    /**
     * Checks if mouse is over a specific card
     * @param {number} mouseX - Mouse X coordinate
     * @param {number} mouseY - Mouse Y coordinate
     * @param {number} cardIndex - Index of card to check
     * @param {number} cardWidth - Width of cards
     * @param {number} cardHeight - Height of cards
     * @param {number} spacing - Spacing between cards
     * @param {number} startX - Starting X position
     * @param {number} startY - Starting Y position
     * @returns {boolean} True if mouse is over card
     * @private
     */
    _isMouseOverCard(mouseX, mouseY, cardIndex, cardWidth, cardHeight, spacing, startX, startY) {
        const cardX = startX + (cardWidth + spacing) * cardIndex;
        const cardY = startY;

        return mouseX >= cardX && mouseX <= cardX + cardWidth && mouseY >= cardY && mouseY <= cardY + cardHeight;
    }

    /**
     * Draws the upgrade menu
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
        this.drawOverlay(ctx);
        this.drawUpgradeCards(ctx);
        this.drawQueueIndicator(ctx);
        this.drawInstructions(ctx);
    }

    /**
     * Draws menu overlay and title
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawOverlay(ctx) {
        this._drawBackground(ctx);
        this._drawTitle(ctx);
        this._drawSubtitle(ctx);
    }

    /**
     * Draws semi-transparent background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawBackground(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    /**
     * Draws main title
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawTitle(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('LEVEL UP!', ctx.canvas.width / 2, 80);
    }

    /**
     * Draws subtitle instruction
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawSubtitle(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px Arial';
        ctx.fillText('Choose an upgrade:', ctx.canvas.width / 2, 120);
    }

    /**
     * Draws upgrade cards
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawUpgradeCards(ctx) {
        const { cardWidth, cardHeight, spacing, startX, startY } = this._getCardDimensions(ctx.canvas);

        this.upgradeOptions.forEach((upgrade, index) => {
            const x = startX + (cardWidth + spacing) * index;
            const y = startY;

            this._drawSingleCard(ctx, upgrade, index, x, y, cardWidth, cardHeight);
        });
    }

    /**
     * Draws a single upgrade card
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} upgrade - Upgrade data
     * @param {number} index - Card index
     * @param {number} x - Card X position
     * @param {number} y - Card Y position
     * @param {number} cardWidth - Card width
     * @param {number} cardHeight - Card height
     * @private
     */
    _drawSingleCard(ctx, upgrade, index, x, y, cardWidth, cardHeight) {
        const isSelected = index === this.selectedIndex;

        this._drawCardBackground(ctx, x, y, cardWidth, cardHeight, isSelected);
        this._drawCardBorder(ctx, x, y, cardWidth, cardHeight, isSelected);
        this._drawCardContent(ctx, upgrade, index, x, y, cardWidth, cardHeight, isSelected);
    }

    /**
     * Draws card background
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} cardWidth - Card width
     * @param {number} cardHeight - Card height
     * @param {boolean} isSelected - Whether card is selected
     * @private
     */
    _drawCardBackground(ctx, x, y, cardWidth, cardHeight, isSelected) {
        ctx.fillStyle = isSelected ? '#555555' : '#222222';
        ctx.fillRect(x, y, cardWidth, cardHeight);
    }

    /**
     * Draws card border with selection effects
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} cardWidth - Card width
     * @param {number} cardHeight - Card height
     * @param {boolean} isSelected - Whether card is selected
     * @private
     */
    _drawCardBorder(ctx, x, y, cardWidth, cardHeight, isSelected) {
        if (isSelected) {
            ctx.shadowColor = '#FFD700';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 4;
        } else {
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#666666';
            ctx.lineWidth = 2;
        }

        ctx.strokeRect(x, y, cardWidth, cardHeight);
        ctx.shadowBlur = 0;
    }

    /**
     * Draws card content (icon, name, description, hotkey)
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {Object} upgrade - Upgrade data
     * @param {number} index - Card index
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} cardWidth - Card width
     * @param {number} cardHeight - Card height
     * @param {boolean} isSelected - Whether card is selected
     * @private
     */
    _drawCardContent(ctx, upgrade, index, x, y, cardWidth, cardHeight, isSelected) {
        const centerX = x + cardWidth / 2;

        this._drawCardIcon(ctx, upgrade.icon, centerX, y + 50);
        this._drawCardName(ctx, upgrade.name, centerX, y + 80);
        this._drawCardDescription(ctx, upgrade.description, centerX, y + 100, cardWidth);
        this._drawCardHotkey(ctx, index + 1, centerX, y + cardHeight - 10, isSelected);
    }

    /**
     * Draws card icon
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {string} icon - Icon text
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawCardIcon(ctx, icon, x, y) {
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(icon, x, y);
    }

    /**
     * Draws card name
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {string} name - Upgrade name
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _drawCardName(ctx, name, x, y) {
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = '#FFD700';
        ctx.fillText(name, x, y);
    }

    /**
     * Draws card description with text wrapping
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {string} description - Upgrade description
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} cardWidth - Card width for wrapping
     * @private
     */
    _drawCardDescription(ctx, description, x, y, cardWidth) {
        ctx.font = '12px Arial';
        ctx.fillStyle = '#CCCCCC';
        this.wrapText(ctx, description, x, y, cardWidth - 20, 14);
    }

    /**
     * Draws card hotkey
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} keyNumber - Hotkey number
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {boolean} isSelected - Whether card is selected
     * @private
     */
    _drawCardHotkey(ctx, keyNumber, x, y, isSelected) {
        ctx.font = 'bold 14px Arial';
        ctx.fillStyle = isSelected ? '#FFD700' : '#888888';
        ctx.fillText(`[${keyNumber}]`, x, y);
    }

    /**
     * Wraps text to fit within specified width
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {string} text - Text to wrap
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {number} maxWidth - Maximum width
     * @param {number} lineHeight - Height between lines
     */
    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;

            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, x, currentY);
                line = words[n] + ' ';
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
    }

    /**
     * Draws control instructions
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawInstructions(ctx) {
        ctx.fillStyle = '#AAAAAA';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';

        const instructions = ['Press 1, 2, or 3 to select an upgrade', 'Use arrow keys + Enter or click with mouse'];

        instructions.forEach((instruction, index) => {
            const y = ctx.canvas.height - 60 + index * 20;
            ctx.fillText(instruction, ctx.canvas.width / 2, y);
        });
    }

    /**
     * Draws upgrade queue indicator
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     */
    drawQueueIndicator(ctx) {
        if (this.upgradeQueue.length === 0) return;

        this._drawQueueText(ctx);
        this._drawQueueIcons(ctx);
        this._resetTextAlignment(ctx);
    }

    /**
     * Draws queue counter text
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawQueueText(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'right';

        const levelText = this.upgradeQueue.length > 1 ? 'levels' : 'level';
        const queueText = `+${this.upgradeQueue.length} more ${levelText}`;

        ctx.fillText(queueText, ctx.canvas.width - 20, 30);
    }

    /**
     * Draws queue indicator icons
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _drawQueueIcons(ctx) {
        const maxIcons = Math.min(this.upgradeQueue.length, 5);

        for (let i = 0; i < maxIcons; i++) {
            ctx.fillStyle = '#FFD700';
            ctx.font = '16px Arial';
            ctx.fillText('⭐', ctx.canvas.width - 40 - i * 20, 55);
        }
    }

    /**
     * Resets text alignment to center
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @private
     */
    _resetTextAlignment(ctx) {
        ctx.textAlign = 'center';
    }
}
