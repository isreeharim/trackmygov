import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Bookmark from '../models/Bookmark.js';
import Representative from '../models/Representative.js';

/**
 * @route GET /api/bookmarks
 * @desc  Get the current user's bookmarked representatives
 * @access Private
 */
export const getBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({
      path: 'representative',
      populate: [
        { path: 'country', select: 'name' },
        { path: 'state', select: 'name' },
        { path: 'district', select: 'name' },
        { path: 'localBody', select: 'name type' },
      ],
    })
    .sort({ createdAt: -1 });

  // Filter out bookmarks whose representative was deleted.
  const data = bookmarks.filter((b) => b.representative);
  res.json({ success: true, count: data.length, data });
});

/**
 * @route POST /api/bookmarks
 * @desc  Bookmark a representative
 * @access Private
 * @body  { representativeId }
 */
export const addBookmark = asyncHandler(async (req, res) => {
  const { representativeId } = req.body;

  const rep = await Representative.findById(representativeId);
  if (!rep) throw new ApiError(404, 'Representative not found');

  const existing = await Bookmark.findOne({
    user: req.user._id,
    representative: representativeId,
  });
  if (existing) {
    return res.status(200).json({ success: true, message: 'Already bookmarked', data: existing });
  }

  const bookmark = await Bookmark.create({
    user: req.user._id,
    representative: representativeId,
  });

  res.status(201).json({ success: true, message: 'Bookmark added', data: bookmark });
});

/**
 * @route DELETE /api/bookmarks/:representativeId
 * @desc  Remove a bookmark by representative id
 * @access Private
 */
export const removeBookmark = asyncHandler(async (req, res) => {
  const bookmark = await Bookmark.findOneAndDelete({
    user: req.user._id,
    representative: req.params.representativeId,
  });
  if (!bookmark) throw new ApiError(404, 'Bookmark not found');
  res.json({ success: true, message: 'Bookmark removed' });
});
