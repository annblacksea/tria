import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import routes from './routes/index.js';

const port = 3001;
const app = express();
const uploadsDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'uploads');

app.use(express.static('../tria-frontend/dist'));
app.use(cookieParser());
app.use(express.json());
app.use('/api', routes);
app.use('/uploads', express.static(uploadsDirectory));
app.use('/api', (req, res) => {
  res.status(404).send({ error: 'Маршрут не найден' });
});
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number(error.statusCode || error.status);
  const statusCode = Number.isInteger(status) && status >= 400 && status < 500 ? status : 500;
  const message =
    error.userMessage ||
    (statusCode === 401
      ? 'Необходимо войти в аккаунт'
      : statusCode === 403
        ? 'Недостаточно прав для выполнения действия'
        : statusCode === 404
          ? 'Запрошенные данные не найдены'
          : statusCode === 413
            ? 'Размер загружаемого файла слишком велик'
            : statusCode < 500
              ? 'Некорректный запрос'
              : 'Внутренняя ошибка сервера');

  res.status(statusCode).send({ error: message });
});

mongoose.connect(process.env.DB_CONNECTION).then(() => app.listen(port));
