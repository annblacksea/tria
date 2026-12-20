import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../slices/user-slice';
import { ErrorMessage, Form, TextButton, Input, H2, Loader } from '../components';
import { request } from '../utils/request';

const validateAuthScheme = yup.object().shape({
  login: yup.string().required('Введите логин').min(3, 'Слишком короткий логин'),
  password: yup.string().required('Введите пароль').min(6, 'Пароль слишком короткий'),
});

export const Authorisation = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting, isDirty },
  } = useForm({
    defaultValues: {
      login: '',
      password: '',
    },
    resolver: yupResolver(validateAuthScheme),
    mode: 'onChange',
  });

  const [authError, setAuthError] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onSubmit = async ({ login, password }) => {
    setAuthError(null);
    try {
      const result = await request('api/login', 'POST', { login, password });

      dispatch(setUser({ ...result.user }));
      navigate('/');
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const isButtonDisabled = !isValid || isSubmitting || !isDirty;

  return (
    <section className="container h-screen flex flex-col items-center justify-center ">
      <div className="h-[60vh] w-full max-w-200 rounded-4xl border border-border-light bg-card-bg p-15 text-main-text shadow-2xl">
        <H2 className="text-center">Авторизация</H2>
        {(isSubmitting && <p>Загрузка...</p>) || (
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Input
              type="text"
              name="login"
              {...register('login', { onChange: () => setAuthError(null) })}
            />
            {errors.login && <ErrorMessage message={errors.login.message} />}
            <Input
              type="password"
              name="password"
              {...register('password', { onChange: () => setAuthError(null) })}
            />
            {errors.password && <ErrorMessage message={errors.password.message} />}
            <TextButton type="submit" disabled={isButtonDisabled}>
              Войти
            </TextButton>
            {authError && <ErrorMessage message={authError} />}
          </Form>
        )}
        <Link
          className="transition-colors duration-200 hover:text-accent"
          to="/registration"
        >
          Регистрация
        </Link>
      </div>
    </section>
  );
};
