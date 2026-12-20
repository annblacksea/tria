import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TextButton } from '../buttons/TextButton';
import { selectModalConfirmData, selectModalIsOpen, selectModalOnConfirm } from './../../selectors';
import { closeModal } from '../../slices/modal-slice';
import { removeCommentAsync } from '../../thunks';
import { request } from '../../utils/request';
import { useNavigate } from 'react-router-dom';
import { ErrorMessage } from '../error-message/ErrorMessage';

export const Modal = () => {
  const isOpen = useSelector(selectModalIsOpen);
  const onConfirm = useSelector(selectModalOnConfirm);
  const confirmData = useSelector(selectModalConfirmData);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirmError, setConfirmError] = useState(null);
  let text = '';

  const handleConfirm = async () => {
    setConfirmError(null);
    try {
      if (onConfirm === 'DELETE_COMMENT') {
        await dispatch(removeCommentAsync(confirmData.id));
      } else if (onConfirm === 'DELETE_SKETCH') {
        await request(`/api/posts/${confirmData.sketchId}`, 'DELETE');
        navigate('/');
      }

      dispatch(closeModal());
    } catch (error) {
      setConfirmError(error.message || 'Не удалось выполнить действие');
    }
  };

  if (!isOpen) {
    return null;
  }

  switch (onConfirm) {
    case 'DELETE_COMMENT':
      text = 'Вы действительно хотите удалить комментарий?';
      break;

    case 'DELETE_SKETCH':
      text = 'Вы действительно хотите удалить этюд?';
      break;

    default:
      dispatch(closeModal());
      break;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex h-[60vh] w-full max-w-200 flex-col justify-between rounded-4xl border border-border-light bg-card-bg p-15 text-main-text shadow-2xl">
        <h3 className="text-center">{text}</h3>
        {confirmError && <ErrorMessage message={confirmError} />}
        <div className="flex justify-between mt-auto">
          <TextButton onClick={handleConfirm}>Да</TextButton>
          <TextButton onClick={() => dispatch(closeModal())}>Отмена</TextButton>
        </div>
      </div>
    </div>
  );
};
