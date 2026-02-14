
import { GoogleGenAI, Type } from "@google/genai";
import { Task, TaskCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateNewTasks = async (): Promise<Task[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generate 5 diverse micro-tasks for a mobile earning app. Tasks should be small, solvable in text, and engaging.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            reward: { type: Type.NUMBER },
            category: { type: Type.STRING },
            type: { type: Type.STRING },
            difficulty: { type: Type.STRING }
          },
          required: ["id", "title", "description", "reward", "category", "type", "difficulty"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse tasks", e);
    return [];
  }
};

export const verifyTaskSubmission = async (task: Task, submission: string): Promise<{ success: boolean; feedback: string }> => {
  const prompt = `Task Title: ${task.title}\nTask Description: ${task.description}\nUser Submission: ${submission}\n\nAct as a strict but fair task validator. Determine if the user's submission genuinely completes the task. Return JSON with 'success' (boolean) and 'feedback' (string).`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          success: { type: Type.BOOLEAN },
          feedback: { type: Type.STRING }
        },
        required: ["success", "feedback"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { success: false, feedback: "Error verifying submission." };
  }
};
