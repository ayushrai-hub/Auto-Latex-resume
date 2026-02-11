import { z } from "zod";
import { insertResumeSchema, resumes } from "./schema";

export const api = {
  resumes: {
    create: {
      method: "POST" as const,
      path: "/api/resumes" as const,
      input: insertResumeSchema,
      responses: {
        201: z.custom<typeof resumes.$inferSelect>(),
        500: z.object({ message: z.string() }),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/resumes/:id" as const,
      responses: {
        200: z.custom<typeof resumes.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/resumes" as const,
      responses: {
        200: z.array(z.custom<typeof resumes.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
