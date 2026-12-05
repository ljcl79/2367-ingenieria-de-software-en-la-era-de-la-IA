import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { Public } from './public.decorator.js';
import { signInSchema, tokenResponseSchema } from './schemas.js';
import type { SignInInput, TokenResponse } from './schemas.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('tokens')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Sign in and get an access token' })
  @ApiOkResponse({
    description: 'Access token',
    standardSchema: tokenResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'Invalid body' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  signIn(
    @Body({ schema: signInSchema }) input: SignInInput,
  ): Promise<TokenResponse> {
    return this.authService.signIn(input);
  }
}
