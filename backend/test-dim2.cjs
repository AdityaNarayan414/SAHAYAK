const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const resp = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents: 'test',
    config: { outputDimensionality: 768 }
  });
  console.log('gemini-embedding-2 config dims:', resp.embeddings[0].values.length);
}
test().catch(console.error);
