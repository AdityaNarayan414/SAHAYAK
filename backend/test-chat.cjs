const http = require('http');

async function test() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:3001/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instId: 'STD001', passwordHash: 'hashed_password_123' })
    });
    
    if (!loginRes.ok) {
      console.error('Login failed', await loginRes.text());
      return;
    }
    
    const body = await loginRes.json();
    const token = body.accessToken;
    console.log('Got token:', token.substring(0, 20) + '...');

    const runTest = async (id, msg) => {
      console.log(`\n--- Test: '${msg}' ---`);
      const res = await fetch('http://localhost:3001/assistant/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ conversationId: id, message: msg })
      });
      console.log(await res.text());
    };

    await runTest('test-1', 'Hi');
    await runTest('test-2', 'bonafide');
    await runTest('test-3', 'What documents are required for a bonafide certificate?');

  } catch (e) {
    console.error("Test script error", e);
  }
}

test();
