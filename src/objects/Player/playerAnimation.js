import { makeAnimationFrames } from '../../utils/makeAnimationFrames.js';

export const WALK_MONODIRECTIONAL = makeAnimationFrames(0, 4);
export const WALK_OMNIDIRECTIONAL = makeAnimationFrames(8, 4);
export const STAND = {
    duration: 5000,
    frames: [
        {
            time: 0,
            frame: 13,
        },
        {
            time: 400,
            frame: 1,
        },
        {
            time: 500,
            frame: 2,
        },
        {
            time: 600,
            frame: 7,
        },
        {
            time: 700,
            frame: 10,
        },
        {
            time: 800,
            frame: 1,
        },
        {
            time: 900,
            frame: 2,
        },
        {
            time: 1000,
            frame: 13,
        },
        {
            time: 2300,
            frame: 13,
        },
    ],
};
