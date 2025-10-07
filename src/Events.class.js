class Events {
    callbacks = [];
    nextId = 0;

    // Emit event.
    emit(eventName, value) {
        this.callbacks.forEach((cb) => {
            if (cb.eventName === eventName) {
                cb.callback(value);
            }
        });
    }

    // Subscribe to event.
    on(eventName, caller, callback) {
        this.nextId += 1;
        this.callbacks.push({
            id: this.nextId,
            eventName,
            caller,
            callback,
        });
        return this.nextId;
    }

    // Remove subscription.
    off(id) {
        this.callbacks = this.callbacks.filter((cb) => cb.id !== id);
    }

    unsubscribe(caller) {
        this.callbacks = this.callbacks.filter((cb) => cb.caller !== caller);
    }
}

export const events = new Events();
