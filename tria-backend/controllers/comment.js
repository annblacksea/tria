import { Comment } from '../models/Comment.js';

export async function getComments(postId) {
  return Comment.find({ post: postId })
    .populate('author', 'login')
    .sort({ createdAt: -1 });
}

//add
export async function addComment(comment) {
  const newComment = await Comment.create(comment);
  await newComment.populate('author');
  return newComment;
}

//delete
export async function deleteComment(id) {
  return Comment.deleteOne({ _id: id });
}

//edit
export function updateComment(id, commentData) {
  return Comment.findByIdAndUpdate(id, commentData, { returnDocument: 'after' }).populate(
    'author',
    'login',
  );
}
