export const TILE_SIZE = 32;

// Playfield boundaries (tile coordinates)
export const PLAYFIELD = {
    minTileX: 7,
    maxTileX: 53,
    minTileY: 6,
    maxTileY: 33,
    // Pixel-Koordinaten (mit Center-Offset)
    get minX() {
        return this.minTileX * TILE_SIZE + TILE_SIZE / 2;
    },
    get maxX() {
        return this.maxTileX * TILE_SIZE + TILE_SIZE / 2;
    },
    get minY() {
        return this.minTileY * TILE_SIZE + TILE_SIZE / 2;
    },
    get maxY() {
        return this.maxTileY * TILE_SIZE + TILE_SIZE / 2;
    },
};

export const DEBUG = {
    enabled: false,
    drawCollision: false,
    drawTileCoordinate: false,
    drawGrid: false,
};
