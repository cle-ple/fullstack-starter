import { type CreateNote, type Note, noteSchema } from "@app/contracts";
import { Injectable, Logger, NotFoundException } from "@nestjs/common";

import { DatabaseService } from "../db/database.service.ts";

interface NoteRow {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
}

const COLUMNS = `id, title, content, created_at as "createdAt"`;

function toNote(row: NoteRow): Note {
  return noteSchema.parse({ ...row, createdAt: row.createdAt.toISOString() });
}

@Injectable()
export class NotesService {
  private readonly logger = new Logger(NotesService.name);

  constructor(private readonly db: DatabaseService) {}

  async create({ title, content }: CreateNote): Promise<Note> {
    const { rows } = await this.db.query<NoteRow>(
      `insert into notes (title, content) values ($1, $2) returning ${COLUMNS}`,
      [title, content],
    );
    const [row] = rows;
    if (!row) {
      throw new Error("Insert did not return a row");
    }
    this.logger.log({ noteId: row.id }, "Note created");
    return toNote(row);
  }

  async list(): Promise<Note[]> {
    const { rows } = await this.db.query<NoteRow>(
      `select ${COLUMNS} from notes order by created_at desc`,
    );
    return rows.map(toNote);
  }

  async findOne(id: string): Promise<Note> {
    const { rows } = await this.db.query<NoteRow>(
      `select ${COLUMNS} from notes where id = $1`,
      [id],
    );
    const [row] = rows;
    if (!row) {
      throw new NotFoundException(`Note ${id} not found`);
    }
    return toNote(row);
  }

  async remove(id: string): Promise<void> {
    const { rowCount } = await this.db.query(
      "delete from notes where id = $1",
      [id],
    );
    if (!rowCount) {
      throw new NotFoundException(`Note ${id} not found`);
    }
    this.logger.log({ noteId: id }, "Note deleted");
  }
}
