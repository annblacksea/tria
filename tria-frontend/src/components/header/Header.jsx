import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../logo/Logo';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserId, selectUserLogin } from '../../selectors';
import { logout } from '../../slices/user-slice';
import { ControlPanel } from '../control-panel/ControlPanel';
import { ThemeButton } from '../buttons/theme-button/ThemeButton';
import { request } from '../../utils/request';

export const Header = () => {
  const userLogin = useSelector(selectUserLogin);
  const userId = useSelector(selectUserId);
  const isAuthenticated = Boolean(userId);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onLogout = async () => {
    await request('/api/logout', 'POST');
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="container flex items-center justify-between m-auto rounded-4xl border border-border-light bg-card-bg px-15 py-3 text-main-text">
      <ThemeButton />
      <Link to="/">
        <Logo />
      </Link>
      <div className="flex items-center gap-5">
        {!isAuthenticated ? (
          <Link to="/auth">Войти</Link>
        ) : (
          <div className="flex gap-5 items-center">
            <ControlPanel />
            <div className="flex flex-col items-center">
              <Link
                className="profile-link transition-colors duration-200"
                to={`/profile/${userId}`}
              >
                {userLogin}
              </Link>
              <button
                className="transition-colors duration-200 hover:text-accent"
                onClick={onLogout}
              >
                Выйти
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
