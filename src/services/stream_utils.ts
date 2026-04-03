import { Readable, Writable, Transform } from 'stream';

export class StreamUtils {
  static fromArray<T>(data: T[]): Readable {
    let index = 0;
    return new Readable({
      objectMode: true,
      read() {
        if (index < data.length) {
          this.push(data[index++]);
        } else {
          this.push(null);
        }
      }
    });
  }

  static async toArray<T>(stream: Readable): Promise<T[]> {
    const result: T[] = [];
    for await (const chunk of stream) {
      result.push(chunk);
    }
    return result;
  }

  static createWritable<T>(onData: (chunk: T) => void): Writable {
    return new Writable({
      objectMode: true,
      write(chunk, _, callback) {
        onData(chunk);
        callback();
      }
    });
  }

  static async pipe(source: Readable, dest: Writable): Promise<void> {
    return new Promise((resolve, reject) => {
      source.pipe(dest);
      dest.on('finish', resolve);
      dest.on('error', reject);
    });
  }

  static transform<T, U>(stream: Readable, fn: (chunk: T) => U): Readable {
    return stream.pipe(new Transform({
      objectMode: true,
      transform(chunk, _, callback) {
        callback(null, fn(chunk));
      }
    }));
  }

  static filter<T>(stream: Readable, predicate: (chunk: T) => boolean): Readable {
    return stream.pipe(new Transform({
      objectMode: true,
      transform(chunk, _, callback) {
        if (predicate(chunk)) {
          callback(null, chunk);
        } else {
          callback();
        }
      }
    }));
  }
}
