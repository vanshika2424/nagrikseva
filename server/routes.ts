import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { openai } from "./replit_integrations/image/client"; // Reusing openai client
import { insertReportSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Reports API
  app.get(api.reports.list.path, async (req, res) => {
    const reports = await storage.getReports();
    res.json(reports);
  });

  app.get(api.reports.get.path, async (req, res) => {
    const report = await storage.getReport(Number(req.params.id));
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.json(report);
  });

  app.post(api.reports.create.path, async (req, res) => {
    try {
      // Auto-assign userId if logged in
      const input = api.reports.create.input.parse(req.body);
      const user = req.user as any;
      
      const reportData = {
        ...input,
        userId: user?.claims?.sub || "anonymous",
      };

      const report = await storage.createReport(reportData);
      res.status(201).json(report);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.reports.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates = api.reports.update.input.parse(req.body);
      const report = await storage.updateReport(id, updates);
      res.json(report);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: 'Report not found' });
    }
  });

  // AI Analysis Route
  app.post(api.chat.analyze.path, async (req, res) => {
    try {
      const { message } = req.body;

      const prompt = `
        You are NagrikSeva, an AI civic issue assistant.
        Analyze the following user report about a civic issue: "${message}"

        1. Classify it into one of these categories: Waste, Water, Air, Transport, Energy, Other.
        2. Provide short, friendly guidance on what to do.
        3. Suggest the relevant authority (e.g., Municipal Corporation, Water Board, etc.).

        Return JSON format:
        {
          "category": "String",
          "guidance": "String",
          "authority": "String"
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      const result = JSON.parse(content || "{}");

      res.json(result);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ message: "Failed to analyze issue" });
    }
  });

  // Seed Data
  if (process.env.NODE_ENV !== 'production') {
    const existingReports = await storage.getReports();
    if (existingReports.length === 0) {
      console.log("Seeding database...");
      await storage.createReport({
        description: "Garbage pile up near Main Market",
        category: "Waste",
        location: "Main Market, Sector 4",
        authority: "Municipal Corporation",
        status: "Reported",
        userId: "system",
      });
      await storage.createReport({
        description: "Street light not working on 5th Avenue",
        category: "Energy",
        location: "5th Avenue",
        authority: "Electricity Board",
        status: "In Progress",
        userId: "system",
      });
    }
  }

  return httpServer;
}
