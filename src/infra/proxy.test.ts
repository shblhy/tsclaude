import { describe, it, expect } from 'vitest';
import { Proxy } from './proxy';

describe('Proxy', () => {
  it('should access property', () => {
    const target = { name: 'Alice', age: 30 };
    const proxy = new Proxy(target);
    const obj = proxy.get();
    expect(obj.name).toBe('Alice');
    expect(obj.age).toBe(30);
  });

  it('should intercept get', () => {
    const target = { value: 10 };
    const proxy = new Proxy(target);
    let accessed = '';
    proxy.onGet((prop) => { accessed = prop; });
    const obj = proxy.get();
    obj.value;
    expect(accessed).toBe('value');
  });

  it('should intercept set', () => {
    const target = { value: 10 };
    const proxy = new Proxy(target);
    let setData = '';
    proxy.onSet((prop, value) => { setData = `${prop}=${value}`; });
    const obj = proxy.get();
    obj.value = 20;
    expect(setData).toBe('value=20');
    expect(target.value).toBe(20);
  });

  it('should access all properties', () => {
    const target = { a: 1, b: 2, c: 3 };
    const proxy = new Proxy(target);
    const obj = proxy.get();
    expect(obj.a).toBe(1);
    expect(obj.b).toBe(2);
    expect(obj.c).toBe(3);
  });

  it('should access nested properties', () => {
    const target = { user: { name: 'Bob' } };
    const proxy = new Proxy(target);
    const obj = proxy.get();
    expect(obj.user.name).toBe('Bob');
  });
});
