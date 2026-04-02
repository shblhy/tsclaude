import { describe, it, expect } from 'vitest';
import { Adapter } from './adapter';

describe('Adapter', () => {
  it('should adapt interface', () => {
    interface OldInterface { oldMethod(): string; }
    interface NewInterface { newMethod(): string; }

    const oldObj: OldInterface = { oldMethod: () => 'old result' };
    const adapter = new Adapter<OldInterface, NewInterface>(
      oldObj,
      (old) => ({ newMethod: () => old.oldMethod() })
    );

    expect(adapter.adapt().newMethod()).toBe('old result');
  });

  it('should transform data', () => {
    interface Source { firstName: string; lastName: string; }
    interface Target { fullName: string; }

    const source: Source = { firstName: 'John', lastName: 'Doe' };
    const adapter = new Adapter<Source, Target>(
      source,
      (src) => ({ fullName: `${src.firstName} ${src.lastName}` })
    );

    expect(adapter.adapt().fullName).toBe('John Doe');
  });

  it('should map methods', () => {
    interface Legacy { getValue(): number; }
    interface Modern { fetchValue(): number; }

    const legacy: Legacy = { getValue: () => 42 };
    const adapter = new Adapter<Legacy, Modern>(
      legacy,
      (leg) => ({ fetchValue: () => leg.getValue() })
    );

    expect(adapter.adapt().fetchValue()).toBe(42);
  });

  it('should adapt complex structure', () => {
    interface Old { x: number; y: number; }
    interface New { position: { x: number; y: number }; distance(): number; }

    const old: Old = { x: 3, y: 4 };
    const adapter = new Adapter<Old, New>(old, (o) => ({
      position: { x: o.x, y: o.y },
      distance: () => Math.sqrt(o.x * o.x + o.y * o.y)
    }));

    const newObj = adapter.adapt();
    expect(newObj.position.x).toBe(3);
    expect(newObj.distance()).toBe(5);
  });

  it('should adapt consistently', () => {
    const source = { value: 10 };
    const adapter = new Adapter(source, (s) => ({ doubled: s.value * 2 }));
    expect(adapter.adapt().doubled).toBe(20);
    expect(adapter.adapt().doubled).toBe(20);
  });
});
