/**
 * Frame-based animation pattern for sprite animations
 */
export class FrameIndexAnimationPattern {
    /**
     * Creates a frame index animation pattern
     * @param {Object} animConfiguration - Animation configuration
     * @param {Array} animConfiguration.frames - Array of frame data
     * @param {number} [animConfiguration.duration] - Animation duration
     */
    constructor(animConfiguration) {
        this._initializeAnimation(animConfiguration);
    }

    /**
     * Initializes animation properties
     * @param {Object} animConfiguration - Animation configuration
     * @private
     */
    _initializeAnimation(animConfiguration) {
        this.currentTime = 0;
        this.animConfiguration = animConfiguration;
        this.duration = animConfiguration.duration ?? 400;
    }

    /**
     * Gets current animation frame based on time
     * @returns {number} Current frame index
     */
    get frame() {
        const currentFrame = this._findCurrentFrame();
        if (currentFrame === null) {
            console.warn('Time is before the first keyframe');
            return 0;
        }
        return currentFrame;
    }

    /**
     * Finds the current frame based on animation time
     * @returns {number|null} Frame index or null if not found
     * @private
     */
    _findCurrentFrame() {
        const { frames } = this.animConfiguration;

        for (let i = frames.length - 1; i >= 0; i--) {
            if (this.currentTime >= frames[i].time) {
                return frames[i].frame;
            }
        }

        return null;
    }

    /**
     * Updates animation time and handles looping
     * @param {number} deltaTime - Time elapsed since last update
     */
    step(deltaTime) {
        this._updateTime(deltaTime);
        this._handleLooping();
    }

    /**
     * Updates current animation time
     * @param {number} deltaTime - Time delta
     * @private
     */
    _updateTime(deltaTime) {
        this.currentTime += deltaTime;
    }

    /**
     * Handles animation looping when duration is exceeded
     * @private
     */
    _handleLooping() {
        if (this.currentTime >= this.duration) {
            this.currentTime = 0;
        }
    }
}
