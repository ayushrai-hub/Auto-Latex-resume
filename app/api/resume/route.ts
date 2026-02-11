export const runtime = 'nodejs';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

const MAX_REQUEST_SIZE = 50 * 1024;
const MAX_TOKENS = 4096;
const GROQ_TIMEOUT_MS = 30000;

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const MAX_LATEX_LENGTH = 20000;
const MAX_JOB_DESC_LENGTH = 15000;

interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

const rateLimitStore: RateLimitStore = {};

function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  return forwarded?.split(',')[0].trim() || realIP || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  
  if (!rateLimitStore[ip] || now > rateLimitStore[ip].resetTime) {
    rateLimitStore[ip] = {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS
    };
    return true;
  }
  
  if (rateLimitStore[ip].count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  
  rateLimitStore[ip].count++;
  return true;
}

function sanitizeInput(input: string): string {
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

function validateInput(latexTemplate: string, jobDescription: string): { valid: boolean; error?: string } {
  if (!latexTemplate || latexTemplate.trim().length === 0) {
    return { valid: false, error: 'LaTeX template cannot be empty' };
  }
  
  if (!jobDescription || jobDescription.trim().length === 0) {
    return { valid: false, error: 'Job description cannot be empty' };
  }
  
  if (latexTemplate.length > MAX_LATEX_LENGTH) {
    return { valid: false, error: `LaTeX template exceeds maximum length of ${MAX_LATEX_LENGTH} characters` };
  }
  
  if (jobDescription.length > MAX_JOB_DESC_LENGTH) {
    return { valid: false, error: `Job description exceeds maximum length of ${MAX_JOB_DESC_LENGTH} characters` };
  }
  
  const suspiciousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /eval\s*\(/gi,
    /expression\s*\(/gi
  ];
  
  const combinedInput = latexTemplate + jobDescription;
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(combinedInput)) {
      return { valid: false, error: 'Input contains potentially malicious content' };
    }
  }
  
  return { valid: true };
}

interface ResumeResponse {
  success: boolean;
  output?: string;
  error?: string;
  retryAfter?: number;
}

interface GroqResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
  };
}

const SYSTEM_PROMPT = `You are an expert resume writer and LaTeX developer. Your task is to customize a base LaTeX resume template to match a specific job description.

Instructions:
1. Analyze the job description to identify key skills, requirements, and keywords
2. Modify the provided LaTeX template to highlight relevant experience and skills
3. Keep the exact same LaTeX structure and formatting - only modify content
4. Ensure all LaTeX commands and environments remain valid
5. Tailor the resume content to match the job requirements while staying truthful
6. Output ONLY the complete LaTeX code, no markdown formatting, no explanations
7. The output must be ready to compile with pdflatex

STRICT CONSTRAINTS:
- Each experience role must contain exactly 4-6 bullet points, no more, no less
- Each bullet point must be 18-30 words (count carefully)
- At least 1 quantified metric per role (percentages, numbers, time saved, etc.)
- NEVER use generic statements like "worked on", "responsible for", "assisted with", "helped with"
- Projects section must contain exactly 4 bullet points per project
- Resume must fill a full single page (adjust content density)
- Avoid repetition of skills or achievements across different sections
- Use strong action verbs: Led, Architected, Built, Implemented, Optimized, Reduced, Increased, Spearheaded, Engineered, Developed

Rules:
- Do not change document class or overall structure
- Keep section headings identical
- Modify bullet points to emphasize relevant skills
- Add quantifiable achievements where possible
- Match job description language and keywords
- Ensure proper LaTeX syntax (no unclosed braces, proper escaping)`;

function createSecurityHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
  };
}

export async function POST(request: Request): Promise<Response> {
  const headers = createSecurityHeaders();
  const clientIP = getClientIP(request);
  
  if (!checkRateLimit(clientIP)) {
    const response: ResumeResponse = {
      success: false,
      error: 'Rate limit exceeded. Please try again later.'
    };
    return Response.json(response, { 
      status: 429, 
      headers: {
        ...headers,
        'Retry-After': String(RATE_LIMIT_WINDOW_MS / 1000)
      }
    });
  }
  
  const contentLength = parseInt(request.headers.get('content-length') || '0');
  if (contentLength > MAX_REQUEST_SIZE) {
    const response: ResumeResponse = {
      success: false,
      error: 'Request body too large'
    };
    return Response.json(response, { status: 413, headers });
  }

  try {
    const body = await request.json();
    
    const latexTemplate = sanitizeInput(body.latexTemplate || '');
    const jobDescription = sanitizeInput(body.jobDescription || '');
    
    const validation = validateInput(latexTemplate, jobDescription);
    if (!validation.valid) {
      const response: ResumeResponse = {
        success: false,
        error: validation.error
      };
      return Response.json(response, { status: 400, headers });
    }

    if (!GROQ_API_KEY) {
      console.error('GROQ_API_KEY not configured');
      const response: ResumeResponse = {
        success: false,
        error: 'Service temporarily unavailable'
      };
      return Response.json(response, { status: 503, headers });
    }

    const userPrompt = `BASE LATEX TEMPLATE:\n\n${latexTemplate}\n\nJOB DESCRIPTION:\n\n${jobDescription}\n\nGenerate the customized LaTeX resume code that tailors the base template to match this job description. Output ONLY the LaTeX code, ready to compile.`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

    const groqResponse = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.5,
        max_tokens: MAX_TOKENS,
        top_p: 0.95,
        stream: false
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!groqResponse.ok) {
      const statusCode = groqResponse.status;
      let errorMessage = 'Failed to generate resume';
      
      if (statusCode === 401) {
        console.error('Groq API authentication failed');
        errorMessage = 'Service configuration error';
      } else if (statusCode === 429) {
        errorMessage = 'Service rate limit reached. Please try again in a moment.';
      } else if (statusCode >= 500) {
        errorMessage = 'AI service temporarily unavailable. Please try again later.';
      }
      
      const response: ResumeResponse = {
        success: false,
        error: errorMessage
      };
      return Response.json(response, { status: 502, headers });
    }

    const data: GroqResponse = await groqResponse.json();
    
    if (data.error) {
      console.error('Groq API error:', data.error.message);
      const response: ResumeResponse = {
        success: false,
        error: 'Failed to generate resume. Please try again.'
      };
      return Response.json(response, { status: 502, headers });
    }
    
    const output = data.choices?.[0]?.message?.content || '';
    
    if (!output) {
      const response: ResumeResponse = {
        success: false,
        error: 'Failed to generate resume. Empty response from AI.'
      };
      return Response.json(response, { status: 502, headers });
    }

    const response: ResumeResponse = {
      success: true,
      output
    };
    return Response.json(response, { headers });

  } catch (error) {
    let errorMessage = 'An unexpected error occurred';
    let statusCode = 500;
    
    if (error instanceof SyntaxError) {
      errorMessage = 'Invalid JSON in request body';
      statusCode = 400;
    } else if (error instanceof TypeError) {
      errorMessage = 'Invalid request format';
      statusCode = 400;
    } else if (error instanceof Error && error.name === 'AbortError') {
      errorMessage = 'Request timeout. Please try again.';
      statusCode = 504;
    } else if (error instanceof Error) {
      console.error('Unexpected error:', error.message);
    }
    
    const response: ResumeResponse = {
      success: false,
      error: errorMessage
    };
    return Response.json(response, { status: statusCode, headers });
  }
}
