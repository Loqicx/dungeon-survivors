/**
 * Event system for decoupled communication between game components
 */
class Events {
    /**
     * Creates an event system instance
     */
    constructor() {
        this.callbacks = [];
        this.nextId = 0;
    }

    /**
     * Emits an event to all registered listeners
     * @param {string} eventName - Name of the event to emit
     * @param {*} value - Data to pass to event listeners
     */
    emit(eventName, value) {
        this._notifyListeners(eventName, value);
    }

    /**
     * Notifies all listeners of a specific event
     * @param {string} eventName - Event name to match
     * @param {*} value - Data to pass to listeners
     * @private
     */
    _notifyListeners(eventName, value) {
        this.callbacks.forEach((cb) => {
            if (cb.eventName === eventName) {
                cb.callback(value);
            }
        });
    }

    /**
     * Subscribes to an event
     * @param {string} eventName - Name of event to listen for
     * @param {Object} caller - Object that owns this subscription
     * @param {Function} callback - Function to call when event fires
     * @returns {number} Subscription ID for later removal
     */
    on(eventName, caller, callback) {
        const subscriptionId = this._generateSubscriptionId();
        this._addCallback(subscriptionId, eventName, caller, callback);
        return subscriptionId;
    }

    /**
     * Generates unique subscription ID
     * @returns {number} Unique ID
     * @private
     */
    _generateSubscriptionId() {
        this.nextId += 1;
        return this.nextId;
    }

    /**
     * Adds callback to the callbacks array
     * @param {number} id - Subscription ID
     * @param {string} eventName - Event name
     * @param {Object} caller - Calling object
     * @param {Function} callback - Callback function
     * @private
     */
    _addCallback(id, eventName, caller, callback) {
        this.callbacks.push({
            id,
            eventName,
            caller,
            callback,
        });
    }

    /**
     * Removes subscription by ID
     * @param {number} id - Subscription ID to remove
     */
    off(id) {
        this.callbacks = this.callbacks.filter((cb) => cb.id !== id);
    }

    /**
     * Removes all subscriptions for a specific caller
     * @param {Object} caller - Object to unsubscribe
     */
    unsubscribe(caller) {
        this.callbacks = this.callbacks.filter((cb) => cb.caller !== caller);
    }
}

export const events = new Events();
