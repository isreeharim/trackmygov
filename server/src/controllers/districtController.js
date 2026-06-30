import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import District from '../models/District.js';
import LocalBody from '../models/LocalBody.js';

/**
 * @route GET /api/districts
 * @desc  List districts, optionally filtered by ?state=<id>
 * @access Public
 */
export const getDistricts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.state) filter.state = req.query.state;
  const districts = await District.find(filter)
    .populate({ path: 'state', select: 'name country', populate: { path: 'country', select: 'name' } })
    .sort({ name: 1 });
  res.json({ success: true, count: districts.length, data: districts });
});

/**
 * @route GET /api/districts/:id
 * @access Public
 */
export const getDistrict = asyncHandler(async (req, res) => {
  const district = await District.findById(req.params.id).populate('state', 'name');
  if (!district) throw new ApiError(404, 'District not found');
  res.json({ success: true, data: district });
});

/**
 * @route GET /api/districts/:id/local-bodies
 * @access Public
 */
export const getDistrictLocalBodies = asyncHandler(async (req, res) => {
  const localBodies = await LocalBody.find({ district: req.params.id }).sort({ name: 1 });
  res.json({ success: true, count: localBodies.length, data: localBodies });
});

/**
 * @route POST /api/districts
 * @access Admin
 */
export const createDistrict = asyncHandler(async (req, res) => {
  const district = await District.create(req.body);
  res.status(201).json({ success: true, data: district });
});

/**
 * @route PUT /api/districts/:id
 * @access Admin
 */
export const updateDistrict = asyncHandler(async (req, res) => {
  const district = await District.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!district) throw new ApiError(404, 'District not found');
  res.json({ success: true, data: district });
});

/**
 * @route DELETE /api/districts/:id
 * @access Admin
 */
export const deleteDistrict = asyncHandler(async (req, res) => {
  const district = await District.findByIdAndDelete(req.params.id);
  if (!district) throw new ApiError(404, 'District not found');
  res.json({ success: true, message: 'District deleted' });
});
