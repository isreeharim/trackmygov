import asyncHandler from '../utils/asyncHandler.js';
import { parseInstructionWithAI } from '../utils/aiService.js';
import Country from '../models/Country.js';
import State from '../models/State.js';
import District from '../models/District.js';
import LocalBody from '../models/LocalBody.js';
import Representative from '../models/Representative.js';
import Department from '../models/Department.js';

// Map model names to mongoose model imports
const modelMapping = {
  Country,
  State,
  District,
  LocalBody,
  Representative,
  Department
};

/**
 * Helper to dynamically query parent objects to resolve reference IDs.
 */
const resolveParentId = async (parentSearch) => {
  const { model, name } = parentSearch;
  const ModelClass = modelMapping[model];
  if (!ModelClass) return null;
  
  // Case-insensitive name match
  const parent = await ModelClass.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  return parent ? parent : null;
};

/**
 * @route POST /api/admin/ai-assistant
 * @desc  Process natural language commands using AI and execute CRUD actions in the DB.
 * @access Admin
 */
export const executeAICommand = asyncHandler(async (req, res) => {
  const { prompt, model: aiModel } = req.body;
  if (!prompt) {
    return res.status(400).json({ success: false, message: 'Prompt is required.' });
  }

  // 1. Get structured instructions from AI
  const actions = await parseInstructionWithAI(prompt, aiModel);
  const log = [];

  // 2. Process actions sequentially
  for (const item of actions) {
    const { action, model, query, data, parentSearch } = item;
    const ModelClass = modelMapping[model];

    if (!ModelClass) {
      log.push({ success: false, message: `Model '${model}' not supported.` });
      continue;
    }

    try {
      if (action === 'CREATE') {
        const payload = { ...data };

        // Resolve parent references if specified
        if (parentSearch) {
          const parentDoc = await resolveParentId(parentSearch);
          if (!parentDoc) {
            log.push({
              success: false,
              message: `Could not find parent ${parentSearch.model} with name '${parentSearch.name}'`
            });
            continue;
          }

          // Assign correct reference ID based on schema
          if (model === 'State') {
            payload.country = parentDoc._id;
          } else if (model === 'District') {
            payload.state = parentDoc._id;
          } else if (model === 'LocalBody') {
            payload.district = parentDoc._id;
          } else if (model === 'Representative' || model === 'Department') {
            const parentKey = parentSearch.model.charAt(0).toLowerCase() + parentSearch.model.slice(1);
            payload[parentKey] = parentDoc._id;
            payload.level = parentKey; // e.g. state, district, localBody
            
            // Also recursively assign higher parents if they exist in the parent doc
            if (parentDoc.country) payload.country = parentDoc.country;
            if (parentDoc.state) payload.state = parentDoc.state;
            if (parentDoc.district) payload.district = parentDoc.district;
          }
        }

        const newDoc = await ModelClass.create(payload);
        log.push({
          success: true,
          action: 'CREATE',
          message: `Created new ${model} '${newDoc.name || newDoc._id}'`
        });

      } else if (action === 'UPDATE') {
        if (!query) {
          log.push({ success: false, message: 'Update action requires a query parameter.' });
          continue;
        }

        // Build regex query for case-insensitivity
        const searchCriteria = {};
        if (query.name) searchCriteria.name = { $regex: new RegExp(`^${query.name}$`, 'i') };
        if (query.email) searchCriteria.email = query.email.toLowerCase();

        const doc = await ModelClass.findOne(searchCriteria);
        if (!doc) {
          log.push({
            success: false,
            message: `Could not find ${model} matching criteria: ${JSON.stringify(query)}`
          });
          continue;
        }

        // Apply fields
        Object.assign(doc, data);
        await doc.save();

        log.push({
          success: true,
          action: 'UPDATE',
          message: `Updated ${model} '${doc.name}'`
        });

      } else if (action === 'DELETE') {
        if (!query) {
          log.push({ success: false, message: 'Delete action requires a query parameter.' });
          continue;
        }

        const searchCriteria = {};
        if (query.name) searchCriteria.name = { $regex: new RegExp(`^${query.name}$`, 'i') };
        if (query.email) searchCriteria.email = query.email.toLowerCase();

        const doc = await ModelClass.findOne(searchCriteria);
        if (!doc) {
          log.push({
            success: false,
            message: `Could not find ${model} to delete matching criteria: ${JSON.stringify(query)}`
          });
          continue;
        }

        await ModelClass.deleteOne({ _id: doc._id });
        log.push({
          success: true,
          action: 'DELETE',
          message: `Deleted ${model} '${doc.name}'`
        });
      }
    } catch (err) {
      log.push({
        success: false,
        message: `Failed execution on ${model}: ${err.message}`
      });
    }
  }

  res.json({
    success: true,
    message: 'AI Command execution completed.',
    actionsPlanned: actions.length,
    executionLog: log
  });
});
