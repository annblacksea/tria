import { deleteCommentData } from '../slices/comments-slice';
import { request } from '../utils/request';

export const removeCommentAsync = (commentId) => async (dispatch) => {
  await request(`/api/comments/${commentId}`, 'DELETE');
  dispatch(deleteCommentData(commentId));
};
