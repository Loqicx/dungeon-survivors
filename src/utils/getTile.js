import { Vector2 } from '../Vector2.class.js';
import { TILE_SIZE } from './constants.js';

/**
 * Converts world position to tile coordinates
 * @param {Vector2|Object} pos - Position object with x and y properties
 * @returns {Vector2} Tile coordinates
 */
export function getTile(pos) {
    const tileCoordinates = _calculateTileCoordinates(pos);
    return new Vector2(tileCoordinates.x, tileCoordinates.y);
}

/**
 * Calculates tile coordinates from world position
 * @param {Vector2|Object} pos - World position
 * @returns {Object} Tile coordinates
 * @private
 */
function _calculateTileCoordinates(pos) {
    const tileX = Math.floor(pos.x / TILE_SIZE);
    const tileY = Math.floor(pos.y / TILE_SIZE);

    return { x: tileX, y: tileY };
}
