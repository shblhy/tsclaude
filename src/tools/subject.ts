import { Observable } from './observable.js';

export class Subject<T> extends Observable<T> {
  private value?: T;
  private hasVal = false;

  constructor(initialValue?: T) {
    super();
    if (initialValue !== undefined) {
      this.value = initialValue;
      this.hasVal = true;
    }
  }

  next(value: T): void {
    this.value = value;
    this.hasVal = true;
    super.next(value);
  }

  getValue(): T | undefined {
    return this.value;
  }

  hasValue(): boolean {
    return this.hasVal;
  }

  asObservable(): Observable<T> {
    const obs = new Observable<T>();
    this.subscribe(v => obs.next(v));
    return obs;
  }
}
