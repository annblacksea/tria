import mongoose from 'mongoose';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Post } from '../models/Post.js';
import { Comment } from '../models/Comment.js';

const uploadsDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

function getImagePath(imageUrl) {
  const filename = path.basename(imageUrl);
  if (imageUrl !== `/uploads/${filename}`) {
    throw new Error('Некорректный путь к изображению');
  }

  const imagePath = path.resolve(uploadsDirectory, filename);
  if (path.dirname(imagePath) !== path.resolve(uploadsDirectory)) {
    throw new Error('Некорректный путь к изображению');
  }

  return imagePath;
}

async function removeUnusedPostImages(images) {
  for (const imageUrl of new Set(images)) {
    if (await Post.exists({ images: imageUrl })) {
      continue;
    }

    try {
      await unlink(getImagePath(imageUrl));
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}

//add
export function addPost(post) {
  return Post.create(post);
}

//edit
export async function editPost(id, post) {
  const previousPost = await Post.findById(id);
  if (!previousPost) {
    return null;
  }

  const updatedPost = await Post.findByIdAndUpdate(id, post, { returnDocument: 'after' });
  const updatedImages = updatedPost?.images || [];
  await removeUnusedPostImages(
    (previousPost.images || []).filter((imageUrl) => !updatedImages.includes(imageUrl)),
  );
  return updatedPost;
}

//delete
export async function deletePost(id) {
  const session = await mongoose.startSession();
  let post;
  let postImages = [];

  try {
    await session.withTransaction(async () => {
      post = await Post.findById(id).session(session);
      if (!post) {
        return;
      }

      postImages = post.images || [];

      await Comment.deleteMany({ post: post._id }, { session });
      await Post.deleteOne({ _id: post._id }, { session });
    });
  } finally {
    await session.endSession();
  }

  if (!post) {
    return null;
  }

  await removeUnusedPostImages(postImages);

  return post;
}

//get list with pagination and search
export async function getPosts(search = '', limit = 8, page = 1) {
  const [posts, count] = await Promise.all([
    Post.find({ title: { $regex: search, $options: 'i' } })
      .limit(limit)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 }),
    Post.countDocuments({ title: { $regex: search, $options: 'i' } }),
  ]);
  return { posts, lastPage: Math.ceil(count / limit) };
}

//get item
export function getPost(id) {
  return Post.findById(id).populate('author', 'login');
}

export function getPostsByAuthor(authorId) {
  return Post.find({ author: authorId }).sort({ createdAt: -1 });
}
