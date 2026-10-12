import { Module } from "@nestjs/common";

import { DbModule } from "../db/db.module.ts";
import { NotesController } from "./notes.controller.ts";
import { NotesService } from "./notes.service.ts";

@Module({
  imports: [DbModule],
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
