import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Authorisation, Main, Registration, Sketch, UserPage, Users } from './pages';
import { useDispatch } from 'react-redux';
import { ErrorMessage, Modal } from './components';
import { logout, setUser } from './slices/user-slice';
import { request } from './utils/request';

function App() {
  const dispatch = useDispatch();
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [authInitError, setAuthInitError] = useState(null);

  useEffect(() => {
    let isActive = true;

    const initializeUser = async () => {
      try {
        const result = await request('/api/me');
        if (!isActive) return;

        if (result?.user?.id) {
          dispatch(setUser(result.user));
        } else {
          throw new Error('Сервер вернул некорректный ответ авторизации');
        }
      } catch (error) {
        if (isActive) {
          dispatch(logout());
          if (error.status !== 401) {
            setAuthInitError(error.message || 'Не удалось проверить авторизацию');
          }
        }
      } finally {
        if (isActive) {
          setIsAuthChecked(true);
        }
      }
    };

    initializeUser();

    return () => {
      isActive = false;
    };
  }, [dispatch]);

  if (!isAuthChecked) {
    return <div>Проверка авторизации...</div>;
  }

  if (authInitError) {
    return <ErrorMessage message={authInitError} />;
  }

  return (
    <>
      <Routes>
        <Route path="/auth" element={<Authorisation />} />
        <Route path="/registration" element={<Registration />} />

        <Route element={<Layout />}>
          <Route path="/" element={<Main />} />
          <Route path="/profile/:id" element={<UserPage />} />
          <Route path="/users" element={<Users />} />
          <Route path="/sketch/:id" element={<Sketch />} />
          <Route path="/sketch/:id/edit" element={<Sketch />} />
          <Route path="/sketch" element={<Sketch />} />
          <Route />
        </Route>
        <Route path="*" element={<ErrorMessage message="Страница не существует!" />} />
      </Routes>
      <Modal />
    </>
  );
}

export default App;
