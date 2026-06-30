import mongoose from 'mongoose';

const stateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'State name is required'],
      trim: true,
    },
    country: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
      required: [true, 'State must belong to a country'],
    },
    capital: { type: String, trim: true, default: '' },
    type: {
      type: String,
      enum: ['State', 'Union Territory'],
      default: 'State',
    },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// A state name should be unique within its country.
stateSchema.index({ name: 1, country: 1 }, { unique: true });

const State = mongoose.model('State', stateSchema);
export default State;
