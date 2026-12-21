import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Online test', 'Interview', 'Offer', 'Rejected'];

const schema = new mongoose.Schema({
  company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: [80, 'Company is too long (max 80)'] },
  role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: [80, 'Role is too long (max 80)'] },
  status: { type: String, enum: { values: STATUSES, message: 'Invalid status' }, default: 'Applied' },
  nextDate: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: [500, 'Notes are too long (max 500)'], default: '' },
}, { timestamps: true });

export default mongoose.model('Application', schema);
