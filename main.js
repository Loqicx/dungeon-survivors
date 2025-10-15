import { Camera } from './src/Camera.class.js';
import { events } from './src/Events.class.js';
import { GameLoop } from './src/GameLoop.class.js';
import { GameObject } from './src/GameObject.class.js';
import { gameState } from './src/GameState.js';
import { DOWN, Input, LEFT, UP, RIGHT } from './src/Input.class.js';
import { Enemy } from './src/objects/Enemy/Enemy.class.js';
import { EnemySpawner } from './src/objects/Enemy/EnemySpawner.class.js';
import { Heart } from './src/objects/heart/Heart.class.js';
import { HeartSpawner } from './src/objects/HeartSpawner.class.js';
import { Player } from './src/objects/Player/Player.class.js';
import { XPSystem } from './src/objects/XPSystem.class.js';
import { XPUI } from './src/objects/XPUI.class.js';
import { UpgradeMenu } from './src/objects/UpgradeMenu.class.js';
import { HealthSystem } from './src/objects/HealthSystem.class.js';
import { StartMenu } from './src/objects/StartMenu.class.js';
import { PauseMenu } from './src/objects/PauseMenu.class.js';
import { GameOverMenu } from './src/objects/GameOverMenu.class.js';
import { ScoreUI } from './src/objects/ScoreUI.class.js';
import { highscoreManager } from './src/HighscoreManager.class.js';
import './src/MobileSupport.class.js'; // Initialize mobile support
import './src/MobileUI.class.js'; // Initialize mobile UI utilities
import { resources } from './src/Resource.class.js';
import { soundManager } from './src/SoundManager.class.js';
import { Sprite } from './src/Sprite.class.js';
import { isWalkable } from './src/utils/collision.js';
import { DEBUG } from './src/utils/constants.js';
import { tilePosition } from './src/utils/tilePosition.js';
import { Vector2 } from './src/Vector2.class.js';
import './style.css';

// Debug board dimensions for drawing grid
/** @type {number} Debug board width for grid visualization */
let bw = 1920;
/** @type {number} Debug board height for grid visualization */
let bh = 1280;

/**
 * Draws debugging grid and collision information on the canvas
 * Only renders when DEBUG flags are enabled
 */
function drawBoard() {
    _setupDebugDrawingStyle();
    _drawDebugGrid();
}

/**
 * Sets up the drawing style for debug information
 * @private
 */
function _setupDebugDrawingStyle() {
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(2,7,159, 0.3)';
    ctx.font = '13px';
    ctx.fillStyle = 'rgba(2,7,159, 0.3)';
}

/**
 * Draws the debug grid with collision and coordinate information
 * @private
 */
function _drawDebugGrid() {
    for (let x = 0; x < bw; x += 32) {
        for (let y = 0; y < bh; y += 32) {
            _drawGridCell(x, y);
        }
    }
}

/**
 * Draws a single grid cell with debug information
 * @param {number} x - X coordinate of the cell
 * @param {number} y - Y coordinate of the cell
 * @private
 */
function _drawGridCell(x, y) {
    if (DEBUG.drawGrid) {
        ctx.strokeRect(x, y, 32, 32);
    }

    if (DEBUG.drawCollision && !isWalkable(x, y)) {
        ctx.fillStyle = 'rgba(159, 2, 2, 0.3)';
        ctx.fillRect(x, y, 32, 32);
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 1)';

    if (DEBUG.drawTileCoordinate) {
        ctx.fillText(`${x / 32}, ${y / 32}`, x + 2, y + 10, 32);
    }
}

/**
 * Draws crosshair lines at the center of the canvas for debugging
 */
function drawCanvasCenter() {
    _drawCenterCrosshair();
}

/**
 * Draws the crosshair lines
 * @private
 */
function _drawCenterCrosshair() {
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2 - 1);
    ctx.moveTo(canvas.width / 2 - 1, 0);
    ctx.lineTo(canvas.width / 2 - 1, canvas.height);
    ctx.stroke();
}
// ---------------------------------------

// Canvas and rendering context setup with High-DPI support
/** @type {HTMLCanvasElement} Main game canvas element */
const canvas = document.getElementById('gameCanvas');
/** @type {CanvasRenderingContext2D} 2D rendering context for the canvas */
const ctx = canvas.getContext('2d');

