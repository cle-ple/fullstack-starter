import { Logger, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DatabaseService } from "../db/database.service.ts";
import { NotesService } from "./notes.service.ts";

const row = {
  id: "2b5eb3d6-5f77-41d2-a6f1-a0737a5f3a36",
  title: "Todo",
  content: "",
  createdAt: new Date("2026-10-12T15:56:48.072Z"),
};
const note = { ...row, createdAt: "2026-10-12T15:56:48.072Z" };

function serviceReturning(rows: unknown[], rowCount = rows.length) {
  const query = vi.fn().mockResolvedValue({ rows, rowCount });
  const service = new NotesService({ query } as unknown as DatabaseService);
  return { service, query };
}

describe("NotesService", () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);
  });

  it("inserts the note and returns it with an ISO timestamp", async () => {
    const { service, query } = serviceReturning([row]);

    await expect(
      service.create({ title: "Todo", content: "" }),
    ).resolves.toEqual(note);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("insert into notes"),
      ["Todo", ""],
    );
  });

  it("fails when the insert returns no row", async () => {
    const { service } = serviceReturning([]);

    await expect(
      service.create({ title: "Todo", content: "" }),
    ).rejects.toThrow("Insert did not return a row");
  });

  it("lists notes", async () => {
    const { service } = serviceReturning([row]);

    await expect(service.list()).resolves.toEqual([note]);
  });

  it("throws NotFoundException for an unknown id", async () => {
    const { service } = serviceReturning([]);

    await expect(service.findOne(row.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("deletes a note by id", async () => {
    const log = vi.spyOn(Logger.prototype, "log");
    const { service, query } = serviceReturning([], 1);

    await expect(service.remove(row.id)).resolves.toBeUndefined();
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("delete from notes"),
      [row.id],
    );
    expect(log).toHaveBeenCalledWith({ noteId: row.id }, "Note deleted");
  });

  it("throws NotFoundException when deleting an unknown id", async () => {
    const { service } = serviceReturning([], 0);

    await expect(service.remove(row.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("rejects rows that do not match the contract", async () => {
    const { service } = serviceReturning([{ ...row, id: "not-a-uuid" }]);

    await expect(service.findOne(row.id)).rejects.toThrow();
  });
});
