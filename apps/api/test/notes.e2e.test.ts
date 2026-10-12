import type { Note } from "@app/contracts";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AppModule } from "../src/app.module.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { setupApp } from "../src/setup.ts";

describe("notes (e2e)", () => {
  let app: INestApplication<App>;
  let db: DatabaseService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    db = app.get(DatabaseService);
  });

  beforeEach(async () => {
    await db.query("delete from notes");
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates and fetches a note", async () => {
    const created = await request(app.getHttpServer())
      .post("/notes")
      .send({ title: "Todo", content: "Learn Nest" })
      .expect(201);

    const note = created.body as Note;
    expect(note).toMatchObject({ title: "Todo", content: "Learn Nest" });

    const fetched = await request(app.getHttpServer())
      .get(`/notes/${note.id}`)
      .expect(200);

    expect(fetched.body).toEqual(note);
  });

  it("lists notes newest first", async () => {
    await request(app.getHttpServer()).post("/notes").send({ title: "first" });
    await request(app.getHttpServer()).post("/notes").send({ title: "second" });

    const res = await request(app.getHttpServer()).get("/notes").expect(200);

    expect((res.body as Note[]).map((n) => n.title)).toEqual([
      "second",
      "first",
    ]);
  });

  it("deletes a note", async () => {
    const created = await request(app.getHttpServer())
      .post("/notes")
      .send({ title: "Todo" })
      .expect(201);
    const { id } = created.body as Note;

    await request(app.getHttpServer()).delete(`/notes/${id}`).expect(204);

    await request(app.getHttpServer()).get(`/notes/${id}`).expect(404);
  });

  it("returns 404 when deleting an unknown note", async () => {
    await request(app.getHttpServer())
      .delete("/notes/00000000-0000-4000-8000-000000000000")
      .expect(404);
  });

  it("returns 400 when deleting with an invalid id", async () => {
    await request(app.getHttpServer()).delete("/notes/nope").expect(400);
  });

  it("returns 404 for an unknown note", async () => {
    await request(app.getHttpServer())
      .get("/notes/00000000-0000-4000-8000-000000000000")
      .expect(404);
  });

  it("returns 400 for an invalid id", async () => {
    await request(app.getHttpServer()).get("/notes/nope").expect(400);
  });

  it("returns 400 for a blank title", async () => {
    await request(app.getHttpServer())
      .post("/notes")
      .send({ title: "  " })
      .expect(400);
  });
});
