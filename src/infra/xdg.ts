/**
 * 第1层：基础设施层 - XDG 目录工具
 *
 * 对应 Claude Code 的 xdg.ts
 *
 * 实现 XDG Base Directory 规范：
 * - XDG_STATE_HOME（默认 ~/.local/state）
 * - XDG_CACHE_HOME（默认 ~/.cache）
 * - XDG_DATA_HOME（默认 ~/.local/share）
 * - 用户 bin 目录（~/.local/bin）
 *
 * @see https://specifications.freedesktop.org/basedir-spec/latest/
 */

import { homedir as osHomedir } from 'os';
import { join } from 'path';

type EnvLike = Record<string, string | undefined>;

type XDGOptions = {
  env?: EnvLike;
  homedir?: string;
};

function resolveOptions(options?: XDGOptions): { env: EnvLike; home: string } {
  return {
    env: options?.env ?? process.env,
    home: options?.homedir ?? process.env.HOME ?? osHomedir(),
  };
}

/** XDG state home（默认 ~/.local/state） */
export function getXDGStateHome(options?: XDGOptions): string {
  const { env, home } = resolveOptions(options);
  return env.XDG_STATE_HOME ?? join(home, '.local', 'state');
}

/** XDG cache home（默认 ~/.cache） */
export function getXDGCacheHome(options?: XDGOptions): string {
  const { env, home } = resolveOptions(options);
  return env.XDG_CACHE_HOME ?? join(home, '.cache');
}

/** XDG data home（默认 ~/.local/share） */
export function getXDGDataHome(options?: XDGOptions): string {
  const { env, home } = resolveOptions(options);
  return env.XDG_DATA_HOME ?? join(home, '.local', 'share');
}

/** 用户 bin 目录（~/.local/bin） */
export function getUserBinDir(options?: XDGOptions): string {
  const { home } = resolveOptions(options);
  return join(home, '.local', 'bin');
}
