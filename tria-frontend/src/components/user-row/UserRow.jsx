import { useSelector } from 'react-redux';
import { ROLE } from '../../constants/roles';
import { selectUserRole } from '../../selectors';
import { useEffect, useState } from 'react';
import { Icon } from '../icon/Icon';
import { useAccess } from '../../hooks';
import { request } from '../../utils/request';
import { ErrorMessage } from '../error-message/ErrorMessage';

export const UserRow = ({ login, roleId, roles, onUserRemove, userId }) => {
  const adminRole = useSelector(selectUserRole);
  const [initialRoleId, setInitialRoleId] = useState(roleId);
  const [selectedRoleId, setSelectedRoleId] = useState(roleId);
  const [roleError, setRoleError] = useState(null);
  const canDelete = useAccess([ROLE.ADMIN]);
  const canChangeRole = useAccess([ROLE.ADMIN]);

  useEffect(() => {
    setInitialRoleId(roleId);
    setSelectedRoleId(roleId);
  }, [roleId]);

  const isSaveButtonDisabled = selectedRoleId === initialRoleId;

  const onRoleChange = ({ target }) => {
    setSelectedRoleId(Number(target.value));
  };

  const onRoleSave = async (userId, newUserRole) => {
    try {
      const result = await request(`/api/users/${userId}`, 'PATCH', {
        roleId: newUserRole,
      });

      if (!result?.data) {
        setRoleError('Не удалось изменить роль');
        return;
      }

      setRoleError(null);
      setInitialRoleId(result.data.roleId);
      setSelectedRoleId(result.data.roleId);
    } catch (error) {
      setRoleError(error.message || 'Не удалось изменить роль');
    }
  };

  const searchRoleName = (searchedId) => {
    return roles.find(({ id }) => searchedId === id)?.name || 'Неизвестная роль';
  };

  return (
    <li className="grid grid-cols-[1fr_150px_80px]">
      <div className="flex items-center gap-4">
        <p className="flex gap-5">
          {login}
          {adminRole === ROLE.MODERATOR && <span>({searchRoleName(initialRoleId)})</span>}
        </p>
        {canDelete && (
          <Icon onClick={onUserRemove} iconName={'trash-o'} text={'Удалить пользователя'} />
        )}
      </div>
      {canChangeRole && (
        <>
          <select
            className="cursor-pointer rounded-lg border border-border-light bg-card-bg p-2 text-main-text focus:outline-none focus:ring-2 focus:ring-accent"
            value={selectedRoleId}
            onChange={onRoleChange}
          >
            {roles.map(({ id: roleId, name: roleName }) => (
              <option key={roleId} value={roleId}>
                {roleName}
              </option>
            ))}
          </select>
          <Icon
            iconName={'floppy-o'}
            text={'Сохранить новую роль пользователя'}
            disabled={isSaveButtonDisabled}
            onClick={() => onRoleSave(userId, selectedRoleId)}
          />
          {roleError && (
            <div className="col-span-full">
              <ErrorMessage message={roleError} />
            </div>
          )}
        </>
      )}
    </li>
  );
};
