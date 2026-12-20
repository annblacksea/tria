import { updateCommentData } from '../slices/comments-slice';
import { request } from '../utils/request';

export const updateCommentAsync = (commentId, text) => async (dispatch) => {
  const response = await request(`/api/comments/${commentId}`, 'PATCH', { content: text });
  if (!response.data) {
    throw new Error('Не удалось изменить комментарий');
  }
  dispatch(updateCommentData({ id: commentId, text: response.data.text }));
};
