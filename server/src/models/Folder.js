import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Folder title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    icon: {
      type: String,
      default: '📘',
    },
    color: {
      type: String,
      default: 'indigo',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

folderSchema.index({ order: 1, createdAt: 1 });

const Folder = mongoose.model('Folder', folderSchema);
export default Folder;