/**
 * Sets up canvas dimensions and rendering settings for optimal display
 * Handles both mobile and desktop configurations with HiDPI support
 */
function setupCanvas() {
    const dpi = _getDevicePixelRatio();
    const { canvasWidth, canvasHeight } = _calculateCanvasDimensions();

    _applyCanvasStyling(canvasWidth, canvasHeight);
    _configureCanvasBuffer(canvasWidth, canvasHeight, dpi);
    _setupRenderingContext(dpi);
}

/**
 * Gets the device pixel ratio for sharp rendering
 * @returns {number} The device pixel ratio
 * @private
 */
function _getDevicePixelRatio() {
    return window.devicePixelRatio || 1;
}

/**
 * Calculates canvas dimensions based on device type
 * @returns {{canvasWidth: number, canvasHeight: number}} Canvas dimensions
 * @private
 */
function _calculateCanvasDimensions() {
    const isMobile = _detectMobileDevice();

    if (isMobile) {
        return {
            canvasWidth: window.innerWidth,
            canvasHeight: window.innerHeight,
        };
    }

    return {
        canvasWidth: 1024,
        canvasHeight: 768,
    };
}

/**
 * Detects if the current device is mobile
 * @returns {boolean} True if mobile device
 * @private
 */
function _detectMobileDevice() {
    const isMobileViewport = window.innerWidth <= 1024;
    const isMobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
    );

    return isMobileViewport || isMobileUserAgent;
}

/**
 * Applies CSS styling to the canvas element
 * @param {number} canvasWidth - The canvas width
 * @param {number} canvasHeight - The canvas height
 * @private
 */
function _applyCanvasStyling(canvasWidth, canvasHeight) {
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
}

/**
 * Configures the canvas buffer size with DPI scaling
 * @param {number} canvasWidth - The canvas width
 * @param {number} canvasHeight - The canvas height
 * @param {number} dpi - The device pixel ratio
 * @private
 */
function _configureCanvasBuffer(canvasWidth, canvasHeight, dpi) {
    canvas.width = canvasWidth * dpi;
    canvas.height = canvasHeight * dpi;
}

/**
 * Sets up the rendering context with optimal settings
 * @param {number} dpi - The device pixel ratio
 * @private
 */
function _setupRenderingContext(dpi) {
    ctx.scale(dpi, dpi);
    _disableImageSmoothing();
    _configureRenderingQuality();
}

/**
 * Disables image smoothing for pixel-perfect rendering
 * @private
 */
function _disableImageSmoothing() {
    ctx.imageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.msImageSmoothingEnabled = false;
}

/**
 * Configures additional rendering quality settings
 * @private
 */
function _configureRenderingQuality() {
    ctx.imageSmoothingQuality = 'high';
    ctx.textRenderingOptimization = 'optimizeSpeed';
}

// Setup canvas initially
setupCanvas();

// Re-setup canvas on orientation change or resize
window.addEventListener('resize', setupCanvas);
window.addEventListener('orientationchange', () => {
    setTimeout(setupCanvas, 100); // Small delay for orientation change
});

// Add sound toggle functionality (M key)
document.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
        soundManager.toggleMute();
    }
});

// Add canvas interaction event listeners
canvas.addEventListener('click', _handleCanvasClick);
canvas.addEventListener('touchend', _handleCanvasTouch);

// Viewport transformation constants (may be moved to separate config file)
/** @type {Object} Viewport transformation settings */
const viewportTransform = {
    x: 0,
    y: 0,
    scale: 1,
};

// Main scene and game objects initialization
/** @type {GameObject} Root scene object containing all game elements */
const mainScene = new GameObject({ position: new Vector2(0, 0) });

// Game objects and sprites setup
/** @type {Sprite} Ground background sprite */
const groundSprite = new Sprite({
    resource: resources.images.ground,
    frameSize: new Vector2(1920, 1280),
    scale: 1,
});

/** @type {Player} Main player character */
const player = new Player(tilePosition(30), tilePosition(20));

/** @type {Heart} Heart pickup for healing */
const heart = new Heart(tilePosition(40), tilePosition(10));

