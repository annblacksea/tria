import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import { generateToken } from '../helpers/token.js';
import { ROLE } from '../constants/roles.js';

function createAuthError(message, status) {
  const error = new Error(message);
  error.status = status;
  error.userMessage = message;
  return error;
}

//register
export async function register(login, password) {
  if (!password) {
    throw createAuthError('Пароль не может быть пустым', 400);
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({ login, password: passwordHash });
  const token = generateToken({ id: user.id });

  return { user, token };
}

//login
export async function login(login, password) {
  const user = await User.findOne({ login });
  if (!user) {
    throw createAuthError('Неверный логин или пароль', 401);
  }
  const isPasswordMatch = await bcrypt.compare(password, user.password); //сравнение пароля
  if (!isPasswordMatch) {
    throw createAuthError('Неверный логин или пароль', 401);
  }
  const token = generateToken({ id: user.id });
  return { token, user };
}

export function getUsers() {
  return User.find();
}

export function getUserProfile(userId) {
  return User.findById(userId).select('login');
}

export async function getFavoritePosts(userId) {
  const user = await User.findById(userId).select('favorite');
  if (!user) {
    return null;
  }

  return Post.find({ _id: { $in: user.favorite } }).sort({ createdAt: -1 });
}

export function getRoles() {
  return [
    { id: ROLE.ADMIN, name: 'Admin' },
    { id: ROLE.MODERATOR, name: 'Moderator' },
    { id: ROLE.USER, name: 'User' },
  ];
}

//delete
export function deleteUser(id) {
  return User.deleteOne({ _id: id });
}

//edit (roles)
export function updateUser(id, userData) {
  return User.findByIdAndUpdate(id, userData, { returnDocument: 'after' });
  //настройка returnDocument возвращает уже обновленные данные о пользователе
}

export function addFavorite(userId, postId) {
  return User.findByIdAndUpdate(
    userId,
    { $addToSet: { favorite: postId } },
    { returnDocument: 'after', runValidators: true },
  );
}

export function deleteFavorite(userId, postId) {
  return User.findByIdAndUpdate(
    userId,
    { $pull: { favorite: postId } },
    { returnDocument: 'after', runValidators: true },
  );
}
