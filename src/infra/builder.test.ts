import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Builder } from './builder';

interface User {
  name: string;
  age: number;
  email: string;
}

interface Config {
  host: string;
  port: number;
  timeout: number;
  retries: number;
}

describe('Builder', () => {
  it('should build object with set values', () => {
    const user = new Builder<User>()
      .set('name', 'Alice')
      .set('age', 30)
      .set('email', 'alice@example.com')
      .build();

    assert.strictEqual(user.name, 'Alice');
    assert.strictEqual(user.age, 30);
    assert.strictEqual(user.email, 'alice@example.com');
  });

  it('should support initial values', () => {
    const user = new Builder<User>({ name: 'Bob', age: 25 })
      .set('email', 'bob@example.com')
      .build();

    assert.strictEqual(user.name, 'Bob');
    assert.strictEqual(user.age, 25);
    assert.strictEqual(user.email, 'bob@example.com');
  });

  it('should allow overwriting values', () => {
    const user = new Builder<User>()
      .set('name', 'Charlie')
      .set('name', 'David')
      .set('age', 35)
      .set('email', 'david@example.com')
      .build();

    assert.strictEqual(user.name, 'David');
  });

  it('should support method chaining', () => {
    const config = new Builder<Config>()
      .set('host', 'localhost')
      .set('port', 8080)
      .set('timeout', 5000)
      .set('retries', 3)
      .build();

    assert.strictEqual(config.host, 'localhost');
    assert.strictEqual(config.port, 8080);
    assert.strictEqual(config.timeout, 5000);
    assert.strictEqual(config.retries, 3);
  });

  it('should handle partial builds', () => {
    const partial = new Builder<User>()
      .set('name', 'Eve')
      .build();

    assert.strictEqual(partial.name, 'Eve');
    assert.strictEqual(partial.age, undefined);
    assert.strictEqual(partial.email, undefined);
  });

  it('should create independent instances', () => {
    const builder1 = new Builder<User>().set('name', 'Frank');
    const builder2 = new Builder<User>().set('name', 'Grace');

    const user1 = builder1.build();
    const user2 = builder2.build();

    assert.strictEqual(user1.name, 'Frank');
    assert.strictEqual(user2.name, 'Grace');
  });
});
