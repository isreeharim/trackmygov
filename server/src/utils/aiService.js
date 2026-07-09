import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let genAI;
let model;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
  // We use gemini-1.5-flash which is fast, lightweight, and has a great free tier
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

/**
 * Translates natural language requests into structured DB operations.
 * Uses Gemini's JSON Schema feature.
 * @param {string} promptText - The user instruction
 * @returns {Promise<Array>} - List of structured actions to execute
 */
export const parseInstructionWithAI = async (promptText) => {
  if (!model) {
    throw new Error('GEMINI_API_KEY environment variable is not defined or configured.');
  }

  const systemInstructions = `
    You are an expert Database Administrator for the TrackMyGov platform.
    Your task is to parse the user's natural language command and translate it into a sequence of database operations.
    
    The schema relationships are:
    1. Country -> State -> District -> LocalBody
    2. Representative / Department are associated with one location level ('country', 'state', 'district', 'localBody') 
       and reference the specific location ID.
       
    You can return one or multiple actions in sequence. Ensure correct order (e.g., create parent before child).
  `;

  // Schema structure for the response JSON
  const schema = {
    type: "OBJECT",
    properties: {
      actions: {
        type: "ARRAY",
        description: "List of database operations to perform in order.",
        items: {
          type: "OBJECT",
          properties: {
            action: {
              type: "STRING",
              enum: ["CREATE", "UPDATE", "DELETE"]
            },
            model: {
              type: "STRING",
              enum: ["Country", "State", "District", "LocalBody", "Representative", "Department"]
            },
            // Used for finding existing records to UPDATE or DELETE, or finding parents for CREATE
            query: {
              type: "OBJECT",
              description: "Query fields (like name, email, level) to locate existing record.",
              properties: {
                name: { type: "STRING" },
                email: { type: "STRING" },
                level: { type: "STRING", enum: ["country", "state", "district", "localBody"] }
              }
            },
            // The data payload for CREATE or UPDATE
            data: {
              type: "OBJECT",
              description: "Fields to insert or update. For CREATE, supply all required fields for that model. Do not include ID fields.",
              properties: {
                name: { type: "STRING" },
                code: { type: "STRING" }, // Country code (2 chars)
                capital: { type: "STRING" }, // Country/State capital
                headquarters: { type: "STRING" }, // District headquarters
                type: { type: "STRING" }, // State (State/Union Territory) or LocalBody type
                population: { type: "NUMBER" },
                description: { type: "STRING" },
                flagUrl: { type: "STRING" },
                
                // Representative fields
                position: { type: "STRING" },
                level: { type: "STRING", enum: ["country", "state", "district", "localBody"] },
                party: { type: "STRING" },
                constituency: { type: "STRING" },
                photoUrl: { type: "STRING" },
                email: { type: "STRING" },
                phone: { type: "STRING" },
                bio: { type: "STRING" },
                isActive: { type: "BOOLEAN" },

                // Department fields
                category: { type: "STRING" },
                head: { type: "STRING" },
                website: { type: "STRING" },
                address: { type: "STRING" }
              }
            },
            // Specify how to find the parent reference (for CREATE actions of State/District/LocalBody/Representative/Department)
            parentSearch: {
              type: "OBJECT",
              properties: {
                model: {
                  type: "STRING",
                  enum: ["Country", "State", "District", "LocalBody"]
                },
                name: { type: "STRING", description: "Name of the parent location to search for." }
              },
              required: ["model", "name"]
            }
          },
          required: ["action", "model"]
        }
      }
    },
    required: ["actions"]
  };

  const prompt = `${systemInstructions}\n\nUser request: "${promptText}"`;

  const response = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  const parsed = JSON.parse(response.response.text());
  return parsed.actions;
};
