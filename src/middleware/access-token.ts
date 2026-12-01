import * as jwt from 'jsonwebtoken';

export interface AccessTokenPayload extends jwt.JwtPayload {
  userid: string;
  userType: string;
  location: string;
  cadre?: string;
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const secret = process.env.SECRET_KEY;

  if (!secret) {
    throw new Error('SECRET_KEY environment variable is not configured.');
  }

  const decoded = jwt.verify(token, secret, {
    issuer: 'cris.org.in',
    audience: 'portal access token generate',
  });

  if (
    typeof decoded === 'string' ||
    typeof decoded.userid !== 'string' ||
    typeof decoded.userType !== 'string' ||
    typeof decoded.location !== 'string'
  ) {
    throw new jwt.JsonWebTokenError('Invalid access-token payload.');
  }

  return decoded as AccessTokenPayload;
}
