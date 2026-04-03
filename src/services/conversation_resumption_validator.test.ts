import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ConversationResumptionValidator,
  ResumptionIssue,
} from "./conversation_resumption_validator.ts";

describe("ConversationResumptionValidator", () => {
  function makeMessage(role: string, content: string = "hello") {
    return { role, content };
  }

  it("returns no issues for valid alternating conversation", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      makeMessage("user", "hi"),
      makeMessage("assistant", "hello"),
      makeMessage("user", "how are you?"),
      makeMessage("assistant", "fine thanks"),
    ];
    const issues = validator.validate(messages);
    assert.equal(issues.length, 0);
  });

  it("detects EMPTY_CONVERSATION when messages array is empty", () => {
    const validator = new ConversationResumptionValidator();
    const issues = validator.validate([]);
    assert.equal(issues.length, 1);
    assert.equal(issues[0].type, ResumptionIssue.EMPTY_CONVERSATION);
  });

  it("detects FIRST_MESSAGE_NOT_USER when first message is assistant", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [makeMessage("assistant", "hi")];
    const issues = validator.validate(messages);
    const found = issues.find((i) => i.type === ResumptionIssue.FIRST_MESSAGE_NOT_USER);
    assert.ok(found);
    assert.equal(found!.messageIndex, 0);
  });

  it("detects DANGLING_TOOL_USE when tool use has no result", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      { role: "user", content: "run it" },
      {
        role: "assistant",
        content: [{ type: "tool_use", id: "tu_1", name: "Bash", input: {} }],
      },
    ];
    const issues = validator.validate(messages);
    const found = issues.find((i) => i.type === ResumptionIssue.DANGLING_TOOL_USE);
    assert.ok(found);
  });

  it("no dangling tool use when tool result is present", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      { role: "user", content: "run it" },
      {
        role: "assistant",
        content: [{ type: "tool_use", id: "tu_1", name: "Bash", input: {} }],
      },
      {
        role: "user",
        content: [{ type: "tool_result", tool_use_id: "tu_1", content: "done" }],
      },
    ];
    const issues = validator.validate(messages);
    const dangling = issues.filter((i) => i.type === ResumptionIssue.DANGLING_TOOL_USE);
    assert.equal(dangling.length, 0);
  });

  it("detects TRUNCATED_ASSISTANT when last message is incomplete assistant turn", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      makeMessage("user", "tell me"),
      makeMessage("assistant", ""), // empty = truncated
    ];
    const issues = validator.validate(messages);
    const found = issues.find((i) => i.type === ResumptionIssue.TRUNCATED_ASSISTANT);
    assert.ok(found);
  });

  it("canResume returns true when no blocking issues", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      makeMessage("user", "hi"),
      makeMessage("assistant", "hello"),
    ];
    assert.equal(validator.canResume(messages), true);
  });

  it("canResume returns false when there are blocking issues", () => {
    const validator = new ConversationResumptionValidator();
    assert.equal(validator.canResume([]), false);
  });

  it("repair removes dangling tool use from end", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      { role: "user", content: "run it" },
      {
        role: "assistant",
        content: [{ type: "tool_use", id: "tu_1", name: "Bash", input: {} }],
      },
    ];
    const repaired = validator.repair(messages);
    assert.equal(repaired.length, 1);
    assert.equal(repaired[0].role, "user");
  });

  it("repair removes truncated empty assistant message", () => {
    const validator = new ConversationResumptionValidator();
    const messages = [
      makeMessage("user", "tell me"),
      makeMessage("assistant", ""),
    ];
    const repaired = validator.repair(messages);
    assert.equal(repaired.length, 1);
  });

  it("issueCount returns number of issues", () => {
    const validator = new ConversationResumptionValidator();
    const issues = validator.validate([]);
    assert.equal(validator.issueCount(issues), 1);
  });

  it("summarize returns human-readable string", () => {
    const validator = new ConversationResumptionValidator();
    const issues = validator.validate([]);
    const summary = validator.summarize(issues);
    assert.ok(summary.includes("EMPTY_CONVERSATION"));
  });
});
