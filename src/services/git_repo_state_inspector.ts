/**
 * 第3层：业务逻辑层 - Git 仓库状态检查器
 *
 * 通过调用 git status / git branch --show-current / git rev-parse HEAD
 * 解析当前仓库的完整状态，供 AgentSpawner、ContextBuilder 等使用。
 */

export const enum GitFileStatus {
  Modified = 'M',
  Added = 'A',
  Deleted = 'D',
  Renamed = 'R',
  Copied = 'C',
  Unmerged = 'U',
}

export interface GitFileStat {
  path: string;
  status: GitFileStatus;
}

export interface GitRepoState {
  branch: string | null;
  headCommit: string;
  isDetachedHead: boolean;
  isClean: boolean;
  stagedFiles: GitFileStat[];
  unstagedFiles: GitFileStat[];
  untrackedFiles: string[];
}

interface ExecResult {
  stdout: string;
  stderr: string;
}

interface GitInspectorOptions {
  /** 执行 git 命令的函数，接受参数数组，返回 { stdout, stderr } */
  execGit?: (args: string[], cwd?: string) => Promise<ExecResult>;
}

const STATUS_CHAR_MAP: Record<string, GitFileStatus> = {
  M: GitFileStatus.Modified,
  A: GitFileStatus.Added,
  D: GitFileStatus.Deleted,
  R: GitFileStatus.Renamed,
  C: GitFileStatus.Copied,
  U: GitFileStatus.Unmerged,
};

function parseStatusChar(ch: string): GitFileStatus | null {
  return STATUS_CHAR_MAP[ch] ?? null;
}

/** 解析 git status --porcelain 一行 */
function parsePorcelainLine(line: string): {
  staged: GitFileStat | null;
  unstaged: GitFileStat | null;
  untracked: string | null;
} {
  if (line.length < 3) return { staged: null, unstaged: null, untracked: null };
  const stagedChar = line[0];
  const unstagedChar = line[1];
  const path = line.slice(3).trim();

  if (stagedChar === '?' && unstagedChar === '?') {
    return { staged: null, unstaged: null, untracked: path };
  }

  const staged =
    stagedChar !== ' ' && stagedChar !== '?'
      ? { path, status: parseStatusChar(stagedChar) ?? GitFileStatus.Modified }
      : null;

  const unstaged =
    unstagedChar !== ' ' && unstagedChar !== '?'
      ? { path, status: parseStatusChar(unstagedChar) ?? GitFileStatus.Modified }
      : null;

  return { staged, unstaged, untracked: null };
}

export class GitRepoStateInspector {
  private readonly execGit: (args: string[], cwd?: string) => Promise<ExecResult>;

  constructor(options: GitInspectorOptions = {}) {
    this.execGit =
      options.execGit ??
      (async (args, cwd) => {
        const { execFile } = await import('node:child_process');
        return new Promise((resolve, reject) => {
          execFile('git', args, { cwd }, (err, stdout, stderr) => {
            if (err) resolve({ stdout: stdout ?? '', stderr: stderr ?? '' });
            else resolve({ stdout, stderr });
          });
        });
      });
  }

  async inspect(cwd: string): Promise<GitRepoState> {
    const [statusResult, branchResult, revResult] = await Promise.all([
      this.execGit(['status', '--porcelain'], cwd),
      this.execGit(['branch', '--show-current'], cwd),
      this.execGit(['rev-parse', 'HEAD'], cwd),
    ]);

    const branch = branchResult.stdout.trim() || null;
    const headCommit = revResult.stdout.trim();
    const isDetachedHead = branch === null;

    const stagedFiles: GitFileStat[] = [];
    const unstagedFiles: GitFileStat[] = [];
    const untrackedFiles: string[] = [];

    for (const line of statusResult.stdout.split('\n')) {
      if (!line) continue;
      const { staged, unstaged, untracked } = parsePorcelainLine(line);
      if (staged) stagedFiles.push(staged);
      if (unstaged) unstagedFiles.push(unstaged);
      if (untracked) untrackedFiles.push(untracked);
    }

    const isClean =
      stagedFiles.length === 0 &&
      unstagedFiles.length === 0 &&
      untrackedFiles.length === 0;

    return { branch, headCommit, isDetachedHead, isClean, stagedFiles, unstagedFiles, untrackedFiles };
  }

  summarize(state: GitRepoState): string {
    const branchPart = state.branch ?? 'HEAD(detached)';
    const commitShort = state.headCommit.slice(0, 7);
    return (
      `${branchPart}@${commitShort} ` +
      `staged:${state.stagedFiles.length} ` +
      `unstaged:${state.unstagedFiles.length} ` +
      `untracked:${state.untrackedFiles.length}`
    );
  }
}
