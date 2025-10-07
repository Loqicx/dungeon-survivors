import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

export class UpgradeMenu extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.isVisible = false;
        this.upgradeOptions = [];
        this.selectedIndex = 0;

        // Upgrade queue for multiple level-ups
        this.upgradeQueue = [];
        this.isProcessingQueue = false;

        // Upgrade definitions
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

        // Listen for level up events
        events.on('LEVEL_UP', this, this.queueUpgrade.bind(this));

        // Store reference to game loop for pausing
        this.gameLoop = null;
        this.renderCallback = null;
        events.on('GAME_LOOP_READY', this, (gameLoop) => {
            this.gameLoop = gameLoop;
        });
        events.on('RENDER_CALLBACK_READY', this, (renderCallback) => {
            this.renderCallback = renderCallback;
        });

        // Input controls
        this.setupKeyboardControls();
        this.setupMouseControls();
    }

    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.isVisible) return;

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
        });
    }

    setupMouseControls() {
        // Mouse click handler
        document.addEventListener('click', (e) => {
            if (!this.isVisible) return;

            const canvas = document.querySelector('canvas');
            if (!canvas) return;

            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;

            // Check if click is on any upgrade card
            const cardIndex = this.getCardIndexFromMousePosition(mouseX, mouseY);
            if (cardIndex !== -1) {
                this.selectUpgrade(cardIndex);
            }
        });

        // Mouse move handler for hover effects
        document.addEventListener('mousemove', (e) => {
            if (!this.isVisible) return;

            const canvas = document.querySelector('canvas');
            if (!canvas) return;

            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;

            const cardIndex = this.getCardIndexFromMousePosition(mouseX, mouseY);
            if (cardIndex !== -1) {
                this.selectedIndex = cardIndex;
                canvas.style.cursor = 'pointer';
            } else {
                canvas.style.cursor = 'default';
            }
        });
    }

    queueUpgrade(levelData) {
        this.upgradeQueue.push(levelData);
        this.processUpgradeQueue();
    }

    processUpgradeQueue() {
        // If already processing or no upgrades in queue, do nothing
        if (this.isProcessingQueue || this.upgradeQueue.length === 0) {
            return;
        }

        // If menu is already visible, wait for current upgrade to finish
        if (this.isVisible) {
            return;
        }

        // Start processing the queue
        this.isProcessingQueue = true;
        this.showUpgradeMenu(this.upgradeQueue.shift());
    }

    showUpgradeMenu(levelData) {
        this.isVisible = true;
        this.selectedIndex = 0;

        // Select 3 random upgrades
        this.upgradeOptions = this.getRandomUpgrades(3);

        // Pause the game (both logic and rendering)
        events.emit('GAME_PAUSE_STATE', true);
    }

    getRandomUpgrades(count) {
        const shuffled = [...this.allUpgrades].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    }

    selectUpgrade(index) {
        if (index < 0 || index >= this.upgradeOptions.length) return;

        const selectedUpgrade = this.upgradeOptions[index];
        selectedUpgrade.apply();

        this.hideUpgradeMenu();
    }

    hideUpgradeMenu() {
        this.isVisible = false;
        this.upgradeOptions = [];

        // Reset cursor
        const canvas = document.querySelector('canvas');
        if (canvas) {
            canvas.style.cursor = 'default';
        }

        // Check if there are more upgrades in queue
        this.isProcessingQueue = false;

        if (this.upgradeQueue.length > 0) {
            // Process next upgrade immediately
            setTimeout(() => {
                this.processUpgradeQueue();
            }, 100); // Small delay for smooth transition
        } else {
            // No more upgrades, resume the game
            events.emit('GAME_PAUSE_STATE', false);
        }
    }

    getCardIndexFromMousePosition(mouseX, mouseY) {
        const canvas = document.querySelector('canvas');
        if (!canvas) return -1;

        const cardWidth = 200;
        const cardHeight = 150;
        const spacing = 20;
        const totalWidth = cardWidth * 3 + spacing * 2;
        const startX = (canvas.width - totalWidth) / 2;
        const startY = 180;

        for (let i = 0; i < 3; i++) {
            const cardX = startX + (cardWidth + spacing) * i;
            const cardY = startY;

            if (mouseX >= cardX && mouseX <= cardX + cardWidth && mouseY >= cardY && mouseY <= cardY + cardHeight) {
                return i;
            }
        }

        return -1; // No card found
    }

    draw(ctx, x, y) {
        if (!this.isVisible) return;

        // Save context and reset transform for UI
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.drawOverlay(ctx);
        this.drawUpgradeCards(ctx);
        this.drawQueueIndicator(ctx);
        this.drawInstructions(ctx);

        ctx.restore();
    }

    drawOverlay(ctx) {
        // Semi-transparent background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('LEVEL UP!', ctx.canvas.width / 2, 80);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px Arial';
        ctx.fillText('Choose an upgrade:', ctx.canvas.width / 2, 120);
    }

    drawUpgradeCards(ctx) {
        const cardWidth = 200;
        const cardHeight = 150;
        const spacing = 20;
        const totalWidth = cardWidth * 3 + spacing * 2;
        const startX = (ctx.canvas.width - totalWidth) / 2;
        const startY = 180;

        this.upgradeOptions.forEach((upgrade, index) => {
            const x = startX + (cardWidth + spacing) * index;
            const y = startY;

            // Card background
            const isSelected = index === this.selectedIndex;
            ctx.fillStyle = isSelected ? '#555555' : '#222222';
            ctx.fillRect(x, y, cardWidth, cardHeight);

            // Card border with glow effect for selected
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
            ctx.shadowBlur = 0; // Reset shadow

            // Icon
            ctx.font = '40px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(upgrade.icon, x + cardWidth / 2, y + 50);

            // Name
            ctx.font = 'bold 16px Arial';
            ctx.fillStyle = '#FFD700';
            ctx.fillText(upgrade.name, x + cardWidth / 2, y + 80);

            // Description
            ctx.font = '12px Arial';
            ctx.fillStyle = '#CCCCCC';
            this.wrapText(ctx, upgrade.description, x + cardWidth / 2, y + 100, cardWidth - 20, 14);

            // Hotkey
            ctx.font = 'bold 14px Arial';
            ctx.fillStyle = isSelected ? '#FFD700' : '#888888';
            ctx.fillText(`[${index + 1}]`, x + cardWidth / 2, y + cardHeight - 10);
        });
    }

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

    drawInstructions(ctx) {
        ctx.fillStyle = '#AAAAAA';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';

        const instructions = ['Press 1, 2, or 3 to select an upgrade', 'Use arrow keys + Enter or click with mouse'];

        instructions.forEach((instruction, index) => {
            ctx.fillText(instruction, ctx.canvas.width / 2, ctx.canvas.height - 60 + index * 20);
        });
    }

    drawQueueIndicator(ctx) {
        if (this.upgradeQueue.length === 0) return;

        // Draw queue indicator in top-right corner
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(
            `+${this.upgradeQueue.length} more level${this.upgradeQueue.length > 1 ? 's' : ''}`,
            ctx.canvas.width - 20,
            30
        );

        // Draw small icons for each queued upgrade
        for (let i = 0; i < Math.min(this.upgradeQueue.length, 5); i++) {
            ctx.fillStyle = '#FFD700';
            ctx.font = '16px Arial';
            ctx.fillText('⭐', ctx.canvas.width - 40 - i * 20, 55);
        }

        // Reset text alignment
        ctx.textAlign = 'center';
    }
}
