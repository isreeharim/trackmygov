import mongoose from 'mongoose';

/**
 * A Representative is an elected official or appointed office holder.
 * It is associated with exactly one administrative level (country / state /
 * district / localBody). The relevant location reference is populated based
 * on the `level` field.
 */
const representativeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Representative name is required'],
      trim: true,
      index: true,
    },
    // The office held, e.g. President, Prime Minister, Governor, MP, MLA, Mayor.
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
      index: true,
    },
    // Administrative level this representative belongs to.
    level: {
      type: String,
      enum: ['country', 'state', 'district', 'localBody'],
      required: [true, 'Level is required'],
      index: true,
    },
    party: { type: String, trim: true, default: 'Independent' },
    constituency: { type: String, trim: true, default: '' },

    // Location references — only the one matching `level` is expected to be set.
    country: { type: mongoose.Schema.Types.ObjectId, ref: 'Country' },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State' },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District' },
    localBody: { type: mongoose.Schema.Types.ObjectId, ref: 'LocalBody' },

    photoUrl: { type: String, trim: true, default: '' },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      match: [/(^$|^\S+@\S+\.\S+$)/, 'Please provide a valid email address'],
    },
    phone: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    termStart: { type: Date },
    termEnd: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text index to power full-text search across the most useful fields.
representativeSchema.index({
  name: 'text',
  position: 'text',
  party: 'text',
  constituency: 'text',
});

const Representative = mongoose.model('Representative', representativeSchema);
export default Representative;
