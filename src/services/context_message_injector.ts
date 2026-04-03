export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

interface Injection {
  type: "prepend" | "at";
  index?: number;
  message: Message;
}

interface PlaceholderReplacement {
  placeholder: string;
  value: string;
}

export class ContextMessageInjector {
  private injections: Injection[] = [];
  private replacements: PlaceholderReplacement[] = [];

  addSystemContext(text: string): void {
    this.injections.push({ type: "prepend", message: { role: "user", content: text } });
  }

  addContextAt(index: number, message: Message): void {
    this.injections.push({ type: "at", index, message });
  }

  addPlaceholderReplacement(placeholder: string, value: string): void {
    this.replacements.push({ placeholder, value });
  }

  inject(messages: Message[]): Message[] {
    // deep copy to avoid mutation
    let result: Message[] = messages.map(m => ({ ...m }));

    // apply placeholder replacements
    if (this.replacements.length > 0) {
      result = result.map(m => {
        let content = m.content;
        for (const r of this.replacements) {
          content = content.split(r.placeholder).join(r.value);
        }
        return { ...m, content };
      });
    }

    // separate prepend vs at injections
    const prepends = this.injections.filter(i => i.type === "prepend");
    const atInjections = this.injections.filter(i => i.type === "at");

    // handle prepend: combine all prepend texts into first user message or new message
    if (prepends.length > 0) {
      const combinedText = prepends.map(p => p.message.content).join("\n");
      if (result.length > 0 && result[0].role === "user") {
        result[0] = { ...result[0], content: combinedText + "\n" + result[0].content };
      } else {
        result = [{ role: "user", content: combinedText }, ...result];
      }
    }

    // handle at-index injections (offset-sorted to insert in correct positions)
    const sorted = [...atInjections].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    let offset = 0;
    for (const inj of sorted) {
      const idx = Math.min((inj.index ?? 0) + offset, result.length);
      result.splice(idx, 0, { ...inj.message });
      offset++;
    }

    return result;
  }

  injectionCount(): number {
    return this.injections.length + this.replacements.length;
  }

  clear(): void {
    this.injections = [];
    this.replacements = [];
  }
}
