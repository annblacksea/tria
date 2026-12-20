import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { Icon } from '../icon/Icon';
import { Input } from '../input/Input';
import { sanitazeContent } from '../../utils/sanitaze-content';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setSketchData } from '../../slices/sketch-slice';
import { openModal } from '../../slices/modal-slice';
import { ErrorMessage } from '../error-message/ErrorMessage';
import { compressImage } from '../../utils/compress-image';
import { request } from '../../utils/request';

export const SketchForm = ({ sketch }) => {
  const [titleText, setTitleText] = useState('');
  const [saveError, setSaveError] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState(sketch.images || []);
  const imagePreviewsRef = useRef([]);
  const descriptionRef = useRef(null);
  const fileInputRef = useRef(null); // Ссылка на скрытый input для файлов
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useLayoutEffect(() => {
    setTitleText(sketch.title);
    setExistingImages(sketch.images || []);
  }, [sketch.title, sketch.images]);

  useEffect(() => {
    imagePreviewsRef.current = imagePreviews;
  }, [imagePreviews]);

  // Очистка URL превью при размонтировании
  useEffect(() => {
    return () => {
      imagePreviewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const onImagesChange = async (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    try {
      const compressedFiles = await Promise.all(files.map((file) => compressImage(file)));

      const newPreviews = compressedFiles.map((file) => URL.createObjectURL(file));

      setImageFiles((prev) => [...prev, ...compressedFiles]);
      setImagePreviews((prev) => [...prev, ...newPreviews]);
    } catch {
      setSaveError('Не удалось подготовить изображение для загрузки');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const onRemoveImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onRemoveExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, imageIndex) => imageIndex !== index));
  };

  const onSave = async () => {
    setSaveError(null);
    const newTitle = sanitazeContent(titleText);
    const newDescription = sanitazeContent(descriptionRef.current.innerHTML);

    try {
      const body = new FormData();
      body.append('title', newTitle);
      body.append('content', newDescription); // на бэкенде поле называется content
      body.append('keepImages', JSON.stringify(existingImages));
      imageFiles.forEach((file) => {
        body.append('images', file, file.name);
      });

      const result =
        sketch.id === ''
          ? await request('/api/posts', 'POST', body)
          : await request(`/api/posts/${sketch.id}`, 'PATCH', body);

      await dispatch(setSketchData(result.data));

      navigate(`/sketch/${result.data.id}`);
    } catch (error) {
      setSaveError(error.message || 'Не удалось сохранить публикацию');
    }
  };

  const onDelete = () =>
    dispatch(
      openModal({
        onConfirm: 'DELETE_SKETCH',
        confirmData: { sketchId: sketch.id },
      })
    );

  const onTitleChange = ({ target }) => setTitleText(target.value);

  const isCreating = sketch.id === '';

  return (
    <div className="relative bg-background p-13 text-main-text">
      {saveError && <ErrorMessage message={saveError} />}
      <Input value={titleText} onChange={onTitleChange} />
      <div
        className="mt-10 h-30 whitespace-pre-line rounded-2xl border border-border-light bg-card-bg p-3 text-main-text focus:outline-none focus:ring-2 focus:ring-accent"
        ref={descriptionRef}
        contentEditable
        suppressContentEditableWarning
      >
        {sketch.description}
      </div>

      <div className="mt-4">
        <label className="cursor-pointer text-accent underline">
          Добавить изображения
          <input
            type="file"
            accept="image/*"
            multiple
            ref={fileInputRef}
            onChange={onImagesChange}
            className="hidden"
          />
        </label>

        {(existingImages.length > 0 || imagePreviews.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-2">
            {existingImages.map((src, index) => (
              <div key={`${src}-${index}`} className="relative">
                <img
                  src={src}
                  alt={`Изображение ${index + 1}`}
                  className="h-20 w-20 rounded object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveExistingImage(index)}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white"
                  aria-label="Удалить изображение"
                >
                  ×
                </button>
              </div>
            ))}
            {imagePreviews.map((src, index) => (
              <div key={src} className="relative">
                <img
                  src={src}
                  alt={`Новое изображение ${index + 1}`}
                  className="h-20 w-20 rounded object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveImage(index)}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white"
                  aria-label="Удалить изображение"
                ></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="absolute -top-7 right-5 z-10 flex gap-3">
        <Icon iconName={'floppy-o'} text={'Сохранить изменения'} onClick={onSave} />
        <Icon iconName={'trash'} text={'Удалить этюд'} onClick={onDelete} />
      </div>
    </div>
  );
};
