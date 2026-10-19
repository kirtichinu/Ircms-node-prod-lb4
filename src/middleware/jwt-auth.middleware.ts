
import {Middleware, Request, Response} from '@loopback/rest';
import {verifyAccessToken} from './access-token';

const PUBLIC_ROUTES = new Set([
  '/ping',
  '/userValidationJwt',
  '/generateATFromRT',
]);

export const jwtAuthMiddleware: Middleware = async (
  middlewareCtx,
  next,
) => {
  const {request, response} = middlewareCtx;
  const path = request.path;

  if (PUBLIC_ROUTES.has(path)) {
    return next();
  }

  const userId = request.header('x-auth-userId');
  const token = request.header('x-auth-token');

  if (!userId || !token) {
    response.status(401).send({
      error: {message: 'Missing user ID or access token.'},
    });
    return;
  }

  try {
    const payload = verifyAccessToken(token);

    if (payload.userid !== userId) {
      response.status(401).send({
        error: {message: 'User ID does not match the access token.'},
      });
      return;
    }

    (request as Request & {user?: typeof payload}).user = payload;

    return next();
  } catch {
    response.status(401).send({
      error: {message: 'Invalid or expired access token.'},
    });
    return;
  }
};
