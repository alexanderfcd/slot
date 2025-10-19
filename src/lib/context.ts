import { GameState } from "../types";

export type eventHandlers = Array<Function>;

export class CreateContext {
  constructor(initialState?: GameState) {
    if (initialState !== undefined) {
      this.setState(initialState);
    }
  }

  #eventHandlers: eventHandlers = [];

  private state!: GameState;

  subscribe(handler: Function): void {
    this.#eventHandlers.push(handler);
  }

  unsubscribe(handler: Function): void {
    const index = this.#eventHandlers.indexOf(handler);
    if (index !== -1) {
      this.#eventHandlers.splice(index, 1);
    }
  }

  commit(state: GameState): void {
    this.setState(state);
    this.#eventHandlers.forEach((callback) => callback.call(undefined, state));
  }

  add(key: string | Object, value?: string | number | boolean) {
    if (typeof key === "object") {
      this.commit({
        ...this.getState(),
        ...key,
      });
    } else {
      this.commit({
        ...this.getState(),
        [key]: value,
      });
    }
  }

  setState(state: GameState): void {
    this.state = state;
  }

  getState(): GameState {
    return this.state;
  }
}
