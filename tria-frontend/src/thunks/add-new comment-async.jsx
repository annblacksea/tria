import { addComment } from '../slices/comments-slice';
import { request } from '../utils';

export const addNewCommentAsync = (sketchId, text) => async (dispatch) => {
  const response = await request(`/api/posts/${sketchId}/comments`, 'POST', { content: text });
  if (!response.data) {
    throw new Error('Не удалось добавить комментарий');
  }
  dispatch(addComment(response.data));
};
