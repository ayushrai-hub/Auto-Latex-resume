'use client';

import { useState } from 'react';

interface ChatResponse {
  success: boolean;
  output?: string;
  error?: string;
}

export default function ChatComponent() {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResponse('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      const data: ChatResponse = await res.json();

      if (!data.success) {
        setError(data.error || 'An error occurred');
      } else {
        setResponse(data.output || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleSubmit}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your message..."
          rows={4}
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          style={{
            marginTop: '0.5rem',
            padding: '0.5rem 1rem',
            cursor: loading || !message.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Loading...' : 'Send'}
        </button>
      </form>

      {error && (
        <div style={{ color: 'red', padding: '1rem', border: '1px solid red' }}>
          Error: {error}
        </div>
      )}

      {response && (
        <div style={{ padding: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}>
          <h3>Response:</h3>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
}
