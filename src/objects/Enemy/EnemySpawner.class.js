import { Enemy } from './Enemy.class.js';
import { ExploderEnemy } from './ExploderEnemy.class.js';
import { ShooterEnemy } from './ShooterEnemy.class.js';
import { GameObject } from '../../GameObject.class.js';
import { Vector2 } from '../../Vector2.class.js';
import { resources } from '../../Resource.class.js';
import { tilePosition } from '../../utils/tilePosition.js';
import { PLAYFIELD } from '../../utils/constants.js';
import { events } from '../../Events.class.js';

export class EnemySpawner extends GameObject {
    constructor(sprites = null) {
        super({ position: new Vector2(0, 0) });

        this.spawnTimer = 0;
        this.spawnInterval = 2000; // 2 seconds between spawns (in milliseconds)
        this.minSpawnInterval = 500; // Minimum spawn interval (0.5 seconds)
        this.spawnRadius = 800; // Spawn radius around the player
        this.minSpawnDistance = 400; // Minimum distance to player
        this.maxEnemies = 50; // Maximum number of simultaneous enemies

        // Enemy sprites - use provided sprites or fallback to resources
        this.enemySprites = {
            type1: sprites || {
                walkFront: resources.images.enemyWalkFront,
                walkBack: resources.images.enemyWalkBack,
                dieFront: resources.images.dieFront,
                dieBack: resources.images.dieBack,
            },
            type2: {
                walkFront: resources.images.enemy2WalkFront,
                walkBack: resources.images.enemy2WalkBack,
                dieFront: resources.images.die2Front,
                dieBack: resources.images.die2Back,
            },
            type3: {
                walkFront: resources.images.enemy3WalkFront,
                walkBack: resources.images.enemy3WalkBack,
                dieFront: resources.images.die3Front,
                dieBack: resources.images.die3Back,
            },
        };

        // Current player level for spawn calculations
        this.playerLevel = 1;

        // Wave system
        this.waveTime = 0;
        this.currentWave = 1;
        this.enemiesThisWave = 0;
        this.enemiesPerWave = 10;

        this.player = null;
        this.camera = null;

        // Listen for level up events to increase difficulty
        events.on('LEVEL_UP', this, this.onLevelUp.bind(this));
    }

    onLevelUp(levelData) {
        // Store current player level
        this.playerLevel = levelData.level;

        // Reduce spawn interval by 0.1 seconds (100ms) per level
        const reduction = 100; // 0.1 seconds in milliseconds
        this.spawnInterval = Math.max(this.minSpawnInterval, this.spawnInterval - reduction);
    }

    findPlayerAndCamera() {
        if (!this.parent) return;

        // More robust way to find Player and Camera - check for specific properties instead of class names
        this.player = this.parent.children.find(
            (child) =>
                child.walkingSpeed !== undefined && // Player has walkingSpeed
                child.currentHealth !== undefined // Player has health
        );

        this.camera = this.parent.children.find(
            (child) => child.position && child.constructor.name === 'Camera' // Camera is less likely to be minified
        );

        // Fallback: try to find camera by checking for camera-specific properties
        if (!this.camera) {
            this.camera = this.parent.children.find(
                (child) =>
                    child.target !== undefined || // Camera might have target property
                    (child.position && child.constructor.toString().includes('Camera'))
            );
        }
    }

    findObjectByType(typeName) {
        return this.parent.children.find((child) => child.constructor.name === typeName);
    }

    getSpawnPosition() {
        if (!this.player) return new Vector2(0, 0);

        // Playfield boundaries (in pixel coordinates)
        const { minX, maxX, minY, maxY } = PLAYFIELD;

        let attempts = 0;
        let spawnX, spawnY;

        // Try up to 10 times to find a valid spawn position
        do {
            const angle = Math.random() * Math.PI * 2;
            const distance = this.minSpawnDistance + Math.random() * (this.spawnRadius - this.minSpawnDistance);

            spawnX = this.player.position.x + Math.cos(angle) * distance;
            spawnY = this.player.position.y + Math.sin(angle) * distance;

            attempts++;
        } while ((spawnX < minX || spawnX > maxX || spawnY < minY || spawnY > maxY) && attempts < 10);

        // If no valid position was found, spawn at playfield edge
        if (spawnX < minX || spawnX > maxX || spawnY < minY || spawnY > maxY) {
            // Choose random edge of the playfield
            const side = Math.floor(Math.random() * 4);
            switch (side) {
                case 0: // Top
                    spawnX = minX + Math.random() * (maxX - minX);
                    spawnY = minY;
                    break;
                case 1: // Right
                    spawnX = maxX;
                    spawnY = minY + Math.random() * (maxY - minY);
                    break;
                case 2: // Bottom
                    spawnX = minX + Math.random() * (maxX - minX);
                    spawnY = maxY;
                    break;
                case 3: // Left
                    spawnX = minX;
                    spawnY = minY + Math.random() * (maxY - minY);
                    break;
            }
        }

        return new Vector2(spawnX, spawnY);
    }

