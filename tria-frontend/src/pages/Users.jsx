import { useEffect, useState } from 'react';
import { useAccess } from '../hooks';
import { ErrorMessage, H2, Loader, SectionCard, UserRow } from './../components';
import { ROLE } from '../constants/roles';
import { request } from '../utils/request';

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasAccess = useAccess([ROLE.ADMIN, ROLE.MODERATOR]);
  useEffect(() => {
    (async () => {
      try {
        const [usersRes, rolesRes] = await Promise.all([
          request('/api/users'),
          request('/api/users/roles'),
        ]);

        setUsers(usersRes?.data);
        setRoles(rolesRes?.data);
      } catch (error) {
        setErrorMessage(error.message || 'Ошибка загрузки данных');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const onUserRemove = async (userId) => {
    try {
      const result = await request(`/api/users/${userId}`, 'DELETE');

      setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userId));
    } catch (error) {
      setErrorMessage(error.message || 'Не удалось удалить пользователя');
    }
  };

  return isLoading ? (
    <Loader />
  ) : (
    <>
      <H2 className="sr-only">Пользователи</H2>
      {errorMessage ? (
        <ErrorMessage message={errorMessage} />
      ) : (
        hasAccess && (
          <SectionCard title={'Список пользователей'}>
            <div className="px-20">
              <ul className="m-auto ">
                {users.map(({ id, login, roleId }) => (
                  <UserRow
                    key={id}
                    login={login}
                    roleId={roleId}
                    roles={roles.filter(({ id }) => id !== ROLE.GUEST)}
                    onUserRemove={() => onUserRemove(id)}
                    userId={id}
                  />
                ))}
              </ul>
            </div>
          </SectionCard>
        )
      )}
    </>
  );
};
