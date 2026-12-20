export function mapComment(comment) {
  return {
    id: comment.id,
    authorLogin: comment.author?.login || null,
    userId: comment.author?.id || comment.author?.toString() || null,
    text: comment.content,
    createdAt: comment.createdAt,
  };
}
