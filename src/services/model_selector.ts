export enum TaskType {
  Simple = 'simple',
  Standard = 'standard',
  Complex = 'complex',
}

const DEFAULT_MODELS = {
  [TaskType.Simple]: 'claude-3-haiku-20240307',
  [TaskType.Standard]: 'claude-3-5-sonnet-20241022',
  [TaskType.Complex]: 'claude-3-opus-20240229',
};

const COMPLEX_KEYWORDS = ['analyze', 'complex', 'architecture', 'design', 'refactor', 'optimize'];
const SIMPLE_KEYWORDS = ['what', 'how', 'list', 'show', 'get'];

export class ModelSelector {
  private models: Record<TaskType, string>;

  constructor(customModels?: Partial<Record<TaskType, string>>) {
    this.models = { ...DEFAULT_MODELS, ...customModels };
  }

  select(taskType: TaskType): string {
    return this.models[taskType];
  }

  inferTaskType(prompt: string): TaskType {
    const lower = prompt.toLowerCase();

    if (COMPLEX_KEYWORDS.some(kw => lower.includes(kw))) {
      return TaskType.Complex;
    }

    if (SIMPLE_KEYWORDS.some(kw => lower.includes(kw))) {
      return TaskType.Simple;
    }

    if (prompt.length > 1000) {
      return TaskType.Complex;
    }

    if (prompt.length < 100) {
      return TaskType.Simple;
    }

    return TaskType.Standard;
  }

  autoSelect(prompt: string): string {
    const taskType = this.inferTaskType(prompt);
    return this.select(taskType);
  }
}
