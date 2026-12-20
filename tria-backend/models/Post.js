import mongoose from 'mongoose';

const PostSchema = mongoose.Schema(
  {
    title: { type: String, required: true },
    images: {
      type: [String],
      validate: {
        validator: function (arr) {
          if (!arr || arr.length === 0) return true;
          return arr.every((url) => typeof url === 'string' && url.startsWith('/uploads/'));
        },
        message: 'Images should be a valid URL!',
      },
    },
    content: {
      type: String,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }, //добавляются даты создания и изменения
);

export const Post = mongoose.model('Post', PostSchema);
