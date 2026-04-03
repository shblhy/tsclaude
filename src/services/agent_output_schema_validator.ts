export enum SchemaViolation {
  WRONG_TYPE = "WRONG_TYPE",
  MISSING_REQUIRED = "MISSING_REQUIRED",
  NULL_VALUE = "NULL_VALUE",
}

export interface ValidationResult {
  valid: boolean;
  violations: SchemaViolation[];
  violationMessages: string[];
}

interface PropertySchema {
  type: string;
}

interface ObjectSchema {
  type: "object";
  required: string[];
  properties: Record<string, PropertySchema>;
}

interface PrimitiveSchema {
  type: string;
}

type Schema = ObjectSchema | PrimitiveSchema;

export class AgentOutputSchemaValidator {
  private readonly _schema: Schema;

  constructor(schema: Schema) {
    this._schema = schema;
  }

  validate(output: unknown): ValidationResult {
    const violations: SchemaViolation[] = [];
    const messages: string[] = [];

    if (this._schema.type === "object") {
      const objSchema = this._schema as ObjectSchema;

      if (typeof output !== "object" || output === null || Array.isArray(output)) {
        violations.push(SchemaViolation.WRONG_TYPE);
        messages.push(`Expected object but got ${output === null ? "null" : typeof output}.`);
        return { valid: false, violations, violationMessages: messages };
      }

      const obj = output as Record<string, unknown>;

      // Check required fields
      for (const key of objSchema.required) {
        if (!(key in obj)) {
          violations.push(SchemaViolation.MISSING_REQUIRED);
          messages.push(`Missing required field "${key}".`);
        }
      }

      // Check property types
      for (const [key, propSchema] of Object.entries(objSchema.properties)) {
        if (!(key in obj)) continue; // optional, already handled above

        const value = obj[key];

        if (value === null) {
          violations.push(SchemaViolation.NULL_VALUE);
          messages.push(`Field "${key}" is null but expected ${propSchema.type}.`);
          continue;
        }

        if (!this._matchesType(value, propSchema.type)) {
          violations.push(SchemaViolation.WRONG_TYPE);
          messages.push(`Field "${key}" expected ${propSchema.type} but got ${typeof value}.`);
        }
      }
    } else {
      // Primitive schema
      if (!this._matchesType(output, this._schema.type)) {
        violations.push(SchemaViolation.WRONG_TYPE);
        messages.push(`Expected ${this._schema.type} but got ${typeof output}.`);
      }
    }

    return {
      valid: violations.length === 0,
      violations,
      violationMessages: messages,
    };
  }

  isCompatible(output: unknown): boolean {
    return this.validate(output).valid;
  }

  private _matchesType(value: unknown, type: string): boolean {
    switch (type) {
      case "string": return typeof value === "string";
      case "number": return typeof value === "number";
      case "boolean": return typeof value === "boolean";
      case "object": return typeof value === "object" && value !== null && !Array.isArray(value);
      case "array": return Array.isArray(value);
      default: return true;
    }
  }
}
