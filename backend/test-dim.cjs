const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const resp = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: 'test'
  });
  console.log('gemini-embedding-001 dims:', resp.embeddings[0].values.length);
}
test().catch(console.error);
