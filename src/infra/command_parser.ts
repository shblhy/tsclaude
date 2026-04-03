export type ParsedCommand = {
  command: string
  args: string[]
  flags: Record<string, string | boolean>
}

export class CommandParser {
  parse(input: string): ParsedCommand {
    const tokens = this.tokenize(input)
    if (tokens.length === 0) {
      throw new Error('Empty command')
    }

    const command = tokens[0]
    const args: string[] = []
    const flags: Record<string, string | boolean> = {}

    for (let i = 1; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.startsWith('-')) {
        const nextToken = tokens[i + 1]
        if (nextToken && !nextToken.startsWith('-')) {
          flags[token] = nextToken
          i++
        } else {
          flags[token] = true
        }
      } else {
        args.push(token)
      }
    }

    return { command, args, flags }
  }

  private tokenize(input: string): string[] {
    const tokens: string[] = []
    let current = ''
    let inQuote = false
    let quoteChar = ''

    for (let i = 0; i < input.length; i++) {
      const char = input[i]

      if ((char === '"' || char === "'") && !inQuote) {
        inQuote = true
        quoteChar = char
      } else if (char === quoteChar && inQuote) {
        inQuote = false
        quoteChar = ''
      } else if (char === ' ' && !inQuote) {
        if (current) {
          tokens.push(current)
          current = ''
        }
      } else {
        current += char
      }
    }

    if (current) {
      tokens.push(current)
    }

    return tokens
  }
}
