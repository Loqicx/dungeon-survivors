import { events } from '../Events.class.js';
import { GameObject } from '../GameObject.class.js';
import { Vector2 } from '../Vector2.class.js';

export class HealthSystem extends GameObject {
    constructor(maxHealth = 100) {
        super({ position: new Vector2(0, 0) });

        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;

        // Listen for health upgrades
        events.on('HEALTH_UPGRADE', this, this.applyUpgrade.bind(this));
    }

    takeDamage(amount) {
        this.currentHealth = Math.max(0, this.currentHealth - amount);

        events.emit('HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            percentage: this.currentHealth / this.maxHealth,
        });

        if (this.currentHealth <= 0) {
            events.emit('PLAYER_DIED');
        }
    }

    heal(amount) {
        this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);

        events.emit('HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            percentage: this.currentHealth / this.maxHealth,
        });
    }

    applyUpgrade(upgradeData) {
        switch (upgradeData.type) {
            case 'maxHealth':
                this.maxHealth += upgradeData.value;
                this.currentHealth += upgradeData.value; // Also increase current health
                break;
            case 'heal':
                const healAmount = Math.floor(this.maxHealth * upgradeData.value);
                this.heal(healAmount);
                break;
        }

        events.emit('HEALTH_CHANGED', {
            currentHealth: this.currentHealth,
            maxHealth: this.maxHealth,
            percentage: this.currentHealth / this.maxHealth,
        });
    }

    getHealthPercentage() {
        return this.currentHealth / this.maxHealth;
    }

    isDead() {
        return this.currentHealth <= 0;
    }

    draw(ctx, x, y) {
        // HealthSystem rendert sich nicht selbst
        // UI wird von einem separaten System gehandhabt
    }
}
