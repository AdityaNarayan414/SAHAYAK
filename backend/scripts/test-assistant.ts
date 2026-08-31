

async function main() {
  console.log("1. Logging in as STD074...");
  const loginRes = await fetch('http://localhost:3001/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instId: 'STD074', passwordHash: 'hashed_password_123' })
  });

  if (!loginRes.ok) {
    console.error("Login failed:", await loginRes.text());
    return;
  }

  const { accessToken } = await loginRes.json() as any;
  console.log("Token obtained.");

  console.log("2. Sending test message to AI Assistant: 'Hi'");
  const chatRes = await fetch('http://localhost:3001/assistant/chat', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      conversationId: `test-${Date.now()}`,
      message: 'Hi'
    })
  });

  const chatData = await chatRes.json();
  console.log("AI Response:", JSON.stringify(chatData, null, 2));
}

main().catch(console.error);
