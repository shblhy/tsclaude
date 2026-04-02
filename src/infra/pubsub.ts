export class PubSub {
  private topics: Map<string, Array<(data: any) => void>> = new Map();

  subscribe(topic: string, callback: (data: any) => void): () => void {
    if (!this.topics.has(topic)) {
      this.topics.set(topic, []);
    }
    this.topics.get(topic)!.push(callback);

    return () => {
      const subscribers = this.topics.get(topic);
      if (subscribers) {
        const index = subscribers.indexOf(callback);
        if (index > -1) {
          subscribers.splice(index, 1);
        }
      }
    };
  }

  publish(topic: string, data: any): void {
    const subscribers = this.topics.get(topic);
    if (subscribers) {
      for (const callback of subscribers) {
        callback(data);
      }
    }
  }
}
