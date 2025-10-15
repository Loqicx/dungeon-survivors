/**
 * Creates animation frame data for sprite animations
 * @param {number} [sheetRoot=0] - Starting frame index in sprite sheet
 * @param {number} frames - Number of animation frames
 * @param {number} [startingFrame=0] - Starting frame offset
 * @returns {Object} Animation configuration with duration and frames
 */
export const makeAnimationFrames = (sheetRoot = 0, frames, startingFrame = 0) => {
    const animationDuration = _calculateAnimationDuration(frames);
    const animationFrames = _generateFrameSequence(sheetRoot, frames, startingFrame);

    return {
        duration: animationDuration,
        frames: [...animationFrames],
    };
};

/**
 * Calculates total animation duration
 * @param {number} frames - Number of frames
 * @returns {number} Total duration in milliseconds
 * @private
 */
function _calculateAnimationDuration(frames) {
    return frames * 100;
}

/**
 * Generates frame sequence for animation
 * @param {number} sheetRoot - Starting frame index
 * @param {number} frames - Number of frames
 * @param {number} startingFrame - Starting frame offset
 * @returns {Array} Array of frame objects
 * @private
 */
function _generateFrameSequence(sheetRoot, frames, startingFrame) {
    if (frames > 1) {
        return _createMultiFrameSequence(sheetRoot, frames);
    } else {
        return _createSingleFrame(sheetRoot, startingFrame);
    }
}

/**
 * Creates multi-frame animation sequence
 * @param {number} sheetRoot - Starting frame index
 * @param {number} frames - Number of frames
 * @returns {Array} Array of frame objects
 * @private
 */
function _createMultiFrameSequence(sheetRoot, frames) {
    const animationFrames = [];
    for (let i = 0; i <= frames; i++) {
        animationFrames.push({
            time: i * 100,
            frame: sheetRoot + i,
        });
    }
    return animationFrames;
}

/**
 * Creates single frame animation
 * @param {number} sheetRoot - Starting frame index
 * @param {number} startingFrame - Frame offset
 * @returns {Array} Single frame array
 * @private
 */
function _createSingleFrame(sheetRoot, startingFrame) {
    return [
        {
            time: 0,
            frame: sheetRoot + startingFrame,
        },
    ];
}
