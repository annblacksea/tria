export function mapUser(user) {
  return {
    id: user.id,
    login: user.login,
    roleId: user.role,
    registeredAt: user.createdAt,
    favorite: user.favorite,
  };
}
