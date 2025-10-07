import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

export class XPSystem extends GameObject {
    constructor() {
        super({ position: new Vector2(0, 0) });

        this.currentXP = 0;
        this.currentLevel = 1;
        this.xpToNextLevel = 100; // XP needed for level 2
        this.baseXPRequirement = 100;
        this.xpMultiplier = 1.1; // Each level requires 50% more XP

        // Listen for enemy deaths
        events.on('ENEMY_DIED', this, this.onEnemyDied.bind(this));
    }

    onEnemyDied(enemyData) {
        const xpGained = enemyData.xpValue || 10; // Default 10 XP per enemy
        this.addXP(xpGained);
    }

    addXP(amount) {
        this.currentXP += amount;

        // Check for level up
        if (this.currentXP >= this.xpToNextLevel) {
            this.levelUp();
        }

        // Emit XP change event for UI updates
        events.emit('XP_CHANGED', {
            currentXP: this.currentXP,
            xpToNext: this.xpToNextLevel,
            level: this.currentLevel,
            progress: this.currentXP / this.xpToNextLevel,
        });
    }

    levelUp() {
        this.currentLevel++;
        this.currentXP = Math.max(0, this.currentXP - this.xpToNextLevel);

        // Calculate XP required for next level
        this.xpToNextLevel = Math.floor(this.baseXPRequirement * Math.pow(this.xpMultiplier, this.currentLevel - 1));

        // Emit level up event
        events.emit('LEVEL_UP', {
            level: this.currentLevel,
            xpToNextLevel: this.xpToNextLevel,
        });
    }

    getStats() {
        return {
            level: this.currentLevel,
            currentXP: this.currentXP,
            xpToNext: this.xpToNextLevel,
            progress: this.currentXP / this.xpToNextLevel,
        };
    }
}
