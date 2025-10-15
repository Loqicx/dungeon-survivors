/**
 * Animation controller for managing multiple animation patterns
 */
export class Animations {
    /**
     * Creates an animation controller
     * @param {Object} patterns - Animation patterns keyed by name
     */
    constructor(patterns) {
        this.patterns = patterns;
        this.activePatternKey = this._getFirstPatternKey();
    }

    /**
     * Gets the first available pattern key
     * @returns {string} First pattern key
     * @private
     */
    _getFirstPatternKey() {
        return Object.keys(this.patterns)[0];
    }

    /**
     * Gets current frame from active animation pattern
     * @returns {number} Current animation frame
     */
    get frame() {
        return this.patterns[this.activePatternKey].frame;
    }

    /**
     * Plays a specific animation pattern
     * @param {string} key - Animation pattern key
     * @param {number} [startAtTime=0] - Starting time for animation
     */
    play(key, startAtTime = 0) {
        if (this._isPatternAlreadyActive(key)) return;

        this._activatePattern(key, startAtTime);
    }

    /**
     * Checks if pattern is already active
     * @param {string} key - Pattern key to check
     * @returns {boolean} True if pattern is already active
     * @private
     */
    _isPatternAlreadyActive(key) {
        return this.activePatternKey === key;
    }

    /**
     * Activates a new animation pattern
     * @param {string} key - Pattern key to activate
     * @param {number} startAtTime - Starting time
     * @private
     */
    _activatePattern(key, startAtTime) {
        this.activePatternKey = key;
        this.patterns[this.activePatternKey].currentTime = startAtTime;
    }

    /**
     * Updates active animation pattern
     * @param {number} deltaTime - Time elapsed since last update
     */
    step(deltaTime) {
        this.patterns[this.activePatternKey].step(deltaTime);
    }
}
