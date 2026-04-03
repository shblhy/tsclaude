import { Pagination } from './pagination.js';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

function testPaginate() {
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const result = Pagination.paginate(items, 2, 3);

  assert(result.items.length === 3, 'should have 3 items');
  assert(result.items[0] === 4, 'should start at item 4');
  assert(result.page === 2, 'should be page 2');
  assert(result.totalPages === 4, 'should have 4 total pages');
  assert(result.hasNext === true, 'should have next page');
  assert(result.hasPrev === true, 'should have prev page');
  console.log('✓ testPaginate');
}

function testFirstPage() {
  const items = [1, 2, 3, 4, 5];
  const result = Pagination.paginate(items, 1, 2);

  assert(result.hasPrev === false, 'first page should not have prev');
  assert(result.hasNext === true, 'first page should have next');
  console.log('✓ testFirstPage');
}

function testLastPage() {
  const items = [1, 2, 3, 4, 5];
  const result = Pagination.paginate(items, 3, 2);

  assert(result.hasNext === false, 'last page should not have next');
  assert(result.hasPrev === true, 'last page should have prev');
  console.log('✓ testLastPage');
}

testPaginate();
testFirstPage();
testLastPage();
console.log('✅ All tests passed');
