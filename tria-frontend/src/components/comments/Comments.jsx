import { useDispatch, useSelector } from 'react-redux';
import { SectionCard } from '../section-card/SectionCard';
import { selectComments } from '../../selectors';
import { useAccess } from '../../hooks';
import { useEffect, useState } from 'react';
import { setCommentsData } from '../../slices/comments-slice';
import { CommentItem } from './comment-item/CommentItem';
import { ROLE } from '../../constants/roles';
import { request } from '../../utils/request';
import { ErrorMessage } from '../error-message/ErrorMessage';

export const Comments = ({ sketchId }) => {
  const comments = useSelector(selectComments);
  const dispatch = useDispatch();
  const [fetchCommentsError, setFetchCommentsError] = useState(null);
  const canSeeComments = useAccess([ROLE.USER, ROLE.MODERATOR, ROLE.ADMIN]);

  useEffect(() => {
    if (!canSeeComments) {
      return;
    }

    const loadComments = async () => {
      try {
        setFetchCommentsError(null);
        const result = await request(`/api/posts/${sketchId}/comments/`);

        dispatch(setCommentsData(result.data));
      } catch (error) {
        setFetchCommentsError(error.message || 'Не удалось загрузить комментарии');
      }
    };

    loadComments();
  }, [canSeeComments, dispatch, sketchId]);

  return (
    <SectionCard title="Комментарии" className="">
      {fetchCommentsError && <ErrorMessage message={fetchCommentsError} />}
      {canSeeComments ? (
        <ul className="flex w-full min-w-0 flex-col items-center gap-7">
          {comments.map(({ id, authorLogin, userId, text, createdAt }) => (
            <li key={id} className="w-full min-w-0">
              <CommentItem
                id={id}
                authorId={userId}
                authorLogin={authorLogin}
                text={text}
                createdAt={createdAt}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p>Чтобы просматривать комментарии, пожалуйста, зарегистрируйтесь</p>
      )}
    </SectionCard>
  );
};