// Enemy sprite configuration
/** @type {Object} Enemy sprite resources for different animations */
const enemySprite = {
    walkFront: resources.images.enemyWalkFront,
    walkBack: resources.images.enemyWalkBack,
    dieFront: resources.images.dieFront,
    dieBack: resources.images.dieBack,
};

// Game system objects
/** @type {EnemySpawner} Handles continuous enemy spawning */
const enemySpawner = new EnemySpawner(enemySprite);

/** @type {HeartSpawner} Manages health drop spawning */
const heartSpawner = new HeartSpawner();

/** @type {XPSystem} Experience point management system */
const xpSystem = new XPSystem();
/** @type {XPUI} XP display user interface */
const xpUI = new XPUI();

/** @type {UpgradeMenu} Player upgrade selection menu */
const upgradeMenu = new UpgradeMenu();
/** @type {HealthSystem} Player health management system */
const healthSystem = new HealthSystem(100);

// Menu and UI systems
/** @type {StartMenu} Game start menu */
const startMenu = new StartMenu();
/** @type {PauseMenu} Game pause menu */
const pauseMenu = new PauseMenu();
/** @type {GameOverMenu} Game over screen */
const gameOverMenu = new GameOverMenu();
/** @type {ScoreUI} Score display interface */
const scoreUI = new ScoreUI();

// Game state variables
/** @type {boolean} Flag indicating if the game has started */
let gameStarted = false;
/** @type {Camera|null} Game camera for viewport management */
let camera = null;

// Listen for game start event
events.on('START_GAME', null, () => {
    gameStarted = true;
    gameState.startGame();

    // Add game objects to scene when game starts (excluding UI elements)
    mainScene.addChild(groundSprite);
    mainScene.addChild(player);
    mainScene.addChild(heart);
    mainScene.addChild(enemySpawner);
    mainScene.addChild(heartSpawner);
    mainScene.addChild(xpSystem);
    mainScene.addChild(healthSystem);
    // UI elements (xpUI, scoreUI) are rendered separately as overlays

    // Reset highscore session for new game
    highscoreManager.resetSession();

    camera = new Camera(player.position.x, player.position.y);
    mainScene.addChild(camera);

    mainScene.input = new Input();

    // Start background music
    soundManager.startBGM();
});

// Listen for player healing
events.on('HEART_COLLECTED', null, (healData) => {
    player.heal(healData.healAmount);
});

// Listen for player death
events.on('PLAYER_DIED', null, () => {
    // Game over will be handled by GameOverMenu
    // No longer need alert or immediate reload
});

// Initial scene setup (before game starts)
mainScene.addChild(startMenu);
mainScene.addChild(pauseMenu);
// GameOverMenu is rendered as UI overlay, not part of main scene

// Listen for pause events from upgrade menu
events.on('GAME_PAUSE_STATE', null, (pauseState) => {
    if (pauseState) {
        gameState.pause();
    } else {
        gameState.resume();
    }
});

/**
 * Main game update loop - handles all game logic updates
 * @param {number} deltaTime - Time elapsed since last frame in milliseconds
 */
const update = (deltaTime) => {
    _updateInputSystem();
    _updateGameLogic(deltaTime);
    _updateUIElements(deltaTime);
};

/**
 * Updates input system for touch controls visibility
 * @private
 */
function _updateInputSystem() {
    if (mainScene.input) {
        mainScene.input.update();
    }
}

/**
 * Updates game logic when gameplay is active
 * @param {number} deltaTime - Time elapsed since last frame
 * @private
 */
function _updateGameLogic(deltaTime) {
    if (gameState.isGameplayActive()) {
        mainScene.stepEntry(deltaTime, mainScene);
    }
}

/**
 * Updates UI elements that handle their own visibility
 * @param {number} deltaTime - Time elapsed since last frame
 * @private
 */
function _updateUIElements(deltaTime) {
    if (gameStarted) {
        xpUI.step(deltaTime, mainScene);
        scoreUI.step(deltaTime, mainScene);
    }
    upgradeMenu.stepEntry(deltaTime, mainScene);
}

/**
 * Main game drawing loop - renders all visual elements
 */
const draw = () => {
    _clearCanvas();
    _renderGameWorld();
    _renderUIOverlays();
};

/**
 * Clears the canvas for the next frame
 * @private
 */
function _clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/**
 * Renders the game world with camera transformation
 * @private
 */
