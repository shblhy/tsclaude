import { Validator } from './validator.js';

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

async function runTests() {
  await test('should validate email addresses', () => {
    assert(Validator.isEmail('test@example.com') === true, 'Valid email');
    assert(Validator.isEmail('user.name+tag@example.co.uk') === true, 'Valid email with dots and plus');
    assert(Validator.isEmail('invalid') === false, 'Invalid email');
    assert(Validator.isEmail('invalid@') === false, 'Invalid email missing domain');
    assert(Validator.isEmail('@example.com') === false, 'Invalid email missing local');
  });

  await test('should validate URLs', () => {
    assert(Validator.isURL('https://example.com') === true, 'Valid HTTPS URL');
    assert(Validator.isURL('http://example.com') === true, 'Valid HTTP URL');
    assert(Validator.isURL('https://sub.example.com/path') === true, 'Valid URL with path');
    assert(Validator.isURL('invalid') === false, 'Invalid URL');
    assert(Validator.isURL('ftp://example.com') === false, 'Invalid protocol');
  });

  await test('should validate phone numbers', () => {
    assert(Validator.isPhone('1234567890') === true, 'Valid 10-digit phone');
    assert(Validator.isPhone('(123) 456-7890') === true, 'Valid formatted phone');
    assert(Validator.isPhone('123-456-7890') === true, 'Valid dashed phone');
    assert(Validator.isPhone('123') === false, 'Too short');
    assert(Validator.isPhone('abc') === false, 'Invalid characters');
  });

  await test('should validate credit cards using Luhn algorithm', () => {
    assert(Validator.isCreditCard('4532015112830366') === true, 'Valid Visa');
    assert(Validator.isCreditCard('6011514433546201') === true, 'Valid Discover');
    assert(Validator.isCreditCard('1234567890123456') === false, 'Invalid checksum');
    assert(Validator.isCreditCard('123') === false, 'Too short');
  });

  await test('should validate IPv4 addresses', () => {
    assert(Validator.isIPv4('192.168.1.1') === true, 'Valid IP');
    assert(Validator.isIPv4('0.0.0.0') === true, 'Valid IP zeros');
    assert(Validator.isIPv4('255.255.255.255') === true, 'Valid IP max');
    assert(Validator.isIPv4('256.1.1.1') === false, 'Out of range');
    assert(Validator.isIPv4('192.168.1') === false, 'Missing octet');
    assert(Validator.isIPv4('192.168.1.01') === false, 'Leading zero');
  });

  await test('should validate hex colors', () => {
    assert(Validator.isHexColor('#fff') === true, 'Valid 3-char hex');
    assert(Validator.isHexColor('#ffffff') === true, 'Valid 6-char hex');
    assert(Validator.isHexColor('#ABC123') === true, 'Valid mixed case');
    assert(Validator.isHexColor('ffffff') === false, 'Missing hash');
    assert(Validator.isHexColor('#ff') === false, 'Too short');
    assert(Validator.isHexColor('#gggggg') === false, 'Invalid characters');
  });

  await test('should validate alphanumeric strings', () => {
    assert(Validator.isAlphanumeric('abc123') === true, 'Valid alphanumeric');
    assert(Validator.isAlphanumeric('ABC') === true, 'Valid uppercase');
    assert(Validator.isAlphanumeric('123') === true, 'Valid numbers');
    assert(Validator.isAlphanumeric('abc-123') === false, 'Contains dash');
    assert(Validator.isAlphanumeric('abc 123') === false, 'Contains space');
  });

  await test('should validate strong passwords', () => {
    assert(Validator.isStrongPassword('Abc123!@') === true, 'Valid strong password');
    assert(Validator.isStrongPassword('Password1!') === true, 'Valid with all requirements');
    assert(Validator.isStrongPassword('abc123') === false, 'Missing uppercase and special');
    assert(Validator.isStrongPassword('Abc!@#') === false, 'Missing number');
    assert(Validator.isStrongPassword('ABC123!') === false, 'Missing lowercase');
    assert(Validator.isStrongPassword('Abc123') === false, 'Missing special char');
    assert(Validator.isStrongPassword('Ab1!') === false, 'Too short');
  });

  console.log('所有测试通过！');
}

runTests();
