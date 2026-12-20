import { ROLE } from '../constants/roles.js';

//  Доступ: ADMIN всегда; USER — только если он автор публикации.

export function hasAccess(getAuthorId, allowedRoles = [ROLE.ADMIN]) {
  return async (req, res, next) => {
    try {
      if (allowedRoles.includes(req.user.role)) {
        return next();
      }

      const authorId = await getAuthorId(req);
      if (!authorId) {
        return res.status(404).send({ error: 'Запись не найдена' });
      }

      if (authorId.toString() !== req.user.id.toString()) {
        return res.status(403).send({ error: 'Недостаточно прав для выполнения действия' });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
}
