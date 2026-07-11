import 'dotenv/config';

// DeepSeek API Key loads from environment variables
const apiKey = process.env.DEEPSEEK_API_KEY;

/**
 * Translates natural language requests into structured DB operations.
 * Uses DeepSeek's OpenAI-compatible JSON mode endpoint.
 * @param {string} promptText - The user instruction
 * @returns {Promise<Array>} - List of structured actions to execute
 */
export const parseInstructionWithAI = async (promptText) => {
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY environment variable is not defined or configured.');
  }

  const systemInstructions = `
    You are an expert Database Administrator for the TrackMyGov platform.
    Your task is to parse the user's natural language command and translate it into a sequence of database operations.
    
    The schema relationships are:
    1. Country -> State -> District -> LocalBody
    2. Representative / Department are associated with one location level ('country', 'state', 'district', 'localBody') 
       and reference the specific location ID.
       
    You can return one or multiple actions in sequence. Ensure correct order (e.g., create parent before child).

    You MUST respond with a valid JSON object matching this exact schema structure:
    {
      "actions": [
        {
          "action": "CREATE" | "UPDATE" | "DELETE",
          "model": "Country" | "State" | "District" | "LocalBody" | "Representative" | "Department",
          "query": { "name": "string", "email": "string", "level": "string" },
          "data": {
            "name": "string",
            "code": "string",
            "capital": "string",
            "headquarters": "string",
            "type": "string",
            "population": 0,
            "description": "string",
            "flagUrl": "string",
            "position": "string",
            "level": "country" | "state" | "district" | "localBody",
            "party": "string",
            "constituency": "string",
            "photoUrl": "string",
            "email": "string",
            "phone": "string",
            "bio": "string",
            "isActive": true,
            "category": "string",
            "head": "string",
            "website": "string",
            "address": "string"
          },
          "parentSearch": { "model": "Country" | "State" | "District" | "LocalBody", "name": "string" }
        }
      ]
    }
  `;

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemInstructions },
        { role: 'user', content: promptText }
      ],
      response_format: {
        type: 'json_object'
      },
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${errorText}`);
  }

  const result = await response.json();
  const content = result.choices[0].message.content;
  const parsed = JSON.parse(content);
  return parsed.actions;
};
