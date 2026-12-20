import { verifyToken } from '../helpers/token.js';
import { User } from '../models/User.js';

export async function authenticated(req, res, next) {
  let tokenData;
  try {
    tokenData = verifyToken(req.cookies?.token);
  } catch {
    return res.status(401).send({ error: 'Необходимо войти в аккаунт' });
  }

  try {
    const user = await User.findById(tokenData.id);
    if (!user) {
      return res.status(401).send({ error: 'Пользователь не найден' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
