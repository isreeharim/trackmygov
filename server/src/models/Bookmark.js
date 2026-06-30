import mongoose from 'mongoose';

/**
 * Links a user to a representative they have bookmarked/favorited.
 * The compound unique index prevents duplicate bookmarks.
 */
const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    representative: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Representative',
      required: true,
    },
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, representative: 1 }, { unique: true });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
export default Bookmark;
