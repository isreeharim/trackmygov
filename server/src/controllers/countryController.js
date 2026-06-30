import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Country from '../models/Country.js';
import State from '../models/State.js';

/**
 * @route GET /api/countries
 * @access Public
 */
export const getCountries = asyncHandler(async (req, res) => {
  const countries = await Country.find().sort({ name: 1 });
  res.json({ success: true, count: countries.length, data: countries });
});

/**
 * @route GET /api/countries/:id
 * @access Public
 */
export const getCountry = asyncHandler(async (req, res) => {
  const country = await Country.findById(req.params.id);
  if (!country) throw new ApiError(404, 'Country not found');
  res.json({ success: true, data: country });
});

/**
 * @route GET /api/countries/:id/states
 * @desc  List all states belonging to a country
 * @access Public
 */
export const getCountryStates = asyncHandler(async (req, res) => {
  const states = await State.find({ country: req.params.id }).sort({ name: 1 });
  res.json({ success: true, count: states.length, data: states });
});

/**
 * @route POST /api/countries
 * @access Admin
 */
export const createCountry = asyncHandler(async (req, res) => {
  const country = await Country.create(req.body);
  res.status(201).json({ success: true, data: country });
});

/**
 * @route PUT /api/countries/:id
 * @access Admin
 */
export const updateCountry = asyncHandler(async (req, res) => {
  const country = await Country.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!country) throw new ApiError(404, 'Country not found');
  res.json({ success: true, data: country });
});

/**
 * @route DELETE /api/countries/:id
 * @access Admin
 */
export const deleteCountry = asyncHandler(async (req, res) => {
  const country = await Country.findByIdAndDelete(req.params.id);
  if (!country) throw new ApiError(404, 'Country not found');
  res.json({ success: true, message: 'Country deleted' });
});
