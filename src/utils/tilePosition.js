import { TILE_SIZE } from './constants.js';

export const tilePosition = (tile) => {
    return tile * TILE_SIZE + TILE_SIZE / 2;
};
