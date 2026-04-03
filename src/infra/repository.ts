/**
 * 第1层：基础设施层 - Repository Pattern
 *
 * 核心职责：
 * - 数据持久化抽象
 * - CRUD 操作
 * - 查询接口
 */

export interface Repository<T, ID> {
  findById(id: ID): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<T>;
  delete(id: ID): Promise<void>;
}

export abstract class InMemoryRepository<T, ID> implements Repository<T, ID> {
  protected items = new Map<ID, T>();

  async findById(id: ID): Promise<T | null> {
    return this.items.get(id) || null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.items.values());
  }

  async save(entity: T): Promise<T> {
    const id = this.extractId(entity);
    this.items.set(id, entity);
    return entity;
  }

  async delete(id: ID): Promise<void> {
    this.items.delete(id);
  }

  protected abstract extractId(entity: T): ID;
}
