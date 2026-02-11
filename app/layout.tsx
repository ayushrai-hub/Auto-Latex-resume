import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Groq Chat App',
  description: 'Production-ready Groq API integration',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
