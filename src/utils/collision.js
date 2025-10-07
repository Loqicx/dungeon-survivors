import { collisionMap } from '../data/collisionMap.js';
import { TILE_SIZE } from './constants.js';

const tilesPerRow = 60;

export function getTileIndex(x, y) {
    const tileX = Math.floor(x / TILE_SIZE);
    const tileY = Math.floor(y / TILE_SIZE);

    return tileY * tilesPerRow + tileX;
}

export function isWalkable(x, y) {
    const index = getTileIndex(x, y);
    return collisionMap[index] === 0;
}
