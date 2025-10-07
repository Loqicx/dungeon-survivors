export class Animations {
    constructor(patterns) {
        this.patterns = patterns;
        this.activePatternKey = Object.keys(this.patterns)[0];
    }

    get frame() {
        return this.patterns[this.activePatternKey].frame;
    }

    play(key, startAtTime = 0) {
        if (this.activePatternKey === key) return;

        this.activePatternKey = key;
        this.patterns[this.activePatternKey].currentTime = startAtTime;
    }

    step(deltaTime) {
        this.patterns[this.activePatternKey].step(deltaTime);
    }
}
