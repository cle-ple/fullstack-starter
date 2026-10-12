import { describe, expect, it } from "vitest";

import {
  createNoteSchema,
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
} from "./notes.ts";

describe("createNoteSchema", () => {
  it("defaults content to an empty string", () => {
    expect(createNoteSchema.parse({ title: "Todo" })).toEqual({
      title: "Todo",
      content: "",
    });
  });

  it("trims the title", () => {
    expect(createNoteSchema.parse({ title: "  Todo  " }).title).toBe("Todo");
  });

  it("rejects a blank title", () => {
    expect(createNoteSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejects a title over the maximum length", () => {
    const title = "a".repeat(NOTE_TITLE_MAX_LENGTH + 1);

    expect(createNoteSchema.safeParse({ title }).success).toBe(false);
  });

  it("rejects content over the maximum length", () => {
    const content = "a".repeat(NOTE_CONTENT_MAX_LENGTH + 1);

    expect(createNoteSchema.safeParse({ title: "Todo", content }).success).toBe(
      false,
    );
  });
});
