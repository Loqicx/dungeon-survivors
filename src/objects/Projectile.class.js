import { GameObject } from '../GameObject.class.js';
import { Sprite } from '../Sprite.class.js';
import { Vector2 } from '../Vector2.class.js';
import { Enemy } from './Enemy/Enemy.class.js';

export class Projectile extends GameObject {
    constructor(x, y, targetPosition, damage = 10, speed = 200) {
        super({ position: new Vector2(x, y) });

        this.damage = damage;
        this.speed = speed; // Pixel pro Sekunde (jetzt konfigurierbar)
        this.lifetime = 3000; // 3 Sekunden maximal
        this.age = 0;

        // Berechne Richtung zum Ziel
        const direction = new Vector2(targetPosition.x - x, targetPosition.y - y);
        const distance = Math.sqrt(direction.x * direction.x + direction.y * direction.y);

        if (distance > 0) {
            this.velocity = new Vector2((direction.x / distance) * this.speed, (direction.y / distance) * this.speed);
        } else {
            this.velocity = new Vector2(0, 0);
        }

        // Einfache Projektil-Darstellung (gelber Kreis)
        this.sprite = new Sprite({
            resource: { image: this.createProjectileImage(), isLoaded: true },
            frameSize: new Vector2(6, 6),
            position: new Vector2(-3, -3),
        });
        this.addChild(this.sprite);
    }

    createProjectileImage() {
        // Erstelle ein kleines gelbes Projektil-Bild
        const canvas = document.createElement('canvas');
        canvas.width = 6;
        canvas.height = 6;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#FFD700'; // Gold
        ctx.beginPath();
        ctx.arc(3, 3, 2, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    }

    step(deltaTime, root) {
        // Bewege Projektil
        this.position.x += this.velocity.x * (deltaTime / 1000);
        this.position.y += this.velocity.y * (deltaTime / 1000);

        // Altern
        this.age += deltaTime;
        if (this.age >= this.lifetime) {
            this.destroy();
            return;
        }

        // Check collision with enemies
        this.checkEnemyCollisions(root);
    }

    checkEnemyCollisions(root) {
        if (!root) return;

        const enemies = root.children.filter((child) => child instanceof Enemy);

        enemies.forEach((enemy) => {
            const distance = Vector2.distance(this.position, enemy.position);

            if (distance < 20) {
                // Kollisions-Radius
                enemy.takeDamage(this.damage);
                this.destroy();
            }
        });
    }
}
