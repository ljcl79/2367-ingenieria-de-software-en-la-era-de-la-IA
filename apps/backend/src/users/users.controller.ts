import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import type { JwtPayload } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { createUserSchema, userResponseSchema } from './schemas.js';
import type { CreateUserInput, UserResponse } from './schemas.js';
import { toUserResponse } from './user.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Register a user' })
  @ApiCreatedResponse({
    description: 'User created',
    standardSchema: userResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'Invalid body' })
  @ApiConflictResponse({ description: 'Email already registered' })
  async create(
    @Body({ schema: createUserSchema }) input: CreateUserInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UserResponse> {
    const user = await this.usersService.create(input);
    response.location(`/users/${user.id}`);
    return toUserResponse(user);
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the signed-in user' })
  @ApiOkResponse({
    description: 'Signed-in user',
    standardSchema: userResponseSchema,
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid token' })
  async me(@CurrentUser() { sub }: JwtPayload): Promise<UserResponse> {
    const user = await this.usersService.findById(sub);
    if (!user) {
      // A valid token can outlive its user: the user may be gone.
      throw new UnauthorizedException('Invalid token');
    }
    return toUserResponse(user);
  }
}
