import {
  type CreateNote,
  createNoteSchema,
  type Note,
  noteIdSchema,
} from "@app/contracts";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
} from "@nestjs/common";

import { NotesService } from "./notes.service.ts";

@Controller("notes")
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @HttpCode(201)
  create(@Body({ schema: createNoteSchema }) body: CreateNote): Promise<Note> {
    return this.notesService.create(body);
  }

  @Get()
  list(): Promise<Note[]> {
    return this.notesService.list();
  }

  @Get(":id")
  findOne(@Param("id", { schema: noteIdSchema }) id: string): Promise<Note> {
    return this.notesService.findOne(id);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", { schema: noteIdSchema }) id: string): Promise<void> {
    return this.notesService.remove(id);
  }
}
