import { events } from '../../Events.class';
import { GameObject } from '../../GameObject.class';
import { resources } from '../../Resource.class';
import { Sprite } from '../../Sprite.class';
import { easeInOut } from '../../utils/easing';
import { Vector2 } from '../../Vector2.class';

export class Heart extends GameObject {
    constructor(x, y) {
        super({ position: new Vector2(x, y) });

        const sprite = new Sprite({
            resource: resources.images.heart,
            position: new Vector2(-8, -8),
        });

        this.addChild(sprite);

        this.floatingPointA = this.position.duplicate();
        this.floatingPointB = this.position.duplicate();

        this.floatingPointA.y += 3;
        this.floatingPointB.y -= 3;
        this.destinationPosition = this.floatingPointA.duplicate();
        this.originPosition = this.position.duplicate();
        this.t = 0;
        this.speed = 0.008; // Adjust speed

        events.on('PLAYER_POSITION', this, (pos) => {
            this.checkCollision(pos);
        });
    }

    handleFloatingAnimation() {
        if (this.t < 1) {
            this.t += this.speed;
            if (this.t > 1) this.t = 1;
            const easedT = easeInOut(this.t);
            this.position = Vector2.lerp(this.originPosition, this.destinationPosition, easedT);
        } else {
            // Ziel erreicht, Zielpunkte tauschen
            if (Vector2.isEqual(this.destinationPosition, this.floatingPointA)) {
                this.originPosition = this.floatingPointA.duplicate();
                this.destinationPosition = this.floatingPointB.duplicate();
            } else {
                this.originPosition = this.floatingPointB.duplicate();
                this.destinationPosition = this.floatingPointA.duplicate();
            }
            this.t = 0;
        }
    }

    checkCollision(pos) {
        if (Vector2.distance(this.position, pos) < 24) {
            this.destroy();

            // Emit healing event instead of generic pickup
            events.emit('HEART_COLLECTED', {
                healAmount: 25,
                position: this.position,
            });

            // Keep the old event for compatibility
            events.emit('PLAYER_PICK_UP_ITEM', {
                image: resources.images.heart,
                position: this.position,
            });
        }
    }

    step(deltaTime) {
        super.step(deltaTime);
        this.handleFloatingAnimation();
    }
}
