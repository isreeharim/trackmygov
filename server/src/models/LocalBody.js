import mongoose from 'mongoose';

const localBodySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Local body name is required'],
      trim: true,
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: [true, 'Local body must belong to a district'],
    },
    type: {
      type: String,
      enum: [
        'Municipal Corporation',
        'Municipality',
        'Town Panchayat',
        'Gram Panchayat',
        'Block Panchayat',
        'District Panchayat',
      ],
      required: [true, 'Local body type is required'],
    },
    population: { type: Number, min: 0, default: 0 },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

localBodySchema.index({ name: 1, district: 1 }, { unique: true });

const LocalBody = mongoose.model('LocalBody', localBodySchema);
export default LocalBody;
