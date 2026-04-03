import { describe, it } from 'node:test'
import * as assert from 'node:assert/strict'
import { CursorPagination } from './cursor_pagination.js'

describe('CursorPagination', () => {
  it('should paginate forward from start', () => {
    const items = [
      { id: '1', value: 'a' },
      { id: '2', value: 'b' },
      { id: '3', value: 'c' },
    ]
    const result = CursorPagination.paginate(items, { limit: 2 }, item => item.id)

    assert.equal(result.items.length, 2)
    assert.equal(result.items[0].id, '1')
    assert.equal(result.items[1].id, '2')
    assert.equal(result.hasMore, true)
    assert.equal(result.nextCursor, '2')
  })

  it('should paginate forward with after cursor', () => {
    const items = [
      { id: '1', value: 'a' },
      { id: '2', value: 'b' },
      { id: '3', value: 'c' },
      { id: '4', value: 'd' },
    ]
    const result = CursorPagination.paginate(items, { limit: 2, after: '2' }, item => item.id)

    assert.equal(result.items.length, 2)
    assert.equal(result.items[0].id, '3')
    assert.equal(result.items[1].id, '4')
    assert.equal(result.hasMore, false)
  })

  it('should paginate backward with before cursor', () => {
    const items = [
      { id: '1', value: 'a' },
      { id: '2', value: 'b' },
      { id: '3', value: 'c' },
      { id: '4', value: 'd' },
    ]
    const result = CursorPagination.paginate(items, { limit: 2, before: '4' }, item => item.id)

    assert.equal(result.items.length, 2)
    assert.equal(result.items[0].id, '2')
    assert.equal(result.items[1].id, '3')
    assert.equal(result.prevCursor, '2')
  })

  it('should handle empty results', () => {
    const items: Array<{ id: string }> = []
    const result = CursorPagination.paginate(items, { limit: 10 }, item => item.id)

    assert.equal(result.items.length, 0)
    assert.equal(result.hasMore, false)
    assert.equal(result.nextCursor, null)
  })
})
