import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI
const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY || "dummy",
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // List resumes
  app.get(api.resumes.list.path, async (req, res) => {
    const resumes = await storage.listResumes();
    res.json(resumes);
  });

  // Get single resume
  app.get(api.resumes.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const resume = await storage.getResume(id);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json(resume);
  });

  // Create alignment request
  app.post(api.resumes.create.path, async (req, res) => {
    try {
      const input = api.resumes.create.input.parse(req.body);
      const resume = await storage.createResume(input);

      // Start processing in background
      processAlignment(resume.id, input.originalLatex, input.jobDescription).catch(err => {
        console.error("Background processing failed:", err);
        storage.updateResume(resume.id, { status: "failed", feedback: "Internal processing error" });
      });

      res.status(201).json(resume);
    } catch (err) {
      console.error("Error creating resume:", err);
      res.status(500).json({ message: "Failed to create resume alignment task" });
    }
  });

  return httpServer;
}

async function processAlignment(resumeId: number, latex: string, jd: string) {
  try {
    await storage.updateResume(resumeId, { status: "processing" });

    const prompt = `
      You are an expert LaTeX Resume Optimizer.
      
      Your task is to rewrite the resume content to better match the Job Description (JD).
      
      Constraints:
      1. PRESERVE the exact LaTeX structure, commands, and formatting. ONLY change the text content.
      2. Do NOT add markdown code blocks (like \`\`\`latex ... \`\`\`). Return ONLY the raw LaTeX code.
      3. Use strong action verbs and quantify achievements where possible.
      4. Highlight skills from the JD that are present in the user's experience.
      5. Provide a brief summary of changes as "Feedback".

      Here is the Job Description:
      ${jd}

      Here is the LaTeX Resume:
      ${latex}

      Output Format:
      Return a JSON object with this exact structure:
      {
        "alignedLatex": "...",
        "feedback": "..."
      }
    `;

    const model = "gemini-2.5-flash"; // Using flash for speed and reasonable reasoning
    const result = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error("Empty response from AI");
    }

    const output = JSON.parse(responseText);
    
    await storage.updateResume(resumeId, {
      alignedLatex: output.alignedLatex,
      feedback: output.feedback,
      status: "completed"
    });

  } catch (error) {
    console.error("Alignment processing error:", error);
    await storage.updateResume(resumeId, { 
      status: "failed",
      feedback: error instanceof Error ? error.message : "Unknown error during AI processing"
    });
  }
}
