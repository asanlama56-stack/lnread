import { users, lessons, projects, githubResources, type User, type InsertUser, type Lesson, type Project, type InsertProject, type GithubResource, type InsertGithubResource } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth";

export interface IStorage extends IAuthStorage {
  // Users (from authStorage)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Lessons
  getLessons(): Promise<Lesson[]>;
  getLesson(id: number): Promise<Lesson | undefined>;

  // Projects
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: number): Promise<void>;

  // GitHub Resources
  getGithubResources(userId: string): Promise<GithubResource[]>;
  createGithubResource(resource: InsertGithubResource): Promise<GithubResource>;
}

export class DatabaseStorage implements IStorage {
  // Auth methods delegated to authStorage for consistency, or re-implemented if needed.
  // Since we are using the auth blueprint, we should use its storage mechanism or compatible one.
  // The blueprint provided `authStorage`. We can just use it or implement the interface.
  // To avoid conflicts, I'll re-implement using the same DB.

  async getUser(id: string): Promise<User | undefined> {
    return authStorage.getUser(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // This is not used by Replit Auth but might be useful
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Replit Auth handles creation, but this is here for interface compliance
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async upsertUser(user: any): Promise<User> {
      return authStorage.upsertUser(user);
  }

  // Lessons
  async getLessons(): Promise<Lesson[]> {
    return await db.select().from(lessons).orderBy(lessons.order);
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || undefined;
  }

  // Projects
  async getProjects(userId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.lastModified));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project> {
    const [updated] = await db
      .update(projects)
      .set({ ...updates, lastModified: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // GitHub Resources
  async getGithubResources(userId: string): Promise<GithubResource[]> {
    return await db.select().from(githubResources).where(eq(githubResources.userId, userId)).orderBy(desc(githubResources.addedAt));
  }

  async createGithubResource(resource: InsertGithubResource): Promise<GithubResource> {
    const [newResource] = await db.insert(githubResources).values(resource).returning();
    return newResource;
  }
}

export const storage = new DatabaseStorage();
