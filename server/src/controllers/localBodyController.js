import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import LocalBody from '../models/LocalBody.js';

/**
 * @route GET /api/local-bodies
 * @desc  List local bodies, optionally filtered by ?district=<id>
 * @access Public
 */
export const getLocalBodies = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.district) filter.district = req.query.district;
  const localBodies = await LocalBody.find(filter)
    .populate('district', 'name')
    .sort({ name: 1 });
  res.json({ success: true, count: localBodies.length, data: localBodies });
});

/**
 * @route GET /api/local-bodies/:id
 * @access Public
 */
export const getLocalBody = asyncHandler(async (req, res) => {
  const localBody = await LocalBody.findById(req.params.id).populate('district', 'name');
  if (!localBody) throw new ApiError(404, 'Local body not found');
  res.json({ success: true, data: localBody });
});

/**
 * @route POST /api/local-bodies
 * @access Admin
 */
export const createLocalBody = asyncHandler(async (req, res) => {
  const localBody = await LocalBody.create(req.body);
  res.status(201).json({ success: true, data: localBody });
});

/**
 * @route PUT /api/local-bodies/:id
 * @access Admin
 */
export const updateLocalBody = asyncHandler(async (req, res) => {
  const localBody = await LocalBody.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!localBody) throw new ApiError(404, 'Local body not found');
  res.json({ success: true, data: localBody });
});

/**
 * @route DELETE /api/local-bodies/:id
 * @access Admin
 */
export const deleteLocalBody = asyncHandler(async (req, res) => {
  const localBody = await LocalBody.findByIdAndDelete(req.params.id);
  if (!localBody) throw new ApiError(404, 'Local body not found');
  res.json({ success: true, message: 'Local body deleted' });
});
