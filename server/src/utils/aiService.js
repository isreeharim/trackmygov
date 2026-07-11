import 'dotenv/config';

// OpenRouter configuration
const apiKey = process.env.OPENROUTER_API_KEY;
const modelName = 'nvidia/nemotron-3-ultra-550b-a55b:free';

/**
 * Translates natural language requests into structured DB operations.
 * Uses OpenRouter's OpenAI-compatible JSON mode endpoint.
 * @param {string} promptText - The user instruction
 * @returns {Promise<Array>} - List of structured actions to execute
 */
export const parseInstructionWithAI = async (promptText, aiModel = 'nvidia/nemotron-3-ultra-550b-a55b:free') => {
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY environment variable is not defined or configured.');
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

  const requestBody = {
    model: aiModel,
    messages: [
      { role: 'system', content: systemInstructions },
      { role: 'user', content: promptText }
    ],
    temperature: 0.1
  };

  // Only request JSON response format if not using tencent/hy3:free
  if (aiModel !== 'tencent/hy3:free') {
    requestBody.response_format = {
      type: 'json_object'
    };
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://trackmygov.sreeharim.site',
      'X-Title': 'TrackMyGov'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${errorText}`);
  }

  const result = await response.json();
  const content = result.choices[0].message.content;
  
  // Extract JSON if model wraps it in markdown code blocks
  const jsonMatch = content.match(/```json?\s*([\s\S]*?)\s*```/i);
  const jsonText = jsonMatch ? jsonMatch[1] : content;
  
  const parsed = JSON.parse(jsonText.trim());
  return parsed.actions;
};
