import { events } from './Events.class.js';
import { Vector2 } from './Vector2.class.js';

/**
 * Base class for all game objects providing hierarchy, lifecycle, and rendering
 */
export class GameObject {
    /**
     * Creates a new GameObject instance
     * @param {Object} config - Configuration object
     * @param {Vector2} config.position - Initial position (defaults to origin)
     */
    constructor({ position }) {
        this._initializeTransform(position);
        this._initializeHierarchy();
        this._initializeMetadata();
    }

    /**
     * Initializes transform properties
     * @param {Vector2} position - Initial position
     * @private
     */
    _initializeTransform(position) {
        this.position = position ?? new Vector2(0, 0);
    }

    /**
     * Initializes hierarchy properties
     * @private
     */
    _initializeHierarchy() {
        this.children = [];
        this.parent = null;
    }

    /**
     * Initializes metadata properties
     * @private
     */
    _initializeMetadata() {
        this.name = this.constructor.name;
    }

    /**
     * Entry point for step updates, processes children then self
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     */
    stepEntry(deltaTime, root) {
        this._updateChildren(deltaTime, root);
        this.step(deltaTime, root);
    }

    /**
     * Updates all child objects
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     * @private
     */
    _updateChildren(deltaTime, root) {
        this.children.forEach((child) => child.stepEntry(deltaTime, root));
    }

    /**
     * Override in subclasses for custom update logic
     * @param {number} deltaTime - Time elapsed since last frame
     * @param {GameObject} root - Root game object
     */
    step(deltaTime, root) {
        // Override in subclasses
    }

    /**
     * Renders the game object and all its children
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} x - X offset for rendering
     * @param {number} y - Y offset for rendering
     */
    draw(ctx, x, y) {
        const renderPosition = this._calculateRenderPosition(x, y);
        this._renderSelf(ctx, renderPosition);
        this._renderChildren(ctx, renderPosition);
    }

    /**
     * Calculates the render position for this object
     * @param {number} x - Parent X offset
     * @param {number} y - Parent Y offset
     * @returns {Object} Render position {posX, posY}
     * @private
     */
    _calculateRenderPosition(x, y) {
        return {
            posX: x + this.position.x,
            posY: y + this.position.y,
        };
    }

    /**
     * Renders this object's visual representation
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {Object} renderPosition - Position to render at
     * @private
     */
    _renderSelf(ctx, { posX, posY }) {
        this.drawImage(ctx, posX, posY);
    }

    /**
     * Renders all child objects
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {Object} renderPosition - Position to render at
     * @private
     */
    _renderChildren(ctx, { posX, posY }) {
        this.children.forEach((child) => child.draw(ctx, posX, posY));
    }

    /**
     * Override in subclasses for custom image rendering
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
     * @param {number} posX - X position to render at
     * @param {number} posY - Y position to render at
     */
    drawImage(ctx, posX, posY) {}

    /**
     * Destroys this object and all its children, removes from parent
     */
    destroy() {
        this._destroyChildren();
        this._removeFromParent();
    }

    /**
     * Destroys all child objects
     * @private
     */
    _destroyChildren() {
        this.children.forEach((child) => child.destroy());
    }

    /**
     * Removes this object from its parent
     * @private
     */
    _removeFromParent() {
        if (this.parent) {
            this.parent.removeChild(this);
        }
    }

    /**
     * Adds a child object to this game object
     * @param {GameObject} gameObject - Child object to add
     */
    addChild(gameObject) {
        gameObject.parent = this;
        this.children.push(gameObject);
    }

    /**
     * Removes a child object from this game object
     * @param {GameObject} gameObject - Child object to remove
     */
    removeChild(gameObject) {
        events.unsubscribe(gameObject);
        this.children = this.children.filter((child) => child !== gameObject);
    }
}
