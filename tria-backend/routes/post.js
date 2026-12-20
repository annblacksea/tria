import { Router } from 'express';
import {
  addPost,
  deletePost,
  editPost,
  getPost,
  getPosts,
  getPostsByAuthor,
} from '../controllers/post.js';
import { mapPost } from '../helpers/mapPost.js';
import { authenticated } from '../middlewares/authenticated.js';
import { hasAccess } from '../middlewares/hasAccess.js';
import { hasRole } from '../middlewares/hasRole.js';
import { ROLE } from '../constants/roles.js';
import { Post } from '../models/Post.js';
import { parsePostForm } from '../helpers/parsePostForm.js';

const router = Router();

router.get('/posts', async (req, res) => {
  const { posts, lastPage } = await getPosts(req.query.search, req.query.limit, req.query.page);
  res.send({ data: { lastPage, posts: posts.map(mapPost) } });
});

router.get('/posts/:id', async (req, res) => {
  const post = await getPost(req.params.id);
  if (!post) {
    return res.status(404).send({ error: 'Публикация не найдена' });
  }
  res.send({ data: mapPost(post) });
});

router.get('/users/:id/posts', async (req, res) => {
  const posts = await getPostsByAuthor(req.params.id);
  res.send({ data: posts.map(mapPost) });
});

router.post(
  '/posts',
  authenticated,
  hasRole([ROLE.ADMIN, ROLE.MODERATOR, ROLE.USER]),
  async (req, res, next) => {
    try {
      const parsedData = await parsePostForm(req);
      const newPost = await addPost({
        title: parsedData.title,
        content: parsedData.content,
        images: parsedData.images,
        author: req.user.id,
      });
      res.send({ data: mapPost(newPost) });
    } catch (e) {
      // В стиле исходного кода: возвращаем ошибку
      next(e);
    }
  },
);

router.patch(
  '/posts/:id',
  authenticated,
  hasAccess(
    async (req) => {
      const post = await Post.findById(req.params.id);
      if (!post) return null;
      req.post = post;
      return post.author;
    },
    [ROLE.ADMIN, ROLE.MODERATOR],
  ),
  async (req, res, next) => {
    try {
      const formData = req.is('multipart/form-data') ? await parsePostForm(req) : null;
      const body = formData || req.body;
      const patch = {};
      if (body.title !== undefined) patch.title = body.title;
      if (body.content !== undefined) patch.content = body.content;
      if (formData) {
        patch.images = [...formData.keepImages, ...formData.images];
      } else if (body.images !== undefined) {
        patch.images = body.images;
      }

      const updatedPost = await editPost(req.params.id, patch);
      if (!updatedPost) {
        return res.status(404).send({ error: 'Публикация не найдена' });
      }
      res.send({ data: mapPost(updatedPost) });
    } catch (e) {
      next(e);
    }
  },
);

router.delete(
  '/posts/:id',
  authenticated,
  hasAccess(
    async (req) => {
      const post = await Post.findById(req.params.id);
      if (!post) return null;
      req.post = post;
      return post.author;
    },
    [ROLE.ADMIN, ROLE.MODERATOR],
  ),
  async (req, res) => {
    const deletedPost = await deletePost(req.params.id);
    if (!deletedPost) {
      return res.status(404).send({ error: 'Публикация не найдена' });
    }
    res.send({ error: null });
  },
);

export default router;
