import { useEffect, useMemo, useState } from 'react';
import { SectionCard } from '../components/section-card/SectionCard';
import { Link } from 'react-router-dom';
import { Input, Loader, Pagination, SketchCard } from '../components';
import { PAGINATION_LIMIT } from '../constants';
import { debounce } from '../utils/debounce';
import { request } from '../utils/request';
import { ErrorMessage } from '../components/error-message/ErrorMessage';

export const Main = () => {
  const [sketchesList, setSketchesList] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [shouldSearch, setShouldSearch] = useState(false);
  const [searchPhrase, setSearchPhrase] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSketches = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const loadSketches = await request(
          `api/posts?search=${searchPhrase}&page=${page}&limit=${PAGINATION_LIMIT}`
        );

        setSketchesList(loadSketches.data.posts ?? []); // нет данных — пустой список
        setLastPage(loadSketches.data.lastPage ?? 1);
      } catch (error) {
        setSketchesList([]);
        setLastPage(1);
        setLoadError(error.message || 'Не удалось загрузить публикации');
      } finally {
        setIsLoading(false);
      }
    };

    loadSketches();
  }, [page, shouldSearch]);

  const startDelayedSearch = useMemo(() => debounce(setShouldSearch, 2000), []);

  const onSearch = ({ target }) => {
    setSearchPhrase(target.value);
    startDelayedSearch(!shouldSearch);
  };

  return isLoading ? (
    <Loader />
  ) : (
    <SectionCard title={'Главная страница'}>
      <div className="flex justify-center w-150 m-auto py-3">
        <Input onChange={onSearch} value={searchPhrase} placeholder="Искать..." />
      </div>
      {loadError && <ErrorMessage message={loadError} />}
      {!loadError && sketchesList.length ? (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sketchesList.map(({ id, title, images }) => {
            return (
              <li key={id}>
                <Link
                  className="block transform transition-all duration-300 ease-out hover:scale-[1.02] hover:-translate-y-1"
                  to={`sketch/${id}`}
                >
                  <SketchCard title={title} img={images[0]} />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : !loadError ? (
        <p className="font-semibold text-center">Нет этюдов по вашему запросу</p>
      ) : null}

      {!loadError && lastPage > 1 && (
        <Pagination setPage={setPage} currentPage={page} lastPage={lastPage} />
      )}
    </SectionCard>
  );
};
