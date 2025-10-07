export class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    duplicate() {
        return new Vector2(this.x, this.y);
    }

    static lerp(a, b, t) {
        return new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    }

    static distance(a, b) {
        const dx = b.x - a.x; // Get the difference (delta) between two points.
        const dy = b.y - a.y;

        /* Use pythagorean theorem to calculate the hypothenuse which equals
        the distance between point a and point b. */
        return Math.sqrt(dx ** 2 + dy ** 2);
    }

    static isEqual(a, b) {
        return a.x === b.x && a.y === b.y;
    }
}
