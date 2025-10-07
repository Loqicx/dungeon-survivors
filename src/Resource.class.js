class Resources {
    constructor() {
        // Put in everything that needs to be loaded.
        // Use relative paths that work in both dev and production
        this.toLoad = {
            ground: './sprites/ground.png',
            playerSpriteSheet: './sprites/character-sheet.png',
            shadow: './sprites/shadow.png',
            heart: './sprites/heart.png',
            // Enemy Type 1 (Normal)
            enemyWalkFront: './sprites/Enemy/1/RunSD.png',
            enemyWalkBack: './sprites/Enemy/1/RunSU.png',
            dieFront: './sprites/Enemy/1/DeathSD.png',
            dieBack: './sprites/Enemy/1/DeathSU.png',
            // Enemy Type 2 (Exploder)
            enemy2WalkFront: './sprites/Enemy/2/RunSD.png',
            enemy2WalkBack: './sprites/Enemy/2/RunSU.png',
            die2Front: './sprites/Enemy/2/DeathSD.png',
            die2Back: './sprites/Enemy/2/DeathSU.png',
            // Enemy Type 3 (Shooter)
            enemy3WalkFront: './sprites/Enemy/3/RunSD.png',
            enemy3WalkBack: './sprites/Enemy/3/RunSU.png',
            die3Front: './sprites/Enemy/3/DeathSD.png',
            die3Back: './sprites/Enemy/3/DeathSU.png',
        };

        // Keep all the images.
        this.images = {};

        // Load all the images.
        Object.keys(this.toLoad).forEach((key) => {
            const img = new Image();
            img.src = this.toLoad[key];
            this.images[key] = {
                image: img,
                isLoaded: false,
            };
            img.onload = () => {
                this.images[key].isLoaded = true;
            };
        });
    }
}

export const resources = new Resources();
