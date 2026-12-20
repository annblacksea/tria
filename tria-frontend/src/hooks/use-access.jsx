import { useSelector } from 'react-redux';
import { ROLE } from '../constants/roles';
import { selectUserId, selectUserRole } from '../selectors';

export const useAccess = (accessesRoles = [], ownerId) => {
  const currentUserRole = useSelector(selectUserRole) ?? ROLE.GUEST;
  const currentUserID = useSelector(selectUserId);

  const whoCanSee = [...accessesRoles, ROLE.ADMIN];

  const hasRoleAccess = whoCanSee.includes(currentUserRole);
  const isOwner = ownerId ? currentUserID === ownerId : false;

  return hasRoleAccess || isOwner;
};
