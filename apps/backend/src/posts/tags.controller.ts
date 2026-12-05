import { Controller, Get, Header } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { PostsService } from './posts.service.js';
import { tagListResponseSchema } from './schemas.js';
import type { TagResponse } from './schemas.js';

@ApiTags('tags')
@Controller('tags')
export class TagsController {
  constructor(private readonly postsService: PostsService) {}

  @Public()
  @Get()
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'List all tags' })
  @ApiOkResponse({ description: 'Tags', standardSchema: tagListResponseSchema })
  list(): Promise<TagResponse[]> {
    return this.postsService.listTags();
  }
}
