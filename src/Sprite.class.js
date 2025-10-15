import { GameObject } from './GameObject.class.js';
import { Vector2 } from './Vector2.class.js';

/**
 * Sprite class for rendering images and sprite animations
 * @extends GameObject
 */
export class Sprite extends GameObject {
    /**
     * Creates a new Sprite instance
     * @param {Object} config - Sprite configuration
     * @param {Object} config.resource - Sprite resource (image)
     * @param {Vector2} config.frameSize - Size of individual frames
     * @param {number} config.hFrames - Horizontal frames in spritesheet
     * @param {number} config.vFrames - Vertical frames in spritesheet
     * @param {number} config.frame - Current frame index
     * @param {number} config.scale - Scale factor for rendering
     * @param {Vector2} config.position - Sprite position
     * @param {Object} config.animations - Animation controller
     * @param {boolean} config.debug - Debug mode flag
     */
    constructor({ resource, frameSize, hFrames, vFrames, frame, scale, position, animations, debug }) {
        super({});
        this._initializeSpriteProperties(
            resource,
            frameSize,
            hFrames,
            vFrames,
            frame,
            scale,
            position,
            animations,
            debug
        );
        this.createFrameMap();
    }

    /**
     * Initializes sprite properties with defaults
     * @param {Object} resource - Sprite resource
     * @param {Vector2} frameSize - Frame size
     * @param {number} hFrames - Horizontal frames
     * @param {number} vFrames - Vertical frames
     * @param {number} frame - Current frame
     * @param {number} scale - Scale factor
     * @param {Vector2} position - Position
     * @param {Object} animations - Animations
     * @param {boolean} debug - Debug flag
     * @private
     */
    _initializeSpriteProperties(resource, frameSize, hFrames, vFrames, frame, scale, position, animations, debug) {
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
    }

    /**
     * Creates frame map for sprite animation
     */
    createFrameMap() {
        let frameCount = 0;
        for (let v = 0; v < this.vFrames; v++) {
            for (let h = 0; h < this.hFrames; h++) {
                this.frameMap.set(frameCount, new Vector2(this.frameSize.x * h, this.frameSize.y * v));
                frameCount++;
            }
        }
    }

    /**
     * Resets the frame map (clears all frames)
     */
    resetFrameMap() {
        this.frameMap.clear();
    }

    /**
     * Updates sprite animation
     * @param {number} deltaTime - Time elapsed since last frame
     */
    step(deltaTime) {
        if (!this.animations) return;

        this.animations.step(deltaTime);
        this.frame = this.animations.frame;
    }

    /**
     * Renders the sprite to the canvas
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X position to render at
     * @param {number} y - Y position to render at
     * @param {boolean} flipX - Whether to flip horizontally
     */
    drawImage(ctx, x, y, flipX = false) {
        if (!this.resource.isLoaded) return;

        this._handleFlipX(ctx, x, y, flipX);
        this._renderSpriteFrame(ctx, x, y);
        this._renderDebugBorder(ctx, x, y);
    }

    /**
     * Handles horizontal flipping if needed
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {boolean} flipX - Flip flag
     * @private
     */
    _handleFlipX(ctx, x, y, flipX) {
        if (flipX) {
            ctx.save();
            ctx.translate(x + this.frameSize.x, y);
            ctx.scale(-1, 1);
            ctx.restore();
        }
    }

    /**
     * Renders the current sprite frame
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _renderSpriteFrame(ctx, x, y) {
        const { frameCoordX, frameCoordY } = this._getFrameCoordinates();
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
    }

    /**
     * Gets frame coordinates from frame map
     * @returns {Object} Frame coordinates {frameCoordX, frameCoordY}
     * @private
     */
    _getFrameCoordinates() {
        let frameCoordX = 0;
        let frameCoordY = 0;

        const frame = this.frameMap.get(this.frame);
        if (frame) {
            frameCoordX = frame.x;
            frameCoordY = frame.y;
        }

        return { frameCoordX, frameCoordY };
    }

    /**
     * Renders debug border if debug mode is enabled
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     * @param {number} x - X position
     * @param {number} y - Y position
     * @private
     */
    _renderDebugBorder(ctx, x, y) {
        if (this.debug) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'red';
            ctx.strokeRect(x, y, this.frameSize.x * this.scale, this.frameSize.y * this.scale);
        }
    }
}
