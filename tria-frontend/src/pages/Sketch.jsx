import { Link, useMatch, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useAccess } from './../hooks';
import {
  Comments,
  ErrorMessage,
  H2,
  Icon,
  Loader,
  NewCommentForm,
  SectionCard,
  SketchContent,
  SketchForm,
} from '../components';
import { resetSketchData, setSketchData } from './../slices/sketch-slice';
import { selectSketch, selectUserFavorite } from './../selectors';
import { ROLE } from '../constants/roles';
import { request } from '../utils/request';
import { formatDate } from '../utils';
import { addFavorite, deleteFavorite } from '../slices/user-slice';

export const Sketch = () => {
  const params = useParams();
  const dispatch = useDispatch();
  const [fetchSketchError, setFetchSketchError] = useState(null);
  const [favoriteError, setFavoriteError] = useState(null);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const sketch = useSelector(selectSketch);
  const favorite = useSelector(selectUserFavorite);
  const isEditing = useMatch('/sketch/:id/edit');
  const isCreating = useMatch('/sketch');
  const navigate = useNavigate();
  const whoCanEdit = useAccess([ROLE.ADMIN, ROLE.MODERATOR], sketch.authorId);
  const whoCanCreate = useAccess([ROLE.ADMIN, ROLE.MODERATOR, ROLE.USER]);
  const sketchId = params.id;
  const isFavorite = favorite.includes(sketchId);

  useLayoutEffect(() => {
    dispatch(resetSketchData());
  }, [dispatch, isCreating]);

  useEffect(() => {
    if (!isCreating && !isEditing) {
      return;
    }

    setFetchSketchError(whoCanCreate || whoCanEdit ? null : 'Доступ к функции запрещен');
    setIsLoading(false);
  }, [isCreating, isEditing, whoCanCreate, whoCanEdit]);

  useEffect(() => {
    if (isCreating) {
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setFetchSketchError(null);

    const loadSketch = async () => {
      try {
        const result = await request(`/api/posts/${sketchId}`);

        if (!isActive) {
          return;
        }

        if (!result?.data) {
          setFetchSketchError('Не удалось загрузить публикацию');
          return;
        }

        dispatch(setSketchData(result.data));
      } catch (error) {
        if (isActive) {
          setFetchSketchError(error.message || 'Не удалось загрузить публикацию');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };
    loadSketch();

    return () => {
      isActive = false;
    };
  }, [sketchId, isCreating, isEditing, dispatch]);

  const onFavorite = async () => {
    const method = isFavorite ? 'DELETE' : 'POST';

    setFavoriteError(null);
    setIsFavoriteLoading(true);

    try {
      await request(`/api/users/me/favorites/${sketchId}`, method);
      dispatch(isFavorite ? deleteFavorite(sketchId) : addFavorite(sketchId));
    } catch (error) {
      setFavoriteError(error.message || 'Не удалось обновить избранное');
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  return isLoading ? (
    <Loader />
  ) : (
    <>
      <H2 className="sr-only">Этюд</H2>
      {fetchSketchError ? (
        <ErrorMessage message={fetchSketchError} />
      ) : (
        <div className="flex flex-col gap-3">
          <SectionCard title={sketch.title}>
            <div className="flex justify-between">
              <div>
                <Link
                  className="profile-link transition-colors duration-200"
                  to={`/profile/${sketch.authorId}`}
                >
                  <span className="mr-10">{sketch.authorLogin}</span>
                </Link>
                {!isCreating && <span>{formatDate(sketch.publishedAt)}</span>}
              </div>
              {!isCreating && !isEditing && (
                <div className="flex gap-3">
                  {whoCanEdit && (
                    <Icon
                      iconName={'pencil'}
                      text={'Редактировать'}
                      onClick={() => navigate(`/sketch/${sketch.id}/edit`)}
                    />
                  )}
                  <Icon
                    iconName={'heart'}
                    text={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                    style={{ color: isFavorite ? 'var(--accent)' : undefined }}
                    onClick={onFavorite}
                    disabled={isFavoriteLoading}
                  />
                </div>
              )}
            </div>
            {favoriteError && <ErrorMessage message={favoriteError} />}
            {isEditing || isCreating ? (
              <SketchForm sketch={sketch} />
            ) : (
              <SketchContent images={sketch.images} description={sketch.description} />
            )}
          </SectionCard>
          {!isCreating && !isEditing && <NewCommentForm sketchId={sketchId} />}
          {!isCreating && !isEditing && <Comments sketchId={sketchId} />}
        </div>
      )}
    </>
  );
};