    spawnEnemy() {
        if (!this.parent) {
            return;
        }

        const currentEnemyCount = this.parent.children.filter(
            (child) => child instanceof Enemy || child instanceof ExploderEnemy || child instanceof ShooterEnemy
        ).length;

        // Check if maximum number reached
        if (currentEnemyCount >= this.maxEnemies) {
            return;
        }

        const spawnPos = this.getSpawnPosition();

        // Determine enemy type based on spawn chances
        const enemyType = this.determineEnemyType();

        let enemy;

        try {
            switch (enemyType) {
                case 'exploder':
                    enemy = new ExploderEnemy(spawnPos.x, spawnPos.y, this.enemySprites.type2);
                    break;
                case 'shooter':
                    enemy = new ShooterEnemy(spawnPos.x, spawnPos.y, this.enemySprites.type3);
                    break;
                default:
                    enemy = new Enemy(spawnPos.x, spawnPos.y, this.enemySprites.type1);
                    break;
            }

            this.parent.addChild(enemy);
            this.enemiesThisWave++;
        } catch (error) {
            console.error('Error creating enemy:', error);
        }
    }

    determineEnemyType() {
        const random = Math.random();

        // Base chances
        let exploderChance = 0.1; // 10% base chance
        let shooterChance = 0.05; // 5% base chance (rare)

        // Increase exploder chance with player level
        exploderChance = Math.min(0.4, 0.1 + (this.playerLevel - 1) * 0.03); // Cap at 40%

        // Shooter stays rare but increases slightly
        shooterChance = Math.min(0.15, 0.05 + (this.playerLevel - 1) * 0.01); // Cap at 15%

        if (random < shooterChance) {
            return 'shooter';
        } else if (random < shooterChance + exploderChance) {
            return 'exploder';
        } else {
            return 'normal';
        }
    }

    updateWaveSystem(deltaTime) {
        this.waveTime += deltaTime;

        // Every 30 seconds new wave
        const waveNumber = Math.floor(this.waveTime / 30000) + 1;

        if (waveNumber > this.currentWave) {
            this.currentWave = waveNumber;
            this.enemiesThisWave = 0;

            // Increase difficulty
            this.spawnInterval = Math.max(500, this.spawnInterval * 0.9); // Spawn faster
            this.maxEnemies = Math.min(100, this.maxEnemies + 5); // More enemies
            this.enemiesPerWave += 2;
        }
    }

    step(deltaTime, root) {
        // Only player is required for spawning, camera is optional
        if (!this.player) {
            this.findPlayerAndCamera();
            if (!this.player) {
                return;
            }
        }

        this.updateWaveSystem(deltaTime);

        // Spawn Timer
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        // Remove enemies that are too far away (Performance optimization)
        this.cleanupDistantEnemies();
    }

    cleanupDistantEnemies() {
        if (!this.parent || !this.player) return;

        // Playfield boundaries (in pixel coordinates)
        const { minX, maxX, minY, maxY } = PLAYFIELD;

        const cleanupDistance = this.spawnRadius * 1.5;

        const enemies = this.parent.children.filter((child) => child instanceof Enemy);
        enemies.forEach((enemy) => {
            const distance = Vector2.distance(enemy.position, this.player.position);
            const outsidePlayfield =
                enemy.position.x < minX ||
                enemy.position.x > maxX ||
                enemy.position.y < minY ||
                enemy.position.y > maxY;

            if (distance > cleanupDistance || outsidePlayfield) {
                enemy.destroy();
            }
        });
    }
}
