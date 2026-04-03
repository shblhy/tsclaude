type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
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

class Logger {
  private level: LogLevel = 'DEBUG';
  private output: (message: string) => void = console.log;
  private prefix = '';

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  setOutput(fn: (message: string) => void): void {
    this.output = fn;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  private format(level: LogLevel, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    const prefix = this.prefix ? `[${this.prefix}] ` : '';
    const message = args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : arg)).join(' ');
    return `${timestamp} ${level} ${prefix}${message}`;
  }

  debug(...args: any[]): void {
    if (this.shouldLog('DEBUG')) this.output(this.format('DEBUG', ...args));
  }

  info(...args: any[]): void {
    if (this.shouldLog('INFO')) this.output(this.format('INFO', ...args));
  }

  warn(...args: any[]): void {
    if (this.shouldLog('WARN')) this.output(this.format('WARN', ...args));
  }

  error(...args: any[]): void {
    if (this.shouldLog('ERROR')) this.output(this.format('ERROR', ...args));
  }

  child(prefix: string): Logger {
    const child = new Logger();
    child.level = this.level;
    child.output = this.output;
    child.prefix = prefix;
    return child;
  }
}

async function runTests() {
  await test('should log at different levels', () => {
    const logs: string[] = [];
    const logger = new Logger();
    logger.setOutput((msg) => logs.push(msg));

    logger.debug('debug message');
    logger.info('info message');
    logger.warn('warn message');
    logger.error('error message');

    assert(logs.length === 4, 'Expected 4 logs');
    assert(logs[0].includes('DEBUG'), 'Expected DEBUG log');
    assert(logs[1].includes('INFO'), 'Expected INFO log');
    assert(logs[2].includes('WARN'), 'Expected WARN log');
    assert(logs[3].includes('ERROR'), 'Expected ERROR log');
  });

  await test('should respect log level', () => {
    const logs: string[] = [];
    const logger = new Logger();
    logger.setOutput((msg) => logs.push(msg));
    logger.setLevel('WARN');

    logger.debug('debug');
    logger.info('info');
    logger.warn('warn');
    logger.error('error');

    assert(logs.length === 2, 'Expected only WARN and ERROR');
    assert(logs[0].includes('WARN'), 'Expected WARN');
    assert(logs[1].includes('ERROR'), 'Expected ERROR');
  });

  await test('should create child logger with prefix', () => {
    const logs: string[] = [];
    const logger = new Logger();
    logger.setOutput((msg) => logs.push(msg));

    const child = logger.child('MODULE');
    child.info('test');

    assert(logs.length === 1, 'Expected 1 log');
    assert(logs[0].includes('[MODULE]'), 'Expected prefix');
  });

  await test('should format objects as JSON', () => {
    const logs: string[] = [];
    const logger = new Logger();
    logger.setOutput((msg) => logs.push(msg));

    logger.info('data:', { key: 'value' });

    assert(logs[0].includes('{"key":"value"}'), 'Expected JSON object');
  });

  console.log('所有测试通过！');
}

runTests();
