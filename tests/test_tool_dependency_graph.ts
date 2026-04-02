/**
 * 工具依赖图测试
 * 分析工具间的依赖关系，检测循环依赖，拓扑排序
 *
 * 运行方式：npx tsx tests/test_tool_dependency_graph.ts
 */
import {
  ToolDependencyGraph,
  type DependencyNode,
} from '../src/services/tool_dependency_graph.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  // 测试 1：添加节点和依赖
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addDependency('B', 'A'); // B 依赖 A
    const deps = graph.getDependencies('B');
    assert('依赖-B依赖A', deps.includes('A'), `deps=${deps}`);
  }

  // 测试 2：检测循环依赖（简单环）
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addDependency('A', 'B');
    graph.addDependency('B', 'A'); // 循环
    const hasCycle = graph.hasCycle();
    assert('循环检测-简单环', hasCycle === true, `hasCycle=${hasCycle}`);
  }

  // 测试 3：无循环依赖
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addNode('C');
    graph.addDependency('C', 'B');
    graph.addDependency('B', 'A');
    const hasCycle = graph.hasCycle();
    assert('无循环-false', hasCycle === false);
  }

  // 测试 4：拓扑排序（线性依赖）
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addNode('C');
    graph.addDependency('B', 'A'); // B → A
    graph.addDependency('C', 'B'); // C → B
    const sorted = graph.topologicalSort();
    assert('拓扑排序-成功', sorted !== null, `sorted=${sorted}`);
    if (sorted) {
      const aIdx = sorted.indexOf('A');
      const bIdx = sorted.indexOf('B');
      const cIdx = sorted.indexOf('C');
      assert('拓扑排序-A在B前', aIdx < bIdx, `order=${sorted}`);
      assert('拓扑排序-B在C前', bIdx < cIdx, `order=${sorted}`);
    }
  }

  // 测试 5：拓扑排序失败（有环）
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addDependency('A', 'B');
    graph.addDependency('B', 'A');
    const sorted = graph.topologicalSort();
    assert('拓扑排序-有环返回null', sorted === null, `sorted=${sorted}`);
  }

  // 测试 6：getDependents 获取反向依赖
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addNode('C');
    graph.addDependency('B', 'A'); // B 依赖 A
    graph.addDependency('C', 'A'); // C 依赖 A
    const dependents = graph.getDependents('A');
    assert('反向依赖-包含B', dependents.includes('B'));
    assert('反向依赖-包含C', dependents.includes('C'));
  }

  // 测试 7：getNodes 返回所有节点
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('X');
    graph.addNode('Y');
    graph.addNode('Z');
    const nodes = graph.getNodes();
    assert('所有节点-数量3', nodes.length === 3, `len=${nodes.length}`);
  }

  // 测试 8：removeNode 移除节点及相关依赖
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addDependency('B', 'A');
    graph.removeNode('A');
    const nodes = graph.getNodes();
    assert('移除节点-A不存在', !nodes.includes('A'));
    const deps = graph.getDependencies('B');
    assert('移除节点-依赖清除', !deps.includes('A'));
  }

  // 测试 9：复杂依赖图（菱形）
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addNode('B');
    graph.addNode('C');
    graph.addNode('D');
    graph.addDependency('B', 'A');
    graph.addDependency('C', 'A');
    graph.addDependency('D', 'B');
    graph.addDependency('D', 'C');
    const sorted = graph.topologicalSort();
    assert('菱形-拓扑排序成功', sorted !== null);
    if (sorted) {
      const aIdx = sorted.indexOf('A');
      const dIdx = sorted.indexOf('D');
      assert('菱形-A在D前', aIdx < dIdx, `order=${sorted}`);
    }
  }

  // 测试 10：自依赖检测
  {
    const graph = new ToolDependencyGraph();
    graph.addNode('A');
    graph.addDependency('A', 'A'); // 自依赖
    const hasCycle = graph.hasCycle();
    assert('自依赖-检测为环', hasCycle === true);
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
