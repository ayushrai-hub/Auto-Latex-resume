'use client';

import { useState } from 'react';

interface ResumeResponse {
  success: boolean;
  output?: string;
  error?: string;
}

const DEFAULT_LATEX_TEMPLATE = `% ======================================
% AI Resume – Automation Controlled Base
% ======================================

\\documentclass[11pt,a4paper]{article}

% ---------- Layout ----------
\\usepackage[margin=0.75in]{geometry}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage[hidelinks]{hyperref}
\\usepackage{array}
\\usepackage{xcolor}

\\pagestyle{empty}

% ---------- Section Styling ----------
\\titleformat{\\section}
  {\\large\\bfseries}
  {}
  {0pt}
  {}
  [\\titlerule]

\\titlespacing*{\\section}{0pt}{10pt}{6pt}

\\setlist[itemize]{
    leftmargin=*,
    itemsep=4pt,
    topsep=4pt
}

% Prevent ugly spacing
\\raggedbottom

\\begin{document}

% ======================================
% HEADER
% ======================================

\\begin{center}
    {\\LARGE\\bfseries {{NAME}}} \\\\[6pt]
    {{EMAIL}} \\;|\\;
    {{PHONE}} \\;|\\;
    \\href{{{GITHUB_URL}}}{GitHub} \\;|\\;
    \\href{{{LINKEDIN_URL}}}{LinkedIn} \\;|\\;
    \\href{{{PORTFOLIO_URL}}}{Portfolio}
\\end{center}

% ======================================
% SUMMARY (3–4 lines only)
% ======================================

\\section{Summary}
{{SUMMARY}}

% ======================================
% EXPERIENCE (4–6 bullets per role)
% ======================================

\\section{Experience}

\\textbf{{ROLE_1}} \\hfill {{DURATION_1}} \\\\
\\textit{{COMPANY_1}} \\\\
\\begin{itemize}
{{ROLE_1_BULLETS}}   % must contain 4–6 \\item lines
\\end{itemize}

\\vspace{6pt}

\\textbf{{ROLE_2}} \\hfill {{DURATION_2}} \\\\
\\textit{{COMPANY_2}} \\\\
\\begin{itemize}
{{ROLE_2_BULLETS}}
\\end{itemize}

% ======================================
% PROJECTS (Exactly 4 bullets each)
% ======================================

\\section{Projects}

\\textbf{{PROJECT_1_NAME}} \\hfill {{YEAR}} \\\\
\\textit{{PROJECT_1_LINK}} \\\\
\\begin{itemize}
{{PROJECT_1_BULLETS}}   % exactly 4 bullets
\\end{itemize}

\\vspace{6pt}

\\textbf{{PROJECT_2_NAME}} \\hfill {{YEAR}} \\\\
\\textit{{PROJECT_2_LINK}} \\\\
\\begin{itemize}
{{PROJECT_2_BULLETS}}
\\end{itemize}

% ======================================
% SKILLS (Dense formatting)
% ======================================

\\section{Technical Skills}

\\textbf{AI / ML:} {{AI_SKILLS}} \\\\\\[3pt]
\\textbf{Backend:} {{BACKEND_SKILLS}} \\\\\\[3pt]
\\textbf{Frontend:} {{FRONTEND_SKILLS}} \\\\\\[3pt]
\\textbf{Data / Infra:} {{DATA_SKILLS}} \\\\\\[3pt]
\\textbf{Tools:} {{TOOLS}}

% ======================================
% EDUCATION
% ======================================

\\section{Education}

\\textbf{{DEGREE}} \\hfill {{EDU_DURATION}} \\\\
{{INSTITUTE}} \\\\
{{GPA}}

\\end{document}`;

export default function ResumeCustomizer() {
  const [latexTemplate, setLatexTemplate] = useState(DEFAULT_LATEX_TEMPLATE);
  const [jobDescription, setJobDescription] = useState('');
  const [generatedLatex, setGeneratedLatex] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGeneratedLatex('');

    try {
      const res = await fetch('/api/resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ latexTemplate, jobDescription }),
      });

      const data: ResumeResponse = await res.json();

      if (!data.success) {
        setError(data.error || 'An error occurred');
      } else {
        setGeneratedLatex(data.output || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedLatex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedLatex], { type: 'text/x-tex' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customized-resume.tex';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setLatexTemplate(DEFAULT_LATEX_TEMPLATE);
    setJobDescription('');
    setGeneratedLatex('');
    setError('');
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>Resume Customizer</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        Paste your base LaTeX resume template and the job description to generate a tailored resume.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>
              Base LaTeX Template
            </label>
            <textarea
              value={latexTemplate}
              onChange={(e) => setLatexTemplate(e.target.value)}
              placeholder="Paste your LaTeX resume template here..."
              rows={25}
              style={{
                width: '100%',
                padding: '1rem',
                fontFamily: 'monospace',
                fontSize: '13px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>
              Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={12}
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '14px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={loading || !latexTemplate.trim() || !jobDescription.trim()}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: loading || !latexTemplate.trim() || !jobDescription.trim() ? '#ccc' : '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading || !latexTemplate.trim() || !jobDescription.trim() ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 500
              }}
            >
              {loading ? 'Generating...' : 'Generate Resume'}
            </button>
            <button
              type="button"
              onClick={handleClear}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#fff',
                color: '#333',
                border: '1px solid #ddd',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Reset
            </button>
          </div>
        </form>

        <div>
          {error && (
            <div style={{
              padding: '1rem',
              backgroundColor: '#ffebee',
              color: '#c62828',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              Error: {error}
            </div>
          )}

          {generatedLatex && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontWeight: 600 }}>Generated LaTeX</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={handleCopy}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: copied ? '#4caf50' : '#fff',
                      color: copied ? '#fff' : '#333',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#0070f3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    Download .tex
                  </button>
                </div>
              </div>
              <pre style={{
                backgroundColor: '#f5f5f5',
                padding: '1rem',
                borderRadius: '4px',
                overflow: 'auto',
                maxHeight: '600px',
                fontSize: '13px',
                border: '1px solid #ddd',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                <code>{generatedLatex}</code>
              </pre>
            </div>
          )}

          {!generatedLatex && !error && !loading && (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              color: '#666',
              backgroundColor: '#f9f9f9',
              borderRadius: '4px',
              border: '2px dashed #ddd'
            }}>
              Your customized LaTeX resume will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
