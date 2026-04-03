import { DateUtils } from './date_utils.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testAddDays() {
  const date = new Date('2024-01-01');
  const result = DateUtils.addDays(date, 5);
  assert(result.getDate() === 6, 'should add 5 days');
  console.log('✓ testAddDays');
}

function testDiffDays() {
  const date1 = new Date('2024-01-01');
  const date2 = new Date('2024-01-10');
  assert(DateUtils.diffDays(date1, date2) === 9, 'should calculate diff');
  console.log('✓ testDiffDays');
}

function testFormatDate() {
  const date = new Date('2024-03-15');
  const formatted = DateUtils.formatDate(date, 'YYYY-MM-DD');
  assert(formatted === '2024-03-15', 'should format date');
  console.log('✓ testFormatDate');
}

function testIsLeapYear() {
  assert(DateUtils.isLeapYear(2024) === true, '2024 is leap year');
  assert(DateUtils.isLeapYear(2023) === false, '2023 is not leap year');
  console.log('✓ testIsLeapYear');
}

testAddDays();
testDiffDays();
testFormatDate();
testIsLeapYear();
console.log('✅ All tests passed');
