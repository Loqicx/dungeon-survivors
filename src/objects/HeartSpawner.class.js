import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { Heart } from './heart/Heart.class.js';
import { tilePosition } from '../utils/tilePosition.js';
import { PLAYFIELD } from '../utils/constants.js';
import { events } from '../Events.class.js';

export class HeartSpawner extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.spawnTimer = 0;
        this.spawnInterval = 15000; // 15 seconds between heart spawns
        this.maxHearts = 2; // Maximum hearts on field at once
        this.player = null;

        // Listen for enemy deaths to potentially spawn hearts
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    findPlayer() {
        if (!this.parent) return;
        this.player = this.parent.children.find((child) => child.constructor.name === 'Player');
    }

    onEnemyDied(enemyData) {
        // 5% chance to drop a heart when enemy dies
        if (Math.random() < 0.001) {
            this.spawnHeartAt(enemyData.position.x, enemyData.position.y);
        }
    }

    spawnHeartAt(x, y) {
        if (!this.parent) return;

        const currentHearts = this.parent.children.filter((child) => child instanceof Heart).length;

        if (currentHearts >= this.maxHearts) {
            return; // Too many hearts already
        }

        const heart = new Heart(x, y);
        this.parent.addChild(heart);
    }

    spawnRandomHeart() {
        if (!this.player || !this.parent) return;

        const currentHearts = this.parent.children.filter((child) => child instanceof Heart).length;

        if (currentHearts >= this.maxHearts) {
            return; // Too many hearts already
        }

        // Spawn near player but not too close
        const spawnDistance = 200 + Math.random() * 300; // 200-500 pixels from player
        const angle = Math.random() * Math.PI * 2;

        const spawnX = this.player.position.x + Math.cos(angle) * spawnDistance;
        const spawnY = this.player.position.y + Math.sin(angle) * spawnDistance;

        // Check if spawn position is within playfield
        const { minX, maxX, minY, maxY } = PLAYFIELD;
        if (spawnX >= minX && spawnX <= maxX && spawnY >= minY && spawnY <= maxY) {
            this.spawnHeartAt(spawnX, spawnY);
        }
    }

    step(deltaTime, root) {
        if (!this.player) {
            this.findPlayer();
            return;
        }

        // Timer-based heart spawning
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval) {
            if (Math.random() < 0.001) {
                this.spawnRandomHeart();
            }
            this.spawnTimer = 0;
        }
    }
}
