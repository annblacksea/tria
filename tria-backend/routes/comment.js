import { Router } from 'express';
import { addComment, deleteComment, getComments, updateComment } from '../controllers/comment.js';
import { mapComment } from '../helpers/mapComment.js';
import { authenticated } from '../middlewares/authenticated.js';
import { hasAccess } from '../middlewares/hasAccess.js';
import { Comment } from '../models/Comment.js';
import { ROLE } from '../constants/roles.js';

const router = Router();

router.get('/posts/:id/comments', authenticated, async (req, res) => {
  const comments = await getComments(req.params.id);
  res.send({ data: comments.map(mapComment) });
});

router.post('/posts/:id/comments', authenticated, async (req, res) => {
  const newComment = await addComment({
    content: req.body.content,
    author: req.user.id,
    post: req.params.id,
  });
  res.send({ data: mapComment(newComment) });
});

router.delete(
  '/comments/:id',
  authenticated,
  hasAccess(async (req) => {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return null;
    req.comment = comment;
    return comment.author;
  }, [ROLE.ADMIN, ROLE.MODERATOR]),
  async (req, res) => {
    await deleteComment(req.params.id);
    res.send({ error: null });
  },
);

router.patch(
  '/comments/:id',
  authenticated,
  hasAccess(async (req) => {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return null;
    req.comment = comment;
    return comment.author;
  }),
  async (req, res) => {
    const updatedComment = await updateComment(req.params.id, {
      content: req.body.content,
    });
    res.send({ data: mapComment(updatedComment) });
  },
);

export default router;
