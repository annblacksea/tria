export function mapPost(post) {
  const author = post.author;

  return {
    id: post.id,
    title: post.title,
    description: post.content,
    publishedAt: post.createdAt,
    images: post.images,
    authorId: author?._id?.toString() || author?.toString() || null,
    authorLogin: author?.login || null,
  };
}
