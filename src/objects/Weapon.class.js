import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';
import { soundManager } from '../SoundManager.class.js';
import { Enemy } from './Enemy/Enemy.class.js';
import { Projectile } from './Projectile.class.js';

export class Weapon extends GameObject {
    constructor(player) {
        super({ position: new Vector2(0, 0) });

        this.player = player;
        this.fireRate = 1000; // 1 shot per second (in milliseconds)
        this.lastFired = 0;
        this.damage = 10;
        this.range = 300; // Range for target detection
        this.projectileCount = 1; // Number of projectiles per shot
        this.projectileSpeed = 200; // Projectile speed
        this.spread = 0.1; // Spread between projectiles (in radians, ~5.7 degrees)

        // Listen for upgrade events
        events.on('APPLY_UPGRADE', this, this.applyUpgrade.bind(this));
    }

    findNearestEnemy(root) {
        // Search in the root scene (passed from step method)
        if (!root) return null;

        const enemies = root.children.filter((child) => child instanceof Enemy);

        if (enemies.length === 0) return null;

        let nearestEnemy = null;
        let nearestDistance = this.range;

        enemies.forEach((enemy) => {
            const distance = Vector2.distance(this.player.position, enemy.position);
            if (distance < nearestDistance) {
                nearestEnemy = enemy;
                nearestDistance = distance;
            }
        });

        return nearestEnemy;
    }

    canFire(currentTime) {
        return currentTime - this.lastFired >= this.fireRate;
    }

    fire(target, root) {
        if (!target || !root) return;

        const playerPos = this.player.position;

        // Play shooting sound
        soundManager.play('shot', 0.8);

        // Fire one or more projectiles
        for (let i = 0; i < this.projectileCount; i++) {
            // Calculate base direction to target
            const direction = new Vector2(target.position.x - playerPos.x, target.position.y - playerPos.y);
            const baseAngle = Math.atan2(direction.y, direction.x);

            // For multiple projectiles: apply spread
            let finalAngle = baseAngle;
            if (this.projectileCount > 1) {
                // Spread between -this.spread and +this.spread
                const spreadStep = (2 * this.spread) / (this.projectileCount - 1);
                const spreadOffset = i * spreadStep - this.spread;
                finalAngle = baseAngle + spreadOffset;
            }

            // Calculate target position based on final angle
            const range = 500; // Range for target calculation
            const targetPos = new Vector2(
                playerPos.x + Math.cos(finalAngle) * range,
                playerPos.y + Math.sin(finalAngle) * range
            );

            const projectile = new Projectile(playerPos.x, playerPos.y, targetPos, this.damage, this.projectileSpeed);

            // Add projectile to main scene, not to player
            root.addChild(projectile);
        }
    }

    step(deltaTime, root) {
        // Don't fire if player is dead
        if (this.player.isDead) return;

        const currentTime = Date.now();

        if (this.canFire(currentTime)) {
            const target = this.findNearestEnemy(root);

            if (target) {
                this.fire(target, root);
                this.lastFired = currentTime;
            }
        }
    }

    // Handle upgrade events from XP system
    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'fireRate':
                this.upgradeFireRate(upgradeData.value);
                break;
            case 'damage':
                this.upgradeDamage(upgradeData.value);
                break;
            case 'projectileCount':
                this.upgradeProjectileCount(upgradeData.value);
                break;
            case 'spread':
                this.upgradeSpread(upgradeData.value);
                break;
            case 'projectileSpeed':
                this.upgradeProjectileSpeed(upgradeData.value);
                break;
            case 'moveSpeed':
                // Forward to player
                events.emit('PLAYER_UPGRADE', { type: 'moveSpeed', value: upgradeData.value });
                break;
            case 'maxHealth':
                // Forward to health system
                events.emit('HEALTH_UPGRADE', { type: 'maxHealth', value: upgradeData.value });
                break;
            case 'heal':
                // Forward to health system
                events.emit('HEALTH_UPGRADE', { type: 'heal', value: upgradeData.value });
                break;
        }
    }

    // Upgrade methods for XP system
    upgradeFireRate(improvement = 0.1) {
        this.fireRate = Math.max(200, this.fireRate * (1 - improvement));
    }

    upgradeDamage(amount = 5) {
        this.damage += amount;
    }

    upgradeProjectileCount(amount = 1) {
        this.projectileCount += amount;

        // Increase spread by 10% for each additional projectile
        // This makes multishot more spread out as you get more projectiles
        for (let i = 0; i < amount; i++) {
            this.spread *= 1.1; // 10% increase per projectile
        }
    }

    upgradeSpread(reduction = 0.1) {
        this.spread = Math.max(0.05, this.spread * (1 - reduction));
    }

    upgradeProjectileSpeed(amount = 50) {
        this.projectileSpeed += amount;
    }
}
