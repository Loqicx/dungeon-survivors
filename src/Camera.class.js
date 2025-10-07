import { events } from './Events.class.js';
import { GameObject } from './GameObject.class.js';
import { Vector2 } from './Vector2.class.js';

export class Camera extends GameObject {
    constructor(x, y) {
        super({});

        this.destinationPosition = new Vector2(x, y);

        events.on('PLAYER_POSITION', this, (playerPosition) => {
            // this.alignCameraToPlayer(playerPosition);

            this.destinationPosition = playerPosition;
        });
    }

    lookAt(position) {
        this.destinationPosition = position;
    }

    alignCameraToPosition(playerPosition) {
        const playerSizeCenter = 0;
        const canvasWidth = 1024;
        const canvasHeight = 768;
        const halfWidth = -playerSizeCenter + canvasWidth / 2;
        const halfHeight = -playerSizeCenter + canvasHeight / 2;

        const cameraDestination = new Vector2(-playerPosition.x + halfWidth, -playerPosition.y + halfHeight);
        this.moveCamera(cameraDestination);
    }

    moveCamera(position) {
        this.position = Vector2.lerp(position, this.position, 0.95);
    }

    step(deltaTime) {
        super.step(deltaTime);
        if (this.position !== this.destinationPosition) {
            this.alignCameraToPosition(this.destinationPosition);
        }
    }
}
