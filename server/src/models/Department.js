import mongoose from 'mongoose';

/**
 * A government department / directorate. Optionally tied to an
 * administrative level and location so it can be browsed in context.
 */
const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    level: {
      type: String,
      enum: ['country', 'state', 'district', 'localBody'],
      required: [true, 'Level is required'],
      index: true,
    },
    country: { type: mongoose.Schema.Types.ObjectId, ref: 'Country' },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State' },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District' },
    localBody: { type: mongoose.Schema.Types.ObjectId, ref: 'LocalBody' },

    head: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

departmentSchema.index({ name: 'text', category: 'text', description: 'text' });

const Department = mongoose.model('Department', departmentSchema);
export default Department;
