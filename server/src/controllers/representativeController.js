import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Representative from '../models/Representative.js';

// Populate all possible location references in one go.
const withLocations = (query) =>
  query
    .populate('country', 'name code')
    .populate('state', 'name')
    .populate('district', 'name')
    .populate('localBody', 'name type');

/**
 * @route GET /api/representatives
 * @desc  List/search representatives with filtering and pagination.
 *        Query params: q, level, position, party,
 *                      country, state, district, localBody,
 *                      page, limit
 * @access Public
 */
export const getRepresentatives = asyncHandler(async (req, res) => {
  const {
    q,
    level,
    position,
    party,
    country,
    state,
    district,
    localBody,
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (level) filter.level = level;
  if (position) filter.position = new RegExp(position, 'i');
  if (party) filter.party = new RegExp(party, 'i');
  if (country) filter.country = country;
  if (state) filter.state = state;
  if (district) filter.district = district;
  if (localBody) filter.localBody = localBody;

  // Free-text search across name / position / party / constituency.
  if (q) {
    filter.$or = [
      { name: new RegExp(q, 'i') },
      { position: new RegExp(q, 'i') },
      { party: new RegExp(q, 'i') },
      { constituency: new RegExp(q, 'i') },
    ];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    withLocations(Representative.find(filter))
      .sort({ name: 1 })
      .skip(skip)
      .limit(limitNum),
    Representative.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: data.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data,
  });
});

/**
 * @route GET /api/representatives/:id
 * @access Public
 */
export const getRepresentative = asyncHandler(async (req, res) => {
  const rep = await withLocations(Representative.findById(req.params.id));
  if (!rep) throw new ApiError(404, 'Representative not found');
  res.json({ success: true, data: rep });
});

/**
 * @route POST /api/representatives
 * @access Admin
 */
export const createRepresentative = asyncHandler(async (req, res) => {
  const rep = await Representative.create(req.body);
  res.status(201).json({ success: true, data: rep });
});

/**
 * @route PUT /api/representatives/:id
 * @access Admin
 */
export const updateRepresentative = asyncHandler(async (req, res) => {
  const rep = await Representative.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!rep) throw new ApiError(404, 'Representative not found');
  res.json({ success: true, data: rep });
});

/**
 * @route DELETE /api/representatives/:id
 * @access Admin
 */
export const deleteRepresentative = asyncHandler(async (req, res) => {
  const rep = await Representative.findByIdAndDelete(req.params.id);
  if (!rep) throw new ApiError(404, 'Representative not found');
  res.json({ success: true, message: 'Representative deleted' });
});
