type Callback = (data?: any) => void;

interface events {
  [key: string]: Callback[];
}

export class Base {
  private events: events = {};
  on(event: string, callback: Callback) {
    this.events[event]
      ? this.events[event].push(callback)
      : (this.events[event] = [callback]);
    return this;
  }
  off(event: string, callback: Callback) {
    if (!this.events[event]) {
      return this;
    }
    if (typeof callback === "function") {
      const index = this.events[event].indexOf(callback);
      if (index === -1) {
        return this;
      }
      this.events[event].splice(index, 1);
    } else {
      this.events[event] = [];
    }
    return this;
  }

  dispatch(event: string, data?: any) {
    this.events[event]
      ? this.events[event].forEach(function (c) {
          c.call(undefined, data);
        })
      : "";
    return this;
  }

  emit(event: string, data?: any) {
    return this.dispatch(event, data);
  }
}
