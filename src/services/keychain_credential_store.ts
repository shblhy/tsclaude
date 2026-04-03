/**
 * KeychainCredentialStore — secure credential storage abstraction.
 *
 * On macOS this would delegate to the system Keychain via `security` CLI or
 * a native addon. In this implementation (test/non-macOS environments) we use
 * an in-memory map so the API surface is fully exercisable without OS access.
 */
export class KeychainCredentialStore {
  private _store = new Map<string, string>();

  /** Platform backend description (e.g. "macOS Keychain", "in-memory"). */
  get backendName(): string {
    return "in-memory";
  }

  async get(key: string): Promise<string | null> {
    return this._store.get(key) ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    this._store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this._store.delete(key);
  }

  async has(key: string): Promise<boolean> {
    return this._store.has(key);
  }

  async keys(): Promise<string[]> {
    return [...this._store.keys()];
  }

  async count(): Promise<number> {
    return this._store.size;
  }

  async clear(): Promise<void> {
    this._store.clear();
  }
}
