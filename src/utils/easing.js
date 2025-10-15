/**
 * Easing functions for smooth animations
 */

/**
 * Ease-in-out function using cosine interpolation
 * Provides smooth acceleration and deceleration
 * @param {number} t - Time parameter (0-1)
 * @returns {number} Eased value (0-1)
 */
export function easeInOut(t) {
    return 0.5 * (1 - Math.cos(Math.PI * t));
}
