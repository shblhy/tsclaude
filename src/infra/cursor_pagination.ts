export interface CursorPaginationOptions {
  limit: number
  after?: string
  before?: string
}

export interface CursorPaginationResult<T> {
  items: T[]
  hasMore: boolean
  nextCursor: string | null
  prevCursor: string | null
}

export class CursorPagination {
  static paginate<T>(
    items: T[],
    options: CursorPaginationOptions,
    getCursor: (item: T) => string
  ): CursorPaginationResult<T> {
    const { limit, after, before } = options

    let startIndex = 0
    if (after) {
      startIndex = items.findIndex(item => getCursor(item) === after) + 1
    } else if (before) {
      const beforeIndex = items.findIndex(item => getCursor(item) === before)
      startIndex = Math.max(0, beforeIndex - limit)
    }

    const endIndex = before
      ? items.findIndex(item => getCursor(item) === before)
      : startIndex + limit

    const paginatedItems = items.slice(startIndex, endIndex)
    const hasMore = endIndex < items.length

    return {
      items: paginatedItems,
      hasMore,
      nextCursor: paginatedItems.length > 0 ? getCursor(paginatedItems[paginatedItems.length - 1]) : null,
      prevCursor: paginatedItems.length > 0 ? getCursor(paginatedItems[0]) : null,
    }
  }
}
