import { AggregateRoot, DomainEvent } from './aggregate_root';

async function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

class UserCreatedEvent implements DomainEvent {
  occurredAt = new Date();
  eventType = 'UserCreated';
  constructor(public userId: string) {}
}

class User extends AggregateRoot<string> {
  constructor(private id: string, private name: string) {
    super();
  }

  getId(): string {
    return this.id;
  }

  changeName(newName: string): void {
    this.name = newName;
    this.addDomainEvent({
      occurredAt: new Date(),
      eventType: 'UserNameChanged',
    });
  }

  static create(id: string, name: string): User {
    const user = new User(id, name);
    user.addDomainEvent(new UserCreatedEvent(id));
    return user;
  }
}

function main() {
  test('should create aggregate with domain event', () => {
    const user = User.create('1', 'Alice');
    const events = user.getDomainEvents();
    assert(events.length === 1, 'Should have one event');
    assert(events[0].eventType === 'UserCreated', 'Wrong event type');
  });

  test('should add multiple domain events', () => {
    const user = User.create('1', 'Alice');
    user.changeName('Bob');
    const events = user.getDomainEvents();
    assert(events.length === 2, 'Should have two events');
    assert(events[0].eventType === 'UserCreated', 'Wrong first event');
    assert(events[1].eventType === 'UserNameChanged', 'Wrong second event');
  });

  test('should clear domain events', () => {
    const user = User.create('1', 'Alice');
    user.clearDomainEvents();
    const events = user.getDomainEvents();
    assert(events.length === 0, 'Should have no events');
  });

  test('should return copy of events', () => {
    const user = User.create('1', 'Alice');
    const events1 = user.getDomainEvents();
    const events2 = user.getDomainEvents();
    assert(events1 !== events2, 'Should return different arrays');
    assert(events1.length === events2.length, 'Should have same length');
  });

  test('should get aggregate id', () => {
    const user = User.create('123', 'Alice');
    assert(user.getId() === '123', 'Wrong id');
  });

  console.log('✅ All tests passed');
}

main();
