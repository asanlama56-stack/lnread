import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { chatWithCerebras } from "./ai";
import { fetchGithubContent } from "./github";
import { db } from "./db";
import { lessons } from "@shared/schema";

async function seedLessons() {
  const existing = await storage.getLessons();
  if (existing.length === 0) {
    await db.insert(lessons).values([
      {
        title: "Hello World",
        description: "Your first Python program.",
        category: "Basics",
        code: "print('Hello, World!')",
        language: "python",
        difficulty: "beginner",
        order: 1,
      },
      {
        title: "Variables",
        description: "Learn how to store data.",
        category: "Basics",
        code: "name = 'Alice'\nage = 30\nprint(f'{name} is {age} years old.')",
        language: "python",
        difficulty: "beginner",
        order: 2,
      },
      {
        title: "Loops",
        description: "Repeating actions.",
        category: "Control Flow",
        code: "for i in range(5):\n    print(f'Count: {i}')",
        language: "python",
        difficulty: "beginner",
        order: 3,
      },
      {
        title: "Functions",
        description: "Reusable code blocks.",
        category: "Functions",
        code: "def greet(name):\n    return f'Hello, {name}!'\n\nprint(greet('Bob'))",
        language: "python",
        difficulty: "intermediate",
        order: 4,
      }
    ]);
    console.log("Seeded lessons.");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Lessons
  app.get(api.lessons.list.path, async (req, res) => {
    const result = await storage.getLessons();
    res.json(result);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const result = await storage.getLesson(Number(req.params.id));
    if (!result) return res.status(404).json({ message: "Lesson not found" });
    res.json(result);
  });

  // Projects
  app.get(api.projects.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const result = await storage.getProjects(userId);
    res.json(result);
  });

  app.post(api.projects.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.projects.create.input.parse({ ...req.body, userId });
      const result = await storage.createProject(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.projects.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const projectId = Number(req.params.id);
    const existing = await storage.getProject(projectId);
    if (!existing || existing.userId !== userId) return res.status(404).json({ message: "Project not found" });

    try {
      const input = api.projects.update.input.parse(req.body);
      const result = await storage.updateProject(projectId, input);
      res.json(result);
    } catch (err) {
        if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
        res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.projects.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const projectId = Number(req.params.id);
    const existing = await storage.getProject(projectId);
    if (!existing || existing.userId !== userId) return res.status(404).json({ message: "Project not found" });

    await storage.deleteProject(projectId);
    res.status(204).send();
  });

  // GitHub
  app.get(api.github.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    const result = await storage.getGithubResources(userId);
    res.json(result);
  });

  app.post(api.github.add.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.github.add.input.parse({ ...req.body, userId });
      const result = await storage.createGithubResource(input);
      res.status(201).json(result);
    } catch (err) {
        if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
        res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.github.fetch.path, async (req, res) => {
    try {
      const { url } = req.body;
      const content = await fetchGithubContent(url);
      res.json({ content });
    } catch (err) {
      res.status(400).json({ message: "Failed to fetch GitHub content" });
    }
  });

  // AI
  app.post(api.ai.chat.path, async (req, res) => {
    try {
      const { message, context } = req.body;
      const response = await chatWithCerebras(message, context);
      res.json({ response });
    } catch (err) {
      res.status(500).json({ message: "AI Error" });
    }
  });

  // Seed Data
  seedLessons();

  return httpServer;
}
