/**
 * Resource management system for loading and storing game assets
 */
class Resources {
    /**
     * Creates a resource manager instance
     */
    constructor() {
        this._initializeResourcePaths();
        this._initializeStorage();
        this._loadAllResources();
    }

    /**
     * Initializes resource file paths
     * @private
     */
    _initializeResourcePaths() {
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
    }

    /**
     * Initializes image storage
     * @private
     */
    _initializeStorage() {
        this.images = {};
    }

    /**
     * Loads all resources defined in toLoad
     * @private
     */
    _loadAllResources() {
        Object.keys(this.toLoad).forEach((key) => {
            this._loadSingleResource(key);
        });
    }

    /**
     * Loads a single resource by key
     * @param {string} key - Resource identifier
     * @private
     */
    _loadSingleResource(key) {
        const img = new Image();
        img.src = this.toLoad[key];

        this._createResourceEntry(key, img);
        this._setupLoadHandler(key, img);
    }

    /**
     * Creates resource entry in storage
     * @param {string} key - Resource identifier
     * @param {HTMLImageElement} img - Image element
     * @private
     */
    _createResourceEntry(key, img) {
        this.images[key] = {
            image: img,
            isLoaded: false,
        };
    }

    /**
     * Sets up load event handler for image
     * @param {string} key - Resource identifier
     * @param {HTMLImageElement} img - Image element
     * @private
     */
    _setupLoadHandler(key, img) {
        img.onload = () => {
            this.images[key].isLoaded = true;
        };
    }
}

export const resources = new Resources();
