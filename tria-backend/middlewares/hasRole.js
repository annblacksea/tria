export function hasRole(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403).send({ error: 'Недостаточно прав для выполнения действия' });
      return;
    }
    next();
  };
}
