/**
 * Game constants and configuration values
 */

/** @type {number} Size of a single tile in pixels */
export const TILE_SIZE = 32;

/**
 * Playfield boundaries configuration
 * Defines the valid game area in both tile and pixel coordinates
 */
export const PLAYFIELD = {
    /** @type {number} Minimum tile X coordinate */
    minTileX: 7,
    /** @type {number} Maximum tile X coordinate */
    maxTileX: 53,
    /** @type {number} Minimum tile Y coordinate */
    minTileY: 6,
    /** @type {number} Maximum tile Y coordinate */
    maxTileY: 33,

    /**
     * Gets minimum X coordinate in pixels with center offset
     * @returns {number} Minimum X in pixels
     */
    get minX() {
        return this.minTileX * TILE_SIZE + TILE_SIZE / 2;
    },

    /**
     * Gets maximum X coordinate in pixels with center offset
     * @returns {number} Maximum X in pixels
     */
    get maxX() {
        return this.maxTileX * TILE_SIZE + TILE_SIZE / 2;
    },

    /**
     * Gets minimum Y coordinate in pixels with center offset
     * @returns {number} Minimum Y in pixels
     */
    get minY() {
        return this.minTileY * TILE_SIZE + TILE_SIZE / 2;
    },

    /**
     * Gets maximum Y coordinate in pixels with center offset
     * @returns {number} Maximum Y in pixels
     */
    get maxY() {
        return this.maxTileY * TILE_SIZE + TILE_SIZE / 2;
    },
};

/**
 * Debug configuration flags
 */
export const DEBUG = {
    /** @type {boolean} Enable debug mode */
    enabled: false,
    /** @type {boolean} Draw collision areas */
    drawCollision: false,
    /** @type {boolean} Draw tile coordinates */
    drawTileCoordinate: false,
    /** @type {boolean} Draw debug grid */
    drawGrid: false,
};
