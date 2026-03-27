import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { NextFunction, Response } from "express";

import { AuthenticatedRequest, JwtPayload } from "./auth.types";

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  use(
    request: AuthenticatedRequest,
    _response: Response,
    next: NextFunction,
  ) {
    const authorization = request.headers.authorization;

    if (!authorization) {
      next();
      return;
    }

    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedException("Authorization header must use Bearer token.");
    }

    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      request.auth = payload;
      request.tenantId = payload.tenantId ?? payload.tenant_id;
      next();
    } catch {
      throw new UnauthorizedException("Invalid or expired token.");
    }
  }
}
