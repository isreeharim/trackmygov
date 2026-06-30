import mongoose from 'mongoose';

const countrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Country name is required'],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Country code is required'],
      uppercase: true,
      trim: true,
      maxlength: [3, 'Country code cannot exceed 3 characters'],
    },
    capital: { type: String, trim: true, default: '' },
    flagUrl: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const Country = mongoose.model('Country', countrySchema);
export default Country;
