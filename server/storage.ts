import { db } from "./db";
import { resumes, type InsertResume, type Resume } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: number): Promise<Resume | undefined>;
  updateResume(id: number, fields: Partial<Resume>): Promise<Resume | undefined>;
  listResumes(): Promise<Resume[]>;
}

export class DatabaseStorage implements IStorage {
  async createResume(insertResume: InsertResume): Promise<Resume> {
    const [resume] = await db.insert(resumes).values(insertResume).returning();
    return resume;
  }

  async getResume(id: number): Promise<Resume | undefined> {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }

  async updateResume(id: number, fields: Partial<Resume>): Promise<Resume | undefined> {
    const [resume] = await db
      .update(resumes)
      .set(fields)
      .where(eq(resumes.id, id))
      .returning();
    return resume;
  }

  async listResumes(): Promise<Resume[]> {
    return db.select().from(resumes).orderBy(desc(resumes.createdAt));
  }
}

export const storage = new DatabaseStorage();
