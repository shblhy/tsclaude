/**
 * 第1层：基础设施层 - URL 主机预审批
 *
 * 对应 Claude Code 的 WebFetchTool/preapproved.ts
 *
 * 核心职责：
 * - 维护代码相关的预审批域名集合
 * - 主机名精确匹配（O(1) Set.has）
 * - 路径前缀匹配（path-scoped 条目如 github.com/anthropics）
 * - 路径段边界安全（防止 /anthropics-evil 匹配 /anthropics）
 *
 * 安全说明：这些预审批域名仅用于 WebFetch（GET 请求）
 * 沙箱系统不继承此列表用于网络限制
 */

export const PREAPPROVED_HOSTS = new Set([
  // Anthropic
  'platform.claude.com',
  'code.claude.com',
  'modelcontextprotocol.io',
  'github.com/anthropics',
  'agentskills.io',

  // 主流编程语言文档
  'docs.python.org',
  'en.cppreference.com',
  'docs.oracle.com',
  'learn.microsoft.com',
  'developer.mozilla.org',
  'go.dev',
  'pkg.go.dev',
  'www.php.net',
  'docs.swift.org',
  'kotlinlang.org',
  'ruby-doc.org',
  'doc.rust-lang.org',
  'www.typescriptlang.org',

  // Web & JavaScript 框架
  'react.dev',
  'angular.io',
  'vuejs.org',
  'nextjs.org',
  'expressjs.com',
  'nodejs.org',
  'bun.sh',
  'jquery.com',
  'getbootstrap.com',
  'tailwindcss.com',
  'd3js.org',
  'threejs.org',
  'redux.js.org',
  'webpack.js.org',
  'jestjs.io',
  'reactrouter.com',

  // Python 框架 & 库
  'docs.djangoproject.com',
  'flask.palletsprojects.com',
  'fastapi.tiangolo.com',
  'pandas.pydata.org',
  'numpy.org',
  'www.tensorflow.org',
  'pytorch.org',
  'scikit-learn.org',
  'matplotlib.org',
  'requests.readthedocs.io',
  'jupyter.org',

  // PHP 框架
  'laravel.com',
  'symfony.com',
  'wordpress.org',

  // Java 框架 & 库
  'docs.spring.io',
  'hibernate.org',
  'tomcat.apache.org',
  'gradle.org',
  'maven.apache.org',

  // .NET & C#
  'asp.net',
  'dotnet.microsoft.com',
  'nuget.org',
  'blazor.net',

  // 移动开发
  'reactnative.dev',
  'docs.flutter.dev',
  'developer.apple.com',
  'developer.android.com',

  // 数据科学 & 机器学习
  'keras.io',
  'spark.apache.org',
  'huggingface.co',
  'www.kaggle.com',

  // 数据库
  'www.mongodb.com',
  'redis.io',
  'www.postgresql.org',
  'dev.mysql.com',
  'www.sqlite.org',
  'graphql.org',
  'prisma.io',

  // 云 & DevOps
  'docs.aws.amazon.com',
  'cloud.google.com',
  'kubernetes.io',
  'www.docker.com',
  'www.terraform.io',
  'www.ansible.com',
  'vercel.com/docs',
  'docs.netlify.com',
  'devcenter.heroku.com',

  // 测试 & 监控
  'cypress.io',
  'selenium.dev',

  // 游戏开发
  'docs.unity.com',
  'docs.unrealengine.com',

  // 其他核心工具
  'git-scm.com',
  'nginx.org',
  'httpd.apache.org',
]);

// 模块加载时拆分：纯主机名条目和含路径前缀的条目
const { HOSTNAME_ONLY, PATH_PREFIXES } = (() => {
  const hosts = new Set<string>();
  const paths = new Map<string, string[]>();
  for (const entry of PREAPPROVED_HOSTS) {
    const slash = entry.indexOf('/');
    if (slash === -1) {
      hosts.add(entry);
    } else {
      const host = entry.slice(0, slash);
      const path = entry.slice(slash);
      const prefixes = paths.get(host);
      if (prefixes) prefixes.push(path);
      else paths.set(host, [path]);
    }
  }
  return { HOSTNAME_ONLY: hosts, PATH_PREFIXES: paths };
})();

/**
 * 判断主机名+路径是否在预审批列表中
 * 纯主机名条目：O(1) Set.has
 * 路径前缀条目：强制路径段边界（/anthropics 不匹配 /anthropics-evil）
 */
export function isPreapprovedHost(hostname: string, pathname: string): boolean {
  if (HOSTNAME_ONLY.has(hostname)) return true;
  const prefixes = PATH_PREFIXES.get(hostname);
  if (prefixes) {
    for (const p of prefixes) {
      if (pathname === p || pathname.startsWith(p + '/')) return true;
    }
  }
  return false;
}
