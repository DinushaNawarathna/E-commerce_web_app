import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Controller waladi logged user gannawa: @CurrentUser()
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);