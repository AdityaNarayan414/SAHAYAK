const http = require('http');

async function test() {
  // 1. Login
  const loginRes = await fetch('http://localhost:3001/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'std001@institution.edu', password: 'hashed_password_123' })
  });
  
  if (!loginRes.ok) {
    console.error('Login failed', await loginRes.text());
    return;
  }
  
  const token = await loginRes.text();
  console.log('Got token:', token.substring(0, 20) + '...');

  // 2. Chat
  const chatRes = await fetch('http://localhost:3001/assistant/chat', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ conversationId: 'test-conv-1', message: 'Hi' })
  });

  const chatBody = await chatRes.json();
  console.log('Chat response:', chatBody);
}

test();
