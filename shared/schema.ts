import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth Models
export * from "./models/auth";

// Lessons/Examples
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // e.g., "Basics", "OOP", "Async"
  code: text("code").notNull(),
  language: text("language").notNull().default("python"), // python, javascript, kotlin
  difficulty: text("difficulty").notNull().default("beginner"), // beginner, intermediate, advanced
  order: integer("order").notNull().default(0),
});

// User Projects
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Linked to auth.users.id
  title: text("title").notNull(),
  code: text("code").notNull(),
  language: text("language").notNull().default("python"),
  lastModified: timestamp("last_modified").defaultNow(),
});

// GitHub Resources
export const githubResources = pgTable("github_resources", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  description: text("description"),
  addedAt: timestamp("added_at").defaultNow(),
});

// Schemas
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, lastModified: true });
export const insertGithubResourceSchema = createInsertSchema(githubResources).omit({ id: true, addedAt: true });

// Types
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type GithubResource = typeof githubResources.$inferSelect;
export type InsertGithubResource = z.infer<typeof insertGithubResourceSchema>;

export type CreateProjectRequest = InsertProject;
export type UpdateProjectRequest = Partial<InsertProject>;
