import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request } from 'express';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    // Only successful controller results are wrapped; Nest's error responses stay errors.
    return next.handle().pipe(map((data: unknown) => ({
      success: true,
      path: req.path,
      data,
      timestamp: new Date().toISOString(),
    })));
  }
}
