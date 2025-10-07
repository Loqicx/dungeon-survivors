export class FrameIndexAnimationPattern {
    constructor(animConfiguration) {
        this.currentTime = 0;
        this.animConfiguration = animConfiguration;
        this.duration = animConfiguration.duration ?? 400;
    }

    get frame() {
        const { frames } = this.animConfiguration;
        for (let i = frames.length - 1; i >= 0; i--) {
            if (this.currentTime >= frames[i].time) return frames[i].frame;
        }
        console.warn('Time is before the first keyframe');
    }

    step(deltaTime) {
        this.currentTime += deltaTime;
        if (this.currentTime >= this.duration) this.currentTime = 0;
    }
}
