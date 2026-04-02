import { describe, it, expect } from 'vitest';
import { Serializer } from './serializer';

describe('Serializer', () => {
  it('should serialize object to JSON', () => {
    const obj = { name: 'John', age: 30 };
    const result = Serializer.toJSON(obj);
    expect(result).toBe('{"name":"John","age":30}');
  });

  it('should deserialize JSON to object', () => {
    const json = '{"name":"John","age":30}';
    const result = Serializer.fromJSON(json);
    expect(result).toEqual({ name: 'John', age: 30 });
  });

  it('should serialize to query string', () => {
    const obj = { name: 'John', age: '30' };
    const result = Serializer.toQueryString(obj);
    expect(result).toBe('name=John&age=30');
  });

  it('should deserialize query string', () => {
    const query = 'name=John&age=30';
    const result = Serializer.fromQueryString(query);
    expect(result).toEqual({ name: 'John', age: '30' });
  });

  it('should serialize to form data', () => {
    const obj = { name: 'John', age: '30' };
    const result = Serializer.toFormData(obj);
    expect(result.get('name')).toBe('John');
  });

  it('should serialize to CSV', () => {
    const data = [{ name: 'John', age: 30 }, { name: 'Jane', age: 25 }];
    const result = Serializer.toCSV(data);
    expect(result).toContain('name,age');
    expect(result).toContain('John,30');
  });
});
