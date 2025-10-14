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

// For Debugging purpose. Draws a grid
let bw = 1920;
let bh = 1280;

function drawBoard() {
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(2,7,159, 0.3)';
    ctx.font = '13px';
    ctx.fillStyle = 'rgba(2,7,159, 0.3)';

    for (let x = 0; x < bw; x += 32) {
        for (let y = 0; y < bh; y += 32) {
            if (DEBUG.drawGrid) {
                ctx.strokeRect(x, y, 32, 32);
            }
            if (DEBUG.drawCollision) {
                if (!isWalkable(x, y)) {
                    ctx.fillStyle = 'rgba(159, 2, 2, 0.3)';
                    ctx.fillRect(x, y, 32, 32);
                }
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 1)';

            if (DEBUG.drawTileCoordinate) {
                ctx.fillText(`${x / 32}, ${y / 32}`, x + 2, y + 10, 32);
            }
        }
    }
}

function drawCanvasCenter() {
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2 - 1);
    ctx.moveTo(canvas.width / 2 - 1, 0);
    ctx.lineTo(canvas.width / 2 - 1, canvas.height);
    ctx.stroke();
}
// ---------------------------------------

// Get Canvas and its drawing context with proper High-DPI support

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Dynamic canvas setup function for responsive design
function setupCanvas() {
    // Get device pixel ratio for sharp rendering on all displays
    const dpi = window.devicePixelRatio || 1;

    // Check if mobile device
    const isMobile =
        window.innerWidth <= 1024 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    let canvasWidth, canvasHeight;

    if (isMobile) {
        // Mobile: Use full viewport
        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;

        // Set CSS size to match viewport
        canvas.style.width = canvasWidth + 'px';
        canvas.style.height = canvasHeight + 'px';
    } else {
        // Desktop: Use fixed size
        canvasWidth = 1024;
        canvasHeight = 768;

        // Set CSS size
        canvas.style.width = canvasWidth + 'px';
        canvas.style.height = canvasHeight + 'px';
    }

    // Set the actual canvas size (accounting for device pixel ratio)
    canvas.width = canvasWidth * dpi;
    canvas.height = canvasHeight * dpi;

    // Scale the context to match the device pixel ratio
    ctx.scale(dpi, dpi);

    // Disable image smoothing for pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.msImageSmoothingEnabled = false;

    // Additional sharpness settings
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

// Define constants (may get moved to separate file).

const viewportTransform = {
    x: 0,
    y: 0,
    scale: 1,
};

// Define main scene.

const mainScene = new GameObject({ position: new Vector2(0, 0) });

// Define objects to build the scene and add them to it.

const groundSprite = new Sprite({
    resource: resources.images.ground,
    frameSize: new Vector2(1920, 1280),
    scale: 1,
});
// Position Scheme (temp): TileSize * nr. of Tiles in Direction + offset.
// const player = new Player(32 * 7 + 18, 32 * 6 + 18);
const player = new Player(tilePosition(30), tilePosition(20));

const heart = new Heart(tilePosition(40), tilePosition(10));

const enemySprite = {
    walkFront: resources.images.enemyWalkFront,
    walkBack: resources.images.enemyWalkBack,
    dieFront: resources.images.dieFront,
    dieBack: resources.images.dieBack,
};

// Create EnemySpawner for continuous spawning
const enemySpawner = new EnemySpawner(enemySprite);

// Create HeartSpawner for health drops
const heartSpawner = new HeartSpawner();

// Create XP system
const xpSystem = new XPSystem();
const xpUI = new XPUI();

// Create upgrade system
const upgradeMenu = new UpgradeMenu();
const healthSystem = new HealthSystem(100);

// Create menu systems
const startMenu = new StartMenu();
const pauseMenu = new PauseMenu();

// Create highscore system
const gameOverMenu = new GameOverMenu();
const scoreUI = new ScoreUI();

// Game state
let gameStarted = false;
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

// Root level update loop.
const update = (deltaTime) => {
    // Always update input to manage touch controls visibility
    if (mainScene.input) {
        mainScene.input.update();
    }

    // Only update game logic when gameplay is active (not paused, not in menu, not game over)
    if (gameState.isGameplayActive()) {
        mainScene.stepEntry(deltaTime, mainScene);
    }

    // Always update UI elements (they handle their own visibility)
    if (gameStarted) {
        xpUI.step(deltaTime, mainScene);
        scoreUI.step(deltaTime, mainScene);
    }
    upgradeMenu.stepEntry(deltaTime, mainScene);
};

// Root level drawing loop.
const draw = () => {
    // clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save canvas context state
    ctx.save();

    // Only apply camera transform if game has started and camera exists
    if (gameStarted && camera) {
        ctx.translate(camera.position.x, camera.position.y);
    }

    mainScene.draw(ctx, 0, 0);

    if (DEBUG.enabled) {
        drawBoard();
    }

    ctx.restore();

    // Render UI overlays (not affected by camera transform)
    ctx.save();

    // Render game UI elements if game has started
    if (gameStarted) {
        xpUI.draw(ctx, 0, 0);
        scoreUI.draw(ctx, 0, 0);
        upgradeMenu.draw(ctx, 0, 0);
    }

    // Always render pause menu
    pauseMenu.draw(ctx, 0, 0);

    // Game over menu on top of everything (it handles its own visibility)
    gameOverMenu.draw(ctx, 0, 0);

    ctx.restore();

    // drawCanvasCenter();
};

// Define gameLoop and add update and drawing loop to it.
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

// Add mouse click and touch event handling
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();

    // Get visual coordinates
    const visualX = event.clientX - rect.left;
    const visualY = event.clientY - rect.top;

    // Scale to logical canvas coordinates
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = visualX * scaleX;
    const y = visualY * scaleY;

    // Emit mouse click event for UI components
    events.emit('MOUSE_CLICK', { x, y });
});

canvas.addEventListener('touchend', (event) => {
    event.preventDefault(); // Prevent double-firing with click
    if (event.changedTouches && event.changedTouches.length > 0) {
        const touch = event.changedTouches[0];
        const rect = canvas.getBoundingClientRect();

        // Get visual coordinates
        const visualX = touch.clientX - rect.left;
        const visualY = touch.clientY - rect.top;

        // Scale to logical canvas coordinates
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const x = visualX * scaleX;
        const y = visualY * scaleY;

        // Emit the same event for touch
        events.emit('MOUSE_CLICK', { x, y });
    }
});

// Start the game loop (will show start menu first)
gameLoop.start();
