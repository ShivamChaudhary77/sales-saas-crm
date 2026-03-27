import { Body, Controller, Get, Post, Req } from "@nestjs/common";

import { AuthenticatedRequest } from "./auth.types";
import { LoginDto } from "./dto/login.dto";
import { SignupDto } from "./dto/signup.dto";
import { AuthService } from "./auth.service";
import { Public } from "./public.decorator";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("signup")
  signup(@Body() body: SignupDto) {
    return this.authService.signup(body);
  }

  @Public()
  @Post("login")
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Get("me")
  me(@Req() request: AuthenticatedRequest) {
    return this.authService.getCurrentUser(request.auth.sub, request.tenantId);
  }
}
