type Task<T, R> = (data: T) => R | Promise<R>;

interface WorkerTask<T, R> {
  task: Task<T, R>;
  data: T;
  resolve: (value: R) => void;
  reject: (error: Error) => void;
}

export class WorkerPool<T, R> {
  private workers: Set<Promise<void>> = new Set();
  private queue: WorkerTask<T, R>[] = [];
  private maxWorkers: number;

  constructor(maxWorkers: number = 4) {
    this.maxWorkers = maxWorkers;
  }

  async execute(task: Task<T, R>, data: T): Promise<R> {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, data, resolve, reject });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.workers.size >= this.maxWorkers || this.queue.length === 0) {
      return;
    }

    const item = this.queue.shift();
    if (!item) return;

    const worker = this.runTask(item);
    this.workers.add(worker);

    worker.finally(() => {
      this.workers.delete(worker);
      this.processQueue();
    });
  }

  private async runTask(item: WorkerTask<T, R>): Promise<void> {
    try {
      const result = await item.task(item.data);
      item.resolve(result);
    } catch (error) {
      item.reject(error as Error);
    }
  }

  terminate(): void {
    this.queue = [];
    this.workers.clear();
  }

  size(): number {
    return this.workers.size;
  }
}
