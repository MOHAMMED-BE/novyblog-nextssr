export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED';

export type ArticleComment = {
    id: number;
    articleId: number;
    userId: number;
    userFullName: string;
    content: string;
    status: CommentStatus;
    createdAt: string;
    updatedAt: string;
};

export type CreateCommentPayload = {
    content: string;
};