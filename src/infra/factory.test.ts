import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Factory } from './factory';

interface Shape {
  type: string;
  area(): number;
}

class Circle implements Shape {
  type = 'circle';
  constructor(private radius: number) {}
  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle implements Shape {
  type = 'rectangle';
  constructor(private width: number, private height: number) {}
  area(): number {
    return this.width * this.height;
  }
}

describe('Factory', () => {
  it('should create registered types', () => {
    const factory = new Factory<Shape>();
    factory.register('circle', () => new Circle(5));
    factory.register('rectangle', () => new Rectangle(4, 6));

    const circle = factory.create('circle');
    assert.strictEqual(circle.type, 'circle');

    const rectangle = factory.create('rectangle');
    assert.strictEqual(rectangle.type, 'rectangle');
  });

  it('should throw on unknown type', () => {
    const factory = new Factory<Shape>();

    assert.throws(
      () => factory.create('triangle'),
      /Unknown type: triangle/
    );
  });

  it('should check if type exists', () => {
    const factory = new Factory<Shape>();
    factory.register('circle', () => new Circle(5));

    assert.strictEqual(factory.has('circle'), true);
    assert.strictEqual(factory.has('triangle'), false);
  });

  it('should create new instances each time', () => {
    const factory = new Factory<Shape>();
    factory.register('circle', () => new Circle(5));

    const circle1 = factory.create('circle');
    const circle2 = factory.create('circle');

    assert.notStrictEqual(circle1, circle2);
  });

  it('should support overwriting registrations', () => {
    const factory = new Factory<number>();
    factory.register('value', () => 10);
    factory.register('value', () => 20);

    const value = factory.create('value');
    assert.strictEqual(value, 20);
  });

  it('should work with simple types', () => {
    const factory = new Factory<string>();
    factory.register('greeting', () => 'Hello');
    factory.register('farewell', () => 'Goodbye');

    assert.strictEqual(factory.create('greeting'), 'Hello');
    assert.strictEqual(factory.create('farewell'), 'Goodbye');
  });
});
