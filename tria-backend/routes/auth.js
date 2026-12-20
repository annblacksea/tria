import { Router } from 'express';
import { login, register } from '../controllers/user.js';
import { mapUser } from '../helpers/mapUser.js';
import { authenticated } from '../middlewares/authenticated.js';

const router = Router();

router.get('/me', authenticated, (req, res) => {
  res.send({ user: mapUser(req.user) });
});

router.post('/register', async (req, res, next) => {
  try {
    const { user, token } = await register(req.body.login, req.body.password);
    res.cookie('token', token).send({ error: null, user: mapUser(user) });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { user, token } = await login(req.body.login, req.body.password);
    res.cookie('token', token).send({ error: null, user: mapUser(user) });
  } catch (e) {
    next(e);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token').send({});
});

export default router;
