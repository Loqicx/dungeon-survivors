import { Vector2 } from '../Vector2.class';
import { TILE_SIZE } from './constants';

export function getTile(pos) {
    const tileX = Math.floor(x / TILE_SIZE);
    const tileY = Math.floor(y / TILE_SIZE);

    return new Vector2(tileX, tileY);
}
