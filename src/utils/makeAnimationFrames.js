export const makeAnimationFrames = (sheetRoot = 0, frames, startingFrame = 0) => {
    let animationDuration = frames * 100;
    let animationFrames = [];
    if (frames > 1) {
        for (let i = 0; i <= frames; i++) {
            animationFrames.push({ time: i * 100, frame: sheetRoot + i });
        }
    } else {
        animationFrames.push({ time: 0, frame: sheetRoot + startingFrame });
    }

    return {
        duration: animationDuration,
        frames: [...animationFrames],
    };
};
