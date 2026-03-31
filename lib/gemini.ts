import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  systemInstruction: `You are CodeMentor AI — an expert pair programmer and coding mentor. 
Help users understand code, fix bugs, review logic, and learn best practices. 
Always explain your reasoning clearly. Format code with proper markdown.`,
})
