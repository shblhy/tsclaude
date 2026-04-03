import { join, normalize, basename, dirname, extname, isAbsolute, resolve, relative, parse } from 'path';

export class PathUtils {
  static join(...paths: string[]): string {
    return join(...paths);
  }

  static normalize(path: string): string {
    return normalize(path);
  }

  static basename(path: string): string {
    return basename(path);
  }

  static dirname(path: string): string {
    return dirname(path);
  }

  static extname(path: string): string {
    return extname(path);
  }

  static isAbsolute(path: string): boolean {
    return isAbsolute(path);
  }

  static resolve(...paths: string[]): string {
    return resolve(...paths);
  }

  static relative(from: string, to: string): string {
    return relative(from, to);
  }

  static parse(path: string): { root: string; dir: string; base: string; ext: string; name: string } {
    return parse(path);
  }
}
