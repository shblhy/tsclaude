/**
 * Observer - Observer pattern implementation
 */

export class Observer<T> {
  private subscribers: Array<(data: T) => void> = [];

  subscribe(callback: (data: T) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  notify(data: T): void {
    for (const callback of this.subscribers) {
      callback(data);
    }
  }
}