function _renderGameWorld() {
    ctx.save();
    _applyCameraTransform();
    _drawMainScene();
    _drawDebugElements();
    ctx.restore();
}

/**
 * Applies camera transformation if game is active
 * @private
 */
function _applyCameraTransform() {
    if (gameStarted && camera) {
        ctx.translate(camera.position.x, camera.position.y);
    }
}

/**
 * Draws the main scene objects
 * @private
 */
function _drawMainScene() {
    mainScene.draw(ctx, 0, 0);
}

/**
 * Draws debug elements if enabled
 * @private
 */
function _drawDebugElements() {
    if (DEBUG.enabled) {
        drawBoard();
    }
}

/**
 * Renders UI overlays without camera transformation
 * @private
 */
function _renderUIOverlays() {
    ctx.save();
    _drawGameUI();
    _drawMenus();
    ctx.restore();
}

/**
 * Draws game UI elements if game has started
 * @private
 */
function _drawGameUI() {
    if (gameStarted) {
        xpUI.draw(ctx, 0, 0);
        scoreUI.draw(ctx, 0, 0);
        upgradeMenu.draw(ctx, 0, 0);
    }
}

/**
 * Draws menu systems on top of everything
 * @private
 */
function _drawMenus() {
    pauseMenu.draw(ctx, 0, 0);
    gameOverMenu.draw(ctx, 0, 0);
}

// Game loop initialization and event system setup
/** @type {GameLoop} Main game loop handling updates and rendering */
const gameLoop = new GameLoop(update, draw);

// Make gameLoop and render function available to upgrade menu
events.emit('GAME_LOOP_READY', gameLoop);
events.emit('RENDER_CALLBACK_READY', draw);

// Add sound toggle functionality (M key)
document.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
        soundManager.toggleMute();
    }
});

/**
 * Handles mouse click events on the canvas
 * Converts screen coordinates to logical canvas coordinates
 * @param {MouseEvent} event - The mouse click event
 */
function _handleCanvasClick(event) {
    const coordinates = _getLogicalCoordinatesFromMouse(event);
    events.emit('MOUSE_CLICK', coordinates);
}

/**
 * Handles touch end events on the canvas
 * Prevents double-firing with click events and converts coordinates
 * @param {TouchEvent} event - The touch event
 */
function _handleCanvasTouch(event) {
    event.preventDefault();

    if (_hasTouchPoints(event)) {
        const coordinates = _getLogicalCoordinatesFromTouch(event);
        events.emit('MOUSE_CLICK', coordinates);
    }
}

/**
 * Converts mouse event to logical canvas coordinates
 * @param {MouseEvent} event - The mouse event
 * @returns {{x: number, y: number}} Logical coordinates
 * @private
 */
function _getLogicalCoordinatesFromMouse(event) {
    const rect = canvas.getBoundingClientRect();
    const visualX = event.clientX - rect.left;
    const visualY = event.clientY - rect.top;

    return _convertToLogicalCoordinates(visualX, visualY, rect);
}

/**
 * Converts touch event to logical canvas coordinates
 * @param {TouchEvent} event - The touch event
 * @returns {{x: number, y: number}} Logical coordinates
 * @private
 */
function _getLogicalCoordinatesFromTouch(event) {
    const touch = event.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const visualX = touch.clientX - rect.left;
    const visualY = touch.clientY - rect.top;

    return _convertToLogicalCoordinates(visualX, visualY, rect);
}

/**
 * Converts visual coordinates to logical canvas coordinates
 * @param {number} visualX - Visual X coordinate
 * @param {number} visualY - Visual Y coordinate
 * @param {DOMRect} rect - Canvas bounding rectangle
 * @returns {{x: number, y: number}} Logical coordinates
 * @private
 */
function _convertToLogicalCoordinates(visualX, visualY, rect) {
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
        x: visualX * scaleX,
        y: visualY * scaleY,
    };
}

/**
 * Checks if touch event has valid touch points
 * @param {TouchEvent} event - The touch event
 * @returns {boolean} True if has valid touch points
 * @private
 */
function _hasTouchPoints(event) {
    return event.changedTouches && event.changedTouches.length > 0;
}

// Start the game loop (will show start menu first)
gameLoop.start();
