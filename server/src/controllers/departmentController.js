import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Department from '../models/Department.js';

const withLocations = (query) =>
  query
    .populate('country', 'name code')
    .populate('state', 'name')
    .populate('district', 'name')
    .populate('localBody', 'name type');

/**
 * @route GET /api/departments
 * @desc  List/search departments with filtering.
 *        Query params: q, level, category,
 *                      country, state, district, localBody
 * @access Public
 */
export const getDepartments = asyncHandler(async (req, res) => {
  const { q, level, category, country, state, district, localBody } = req.query;

  const filter = {};
  if (level) filter.level = level;
  if (category) filter.category = new RegExp(category, 'i');
  if (country) filter.country = country;
  if (state) filter.state = state;
  if (district) filter.district = district;
  if (localBody) filter.localBody = localBody;

  if (q) {
    filter.$or = [
      { name: new RegExp(q, 'i') },
      { category: new RegExp(q, 'i') },
      { description: new RegExp(q, 'i') },
      { head: new RegExp(q, 'i') },
    ];
  }

  const departments = await withLocations(Department.find(filter)).sort({ name: 1 });
  res.json({ success: true, count: departments.length, data: departments });
});

/**
 * @route GET /api/departments/:id
 * @access Public
 */
export const getDepartment = asyncHandler(async (req, res) => {
  const dept = await withLocations(Department.findById(req.params.id));
  if (!dept) throw new ApiError(404, 'Department not found');
  res.json({ success: true, data: dept });
});

/**
 * @route POST /api/departments
 * @access Admin
 */
export const createDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.create(req.body);
  res.status(201).json({ success: true, data: dept });
});

/**
 * @route PUT /api/departments/:id
 * @access Admin
 */
export const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!dept) throw new ApiError(404, 'Department not found');
  res.json({ success: true, data: dept });
});

/**
 * @route DELETE /api/departments/:id
 * @access Admin
 */
export const deleteDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndDelete(req.params.id);
  if (!dept) throw new ApiError(404, 'Department not found');
  res.json({ success: true, message: 'Department deleted' });
});
