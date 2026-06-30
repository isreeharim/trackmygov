import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import State from '../models/State.js';
import District from '../models/District.js';

/**
 * @route GET /api/states
 * @desc  List states, optionally filtered by ?country=<id>
 * @access Public
 */
export const getStates = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.country) filter.country = req.query.country;
  const states = await State.find(filter).populate('country', 'name code').sort({ name: 1 });
  res.json({ success: true, count: states.length, data: states });
});

/**
 * @route GET /api/states/:id
 * @access Public
 */
export const getState = asyncHandler(async (req, res) => {
  const state = await State.findById(req.params.id).populate('country', 'name code');
  if (!state) throw new ApiError(404, 'State not found');
  res.json({ success: true, data: state });
});

/**
 * @route GET /api/states/:id/districts
 * @access Public
 */
export const getStateDistricts = asyncHandler(async (req, res) => {
  const districts = await District.find({ state: req.params.id }).sort({ name: 1 });
  res.json({ success: true, count: districts.length, data: districts });
});

/**
 * @route POST /api/states
 * @access Admin
 */
export const createState = asyncHandler(async (req, res) => {
  const state = await State.create(req.body);
  res.status(201).json({ success: true, data: state });
});

/**
 * @route PUT /api/states/:id
 * @access Admin
 */
export const updateState = asyncHandler(async (req, res) => {
  const state = await State.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!state) throw new ApiError(404, 'State not found');
  res.json({ success: true, data: state });
});

/**
 * @route DELETE /api/states/:id
 * @access Admin
 */
export const deleteState = asyncHandler(async (req, res) => {
  const state = await State.findByIdAndDelete(req.params.id);
  if (!state) throw new ApiError(404, 'State not found');
  res.json({ success: true, message: 'State deleted' });
});
