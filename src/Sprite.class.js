import { GameObject } from './GameObject.class.js';
import { Vector2 } from './Vector2.class.js';

export class Sprite extends GameObject {
    constructor({
        resource, // Sprite resource (image).
        frameSize, // Specific frame size if needed.
        hFrames, // Needed to select frames horizontally on a spritesheet using "frameSize".
        vFrames, // Needed to select frames vertically on a spritesheet using "frameSize".
        frame, // Select frame
        scale, //
        position,
        animations,
        debug,
    }) {
        super({});
        this.resource = resource;
        this.frameSize = frameSize ?? new Vector2(16, 16);
        this.hFrames = hFrames ?? 1;
        this.vFrames = vFrames ?? 1;
        this.frame = frame ?? 0;
        this.frameMap = new Map();
        this.scale = scale ?? 1;
        this.position = position ?? new Vector2(0, 0);
        this.animations = animations ?? null;
        this.debug = debug ?? false;

        this.createFrameMap();
    }

    createFrameMap() {
        let frameCount = 0;
        for (let v = 0; v < this.vFrames; v++) {
            for (let h = 0; h < this.hFrames; h++) {
                this.frameMap.set(frameCount, new Vector2(this.frameSize.x * h, this.frameSize.y * v));
                frameCount++;
            }
        }
    }

    resetFrameMap() {
        this.frameMap.clear();
    }
    step(deltaTime) {
        if (!this.animations) {
            return;
        }
        this.animations.step(deltaTime);
        this.frame = this.animations.frame;
    }

    drawImage(ctx, x, y, flipX = false) {
        if (!this.resource.isLoaded) {
            return;
        }

        if (flipX) {
            ctx.save();
            ctx.transalte(x + this.frameSize.x, y);
            ctx.scale(-1, 1);
            ctx.restore();
        }

        let frameCoordX = 0;
        let frameCoordY = 0;
        const frame = this.frameMap.get(this.frame);
        if (frame) {
            frameCoordX = frame.x;
            frameCoordY = frame.y;
        }

        const frameSizeX = this.frameSize.x;
        const frameSizeY = this.frameSize.y;

        ctx.drawImage(
            this.resource.image,
            frameCoordX,
            frameCoordY,
            frameSizeX,
            frameSizeY,
            x,
            y,
            frameSizeX * this.scale,
            frameSizeY * this.scale
        );

        if (this.debug) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'red';
            ctx.strokeRect(x, y, frameSizeX * this.scale, frameSizeY * this.scale);
        }
    }
}
