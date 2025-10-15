import { TILE_SIZE } from './constants.js';

/**
 * Converts tile coordinate to pixel position with center offset
 * @param {number} tile - Tile coordinate
 * @returns {number} Pixel position at tile center
 */
export const tilePosition = (tile) => {
    return tile * TILE_SIZE + TILE_SIZE / 2;
};
