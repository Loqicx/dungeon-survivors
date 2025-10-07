import { events } from './Events.class.js';
import { Vector2 } from './Vector2.class.js';

export class GameObject {
    constructor({ position }) {
        this.position = position ?? new Vector2(0, 0);
        this.children = [];
        this.parent = null;
        this.name = this.constructor.name;
    }

    stepEntry(deltaTime, root) {
        this.children.forEach((child) => child.stepEntry(deltaTime, root));

        this.step(deltaTime, root);
    }

    step(deltaTime) {
        // Override in subclasses
    }

    draw(ctx, x, y) {
        const posX = x + this.position.x;
        const posY = y + this.position.y;

        this.drawImage(ctx, posX, posY);

        this.children.forEach((child) => child.draw(ctx, posX, posY));
    }

    drawImage(ctx, posX, posY) {}

    destroy() {
        this.children.forEach((child) => {
            child.destroy();
        });
        this.parent.removeChild(this);
    }

    addChild(gameObject) {
        gameObject.parent = this;
        this.children.push(gameObject);
    }

    removeChild(gameObject) {
        events.unsubscribe(gameObject);
        this.children = this.children.filter((gO) => {
            return gameObject !== gO;
        });
    }
}
