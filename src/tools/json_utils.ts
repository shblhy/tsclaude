export class JSONUtils {
  static stringify(obj: any, pretty: boolean = false): string {
    return JSON.stringify(obj, null, pretty ? 2 : 0);
  }

  static parse(json: string): any {
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  static clone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  static isValid(json: string): boolean {
    try {
      JSON.parse(json);
      return true;
    } catch {
      return false;
    }
  }

  static minify(json: string): string {
    return JSON.stringify(JSON.parse(json));
  }

  static get(obj: any, path: string): any {
    const keys = path.split('.');
    let result = obj;
    for (const key of keys) {
      result = result?.[key];
      if (result === undefined) return undefined;
    }
    return result;
  }

  static set(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
  }
}
