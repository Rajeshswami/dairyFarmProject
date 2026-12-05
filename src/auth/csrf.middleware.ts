import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';

import { Request, Response, NextFunction } from 'express';

import { randomBytes } from 'crypto';

import { getCsrfCookieOptions } from '../common/utils/cookie-options.util';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    let csrfToken = req.cookies?.csrf_token;

    if (!csrfToken) {
      csrfToken = randomBytes(32).toString('hex');

      res.cookie(
        'csrf_token',
        csrfToken,
        getCsrfCookieOptions(24 * 60 * 60 * 1000),
      );
    }

    next();
  }
}
