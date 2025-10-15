/**
 * 2D Vector class for position and direction calculations
 */
export class Vector2 {
    /**
     * Creates a new Vector2 instance
     * @param {number} x - X coordinate (default: 0)
     * @param {number} y - Y coordinate (default: 0)
     */
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    /**
     * Creates a duplicate copy of this vector
     * @returns {Vector2} New Vector2 instance with same coordinates
     */
    duplicate() {
        return new Vector2(this.x, this.y);
    }

    /**
     * Linear interpolation between two vectors
     * @param {Vector2} a - Start vector
     * @param {Vector2} b - End vector
     * @param {number} t - Interpolation factor (0-1)
     * @returns {Vector2} Interpolated vector
     */
    static lerp(a, b, t) {
        return new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    }

    /**
     * Calculates distance between two vectors using Pythagorean theorem
     * @param {Vector2} a - First vector
     * @param {Vector2} b - Second vector
     * @returns {number} Distance between vectors
     */
    static distance(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return Math.sqrt(dx ** 2 + dy ** 2);
    }

    /**
     * Checks if two vectors are equal
     * @param {Vector2} a - First vector
     * @param {Vector2} b - Second vector
     * @returns {boolean} True if vectors are equal
     */
    static isEqual(a, b) {
        return a.x === b.x && a.y === b.y;
    }
}
