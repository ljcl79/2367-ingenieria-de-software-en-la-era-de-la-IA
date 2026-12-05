import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import type { JwtPayload } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { PostsService } from './posts.service.js';
import {
  commentPageResponseSchema,
  commentResponseSchema,
  createCommentSchema,
  listPostsSchema,
  paginationSchema,
  postIdSchema,
  postPageResponseSchema,
} from './schemas.js';
import type {
  CommentResponse,
  CreateCommentInput,
  ListPostsQuery,
  Page,
  PaginationQuery,
  PostResponse,
} from './schemas.js';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Public()
  @Get()
  // `likedByMe` depends on the token, so shared caches must not reuse it.
  @Header('Cache-Control', 'private, no-cache')
  @Header('Vary', 'Authorization')
  @ApiOperation({ summary: 'List the feed (token optional)' })
  @ApiOkResponse({
    description: 'A page of posts',
    standardSchema: postPageResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'Invalid query' })
  list(
    @Query({ schema: listPostsSchema }) query: ListPostsQuery,
    @CurrentUser() user: JwtPayload | undefined,
  ): Promise<Page<PostResponse>> {
    return this.postsService.list(query, user?.sub);
  }

  @Put(':id/likes/me')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Like a post' })
  @ApiNoContentResponse({ description: 'Liked' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  like(
    @Param('id', { schema: postIdSchema }) id: string,
    @CurrentUser() { sub }: JwtPayload,
  ): Promise<void> {
    return this.postsService.like(id, sub);
  }

  @Delete(':id/likes/me')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove my like' })
  @ApiNoContentResponse({ description: 'Not liked' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  unlike(
    @Param('id', { schema: postIdSchema }) id: string,
    @CurrentUser() { sub }: JwtPayload,
  ): Promise<void> {
    return this.postsService.unlike(id, sub);
  }

  @Public()
  @Get(':id/comments')
  @Header('Cache-Control', 'no-cache')
  @ApiOperation({ summary: 'List the comments of a post, oldest first' })
  @ApiOkResponse({
    description: 'A page of comments',
    standardSchema: commentPageResponseSchema,
  })
  @ApiNotFoundResponse({ description: 'Post not found' })
  listComments(
    @Param('id', { schema: postIdSchema }) id: string,
    @Query({ schema: paginationSchema }) query: PaginationQuery,
  ): Promise<Page<CommentResponse>> {
    return this.postsService.listComments(id, query);
  }

  @Post(':id/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Comment on a post' })
  @ApiCreatedResponse({
    description: 'Comment created',
    standardSchema: commentResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'Invalid body' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  @ApiNotFoundResponse({ description: 'Post not found' })
  async addComment(
    @Param('id', { schema: postIdSchema }) id: string,
    @Body({ schema: createCommentSchema }) input: CreateCommentInput,
    @CurrentUser() { sub }: JwtPayload,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CommentResponse> {
    const comment = await this.postsService.addComment(id, sub, input);
    response.location(`/posts/${id}/comments/${comment.id}`);
    return comment;
  }
}
