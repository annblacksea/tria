import { Link, useParams } from 'react-router-dom';
import { ErrorMessage, Loader, SectionCard, SketchCard } from '../components';
import { selectUserId } from '../selectors';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { request } from '../utils';

export const UserPage = () => {
  const params = useParams();
  const pageOwnerId = params.id;
  const currentUserId = useSelector(selectUserId);
  const [profileLogin, setProfileLogin] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [sketchesList, setSketchesList] = useState([]);
  const [favoritePosts, setFavoritePosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadSketches = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);

        const requests = [
          request(`/api/users/${pageOwnerId}`),
          request(`/api/users/${pageOwnerId}/posts`),
        ];
        if (currentUserId) {
          requests.push(request(`/api/users/${pageOwnerId}/favorites`));
        }
        const [profileResult, authoredResult, favoriteResult] = await Promise.all(requests);

        if (!isActive) {
          return;
        }

        setProfileLogin(profileResult.data.login);
        setSketchesList(authoredResult.data ?? []);
        setFavoritePosts(currentUserId ? (favoriteResult.data ?? []) : []);
      } catch (error) {
        if (isActive) {
          setSketchesList([]);
          setFavoritePosts([]);
          setLoadError(error.message || 'Не удалось загрузить публикации');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadSketches();

    return () => {
      isActive = false;
    };
  }, [pageOwnerId, currentUserId]);

  return isLoading ? (
    <Loader />
  ) : (
    <>
      {loadError ? (
        <ErrorMessage message={loadError} />
      ) : (
        <div className="flex flex-col gap-3">
          <SectionCard title={profileLogin} />
          <div
            className={`grid w-full min-w-0 gap-3 ${
              currentUserId ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <SectionCard title="Публикации:">
              {sketchesList.length === 0 ? (
                <p>У автора пока нет публикаций</p>
              ) : (
                <ul
                  className={`grid w-full min-w-0 gap-3 sm:gap-4 lg:gap-6 ${
                    currentUserId ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                  }`}
                >
                  {sketchesList.map(({ images, title, id }) => (
                    <li key={id} className="min-w-0">
                      <Link
                        className="block transform transition-all duration-300 ease-out hover:scale-[1.02] hover:-translate-y-1"
                        to={`/sketch/${id}`}
                      >
                        <SketchCard img={images[0]} title={title} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
            {currentUserId && (
              <SectionCard title="Избранные публикации:">
                {favoritePosts.length === 0 ? (
                  <p>У пользователя пока нет избранных публикаций</p>
                ) : (
                  <ul className="grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                    {favoritePosts.map(({ images, title, id }) => (
                      <li key={id} className="min-w-0">
                        <Link
                          className="block transform transition-all duration-300 ease-out hover:scale-[1.02] hover:-translate-y-1"
                          to={`/sketch/${id}`}
                        >
                          <SketchCard img={images[0]} title={title} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>
            )}
          </div>
        </div>
      )}
    </>
  );
};
