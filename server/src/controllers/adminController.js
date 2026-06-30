import asyncHandler from '../utils/asyncHandler.js';
import User from '../models/User.js';
import Country from '../models/Country.js';
import State from '../models/State.js';
import District from '../models/District.js';
import LocalBody from '../models/LocalBody.js';
import Representative from '../models/Representative.js';
import Department from '../models/Department.js';
import Bookmark from '../models/Bookmark.js';

/**
 * @route GET /api/admin/stats
 * @desc  Aggregate dashboard statistics for the admin panel
 * @access Admin
 */
export const getStats = asyncHandler(async (req, res) => {
  const [
    users,
    countries,
    states,
    districts,
    localBodies,
    representatives,
    departments,
    bookmarks,
    repsByLevel,
    recentRepresentatives,
  ] = await Promise.all([
    User.countDocuments(),
    Country.countDocuments(),
    State.countDocuments(),
    District.countDocuments(),
    LocalBody.countDocuments(),
    Representative.countDocuments(),
    Department.countDocuments(),
    Bookmark.countDocuments(),
    Representative.aggregate([{ $group: { _id: '$level', count: { $sum: 1 } } }]),
    Representative.find().sort({ createdAt: -1 }).limit(5).select('name position level createdAt'),
  ]);

  // Normalise level breakdown into a predictable object.
  const levelBreakdown = { country: 0, state: 0, district: 0, localBody: 0 };
  repsByLevel.forEach((row) => {
    if (row._id in levelBreakdown) levelBreakdown[row._id] = row.count;
  });

  res.json({
    success: true,
    data: {
      totals: {
        users,
        countries,
        states,
        districts,
        localBodies,
        representatives,
        departments,
        bookmarks,
      },
      representativesByLevel: levelBreakdown,
      recentRepresentatives,
    },
  });
});

/**
 * @route GET /api/admin/users
 * @desc  List all users (admin only)
 * @access Admin
 */
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});
