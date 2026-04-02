/**
 * 第5层：UI层 - Prompt
 *
 * 核心职责：
 * - 命令行交互提示
 */

export interface PromptOptions {
  input?: () => Promise<string>;
  output?: (text: string) => void;
}

export class Prompt {
  private input: () => Promise<string>;
  private output: (text: string) => void;

  constructor(options: PromptOptions = {}) {
    this.input = options.input ?? this.defaultInput;
    this.output = options.output ?? ((text) => process.stdout.write(text));
  }

  async text(message: string): Promise<string> {
    this.output(`${message} `);
    return this.input();
  }

  async confirm(message: string): Promise<boolean> {
    this.output(`${message} (y/n) `);
    const answer = await this.input();
    return answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes';
  }

  async select(message: string, choices: string[]): Promise<string> {
    this.output(`${message}\n`);
    choices.forEach((choice, i) => {
      this.output(`  ${i}. ${choice}\n`);
    });
    this.output('Select: ');
    const answer = await this.input();
    const index = parseInt(answer, 10);
    return choices[index] ?? choices[0];
  }

  async number(message: string): Promise<number> {
    this.output(`${message} `);
    const answer = await this.input();
    return parseInt(answer, 10);
  }

  async password(message: string): Promise<string> {
    this.output(`${message} `);
    return this.input();
  }

  private async defaultInput(): Promise<string> {
    return new Promise((resolve) => {
      const stdin = process.stdin;
      stdin.setEncoding('utf8');
      stdin.once('data', (data) => {
        resolve(data.toString().trim());
      });
    });
  }
}
