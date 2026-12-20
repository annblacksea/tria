import { Router } from 'express';
import mongoose from 'mongoose';
import {
  addFavorite,
  deleteFavorite,
  deleteUser,
  getFavoritePosts,
  getRoles,
  getUserProfile,
  getUsers,
  updateUser,
} from '../controllers/user.js';
import { Post } from '../models/Post.js';
import { mapPost } from '../helpers/mapPost.js';
import { mapUser } from '../helpers/mapUser.js';
import { authenticated } from '../middlewares/authenticated.js';
import { hasRole } from '../middlewares/hasRole.js';
import { ROLE } from '../constants/roles.js';

const router = Router();

router.get('/users/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).send({ error: 'Некорректный id пользователя' });
  }

  const user = await getUserProfile(id);
  if (!user) {
    return res.status(404).send({ error: 'Пользователь не найден' });
  }

  res.send({ data: { id: user.id, login: user.login } });
});

router.use(authenticated);

router.get('/users', hasRole([ROLE.ADMIN, ROLE.MODERATOR]), async (req, res) => {
  const users = await getUsers();
  res.send({ data: users.map(mapUser) });
});

router.get('/users/roles', hasRole([ROLE.ADMIN, ROLE.MODERATOR]), async (req, res) => {
  const roles = await getRoles();
  res.send({ data: roles });
});

router.get('/users/:id/favorites', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).send({ error: 'Некорректный id пользователя' });
  }

  const posts = await getFavoritePosts(id);
  if (!posts) {
    return res.status(404).send({ error: 'Пользователь не найден' });
  }

  res.send({ data: posts.map(mapPost) });
});

router.post('/users/me/favorites/:postId', async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.isValidObjectId(postId)) {
    return res.status(400).send({ error: 'Некорректный id публикации' });
  }
  if (!(await Post.exists({ _id: postId }))) {
    return res.status(404).send({ error: 'Публикация не найдена' });
  }

  const user = await addFavorite(req.user.id, postId);
  if (!user) {
    return res.status(404).send({ error: 'Пользователь не найден' });
  }
  res.send({ data: { favorite: user.favorite } });
});

router.delete('/users/me/favorites/:postId', async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.isValidObjectId(postId)) {
    return res.status(400).send({ error: 'Некорректный id публикации' });
  }

  const user = await deleteFavorite(req.user.id, postId);
  if (!user) {
    return res.status(404).send({ error: 'Пользователь не найден' });
  }
  res.send({ data: { favorite: user.favorite } });
});

router.patch('/users/:id', hasRole([ROLE.ADMIN]), async (req, res) => {
  const { roleId } = req.body;
  const validRoles = [ROLE.ADMIN, ROLE.MODERATOR, ROLE.USER];

  if (typeof roleId !== 'number' || !Number.isInteger(roleId) || !validRoles.includes(roleId)) {
    return res.status(400).send({ error: 'Указана неверная роль пользователя' });
  }

  const newUser = await updateUser(req.params.id, { role: roleId });
  res.send({ data: mapUser(newUser) });
});

router.delete('/users/:id', hasRole([ROLE.ADMIN]), async (req, res) => {
  await deleteUser(req.params.id);
  res.send({ error: null });
});

export default router;
