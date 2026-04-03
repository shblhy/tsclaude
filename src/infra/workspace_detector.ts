/**
 * WorkspaceDetector - 工作空间检测器
 * 检测当前目录的项目类型和环境特征
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

export class WorkspaceDetector {
  private cwd: string;

  constructor(cwd?: string) {
    this.cwd = cwd || process.cwd();
  }

  isGitRepo(): boolean {
    return fs.existsSync(path.join(this.cwd, '.git'));
  }

  getProjectType(): string[] {
    const types: string[] = [];
    if (fs.existsSync(path.join(this.cwd, 'tsconfig.json'))) types.push('typescript');
    if (fs.existsSync(path.join(this.cwd, 'package.json'))) types.push('nodejs');
    if (fs.existsSync(path.join(this.cwd, 'requirements.txt')) ||
        fs.existsSync(path.join(this.cwd, 'pyproject.toml')) ||
        fs.existsSync(path.join(this.cwd, 'setup.py'))) types.push('python');
    if (fs.existsSync(path.join(this.cwd, 'go.mod'))) types.push('go');
    if (fs.existsSync(path.join(this.cwd, 'Cargo.toml'))) types.push('rust');
    if (fs.existsSync(path.join(this.cwd, 'pom.xml')) ||
        fs.existsSync(path.join(this.cwd, 'build.gradle'))) types.push('java');
    return types.length > 0 ? types : ['unknown'];
  }

  hasFile(filename: string): boolean {
    return fs.existsSync(path.join(this.cwd, filename));
  }

  getWorkspaceInfo(): { cwd: string; isGit: boolean; types: string[] } {
    return {
      cwd: this.cwd,
      isGit: this.isGitRepo(),
      types: this.getProjectType(),
    };
  }
}
