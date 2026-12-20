import { useState } from 'react';
import { ROLE } from '../../../constants/roles';
import { useAccess } from '../../../hooks/use-access';
import { Icon } from '../../icon/Icon';
import { TextButton } from '../../buttons/TextButton';
import { useDispatch } from 'react-redux';
import { updateCommentAsync } from '../../../thunks/update-comment-async';
import { openModal } from '../../../slices/modal-slice';
import { formatDate } from '../../../utils';
import { ErrorMessage } from '../../error-message/ErrorMessage';
import { Link } from 'react-router-dom';

export const CommentItem = ({ id, authorId, authorLogin, text, createdAt }) => {
  const canEdit = useAccess([ROLE.ADMIN], authorId);
  const canDelete = useAccess([ROLE.ADMIN, ROLE.MODERATOR], authorId);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(text);
  const [saveError, setSaveError] = useState(null);
  const dispatch = useDispatch();

  const onSaveEdit = async (event) => {
    event.preventDefault();

    if (!editedText.trim()) {
      setIsEditing(false);
      return;
    }

    try {
      setSaveError(null);
      await dispatch(updateCommentAsync(id, editedText));
      setIsEditing(false);
    } catch (error) {
      setSaveError(error.message || 'Не удалось изменить комментарий');
    }
  };

  const onDeleteComment = () =>
    dispatch(
      openModal({
        onConfirm: 'DELETE_COMMENT',
        confirmData: { id },
      })
    );

  return (
    <div className="box-border w-full max-w-100% min-w-100 rounded-2xl border border-border-light bg-card-bg p-7 text-sm text-main-text">
      <div className="flex min-w-0 flex-wrap justify-between gap-x-4">
        <Link
          className="profile-link transition-colors duration-200"
          to={`/profile/${authorId}`}
        >
          <span className="break-words">{authorLogin}</span>
        </Link>
        <span className="break-words">{formatDate(createdAt)}</span>
      </div>
      {saveError && <ErrorMessage message={saveError} />}
      {isEditing === true ? (
        <form className="flex w-full min-w-0 flex-col py-4" onSubmit={onSaveEdit}>
          <textarea
            className="box-border w-full min-w-0 rounded-2xl border border-border-light bg-background p-3 text-main-text focus:outline-none focus:ring-2 focus:ring-accent"
            value={editedText}
            onChange={(event) => setEditedText(event.target.value)}
          />
          <TextButton className="self-end">Сохранить</TextButton>
        </form>
      ) : (
        <div>
          <p className="break-words py-4 [overflow-wrap:anywhere] whitespace-pre-wrap">{text}</p>
          <div className="flex justify-end gap-3">
            {canEdit && (
              <Icon
                iconName={'pencil'}
                text={'Редактировать комментарий'}
                onClick={() => setIsEditing(true)}
              />
            )}
            {canDelete && (
              <Icon iconName={'trash'} text={'Удалить комментарий'} onClick={onDeleteComment} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
