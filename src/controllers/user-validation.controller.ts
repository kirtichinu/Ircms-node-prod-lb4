import {inject} from '@loopback/core';
import {IsolationLevel, juggler} from '@loopback/repository';
import {
  get,
  HttpErrors,
  post,
  Request,
  requestBody,
  Response,
  RestBindings,
} from '@loopback/rest';
import {createHash} from 'crypto';
import * as getmac from 'getmac';
import * as jwt from 'jsonwebtoken';

import {
  GenCadreMRepository,
  GenEmpMRepository,
  GenLctnMRepository,
  GenUserLoginsRepository,
  RefreshTokenMRepository,
  TokenMRepository,
  UsrLoginDetailsTRepository,
} from '../repositories';

export class UserValidationController {
  constructor(
    @inject('repositories.GenUserLoginsRepository')
    private genUserLoginsRepository: GenUserLoginsRepository,

    @inject('repositories.GenEmpMRepository')
    private genEmpMRepository: GenEmpMRepository,

    @inject('repositories.GenLctnMRepository')
    private genLctnMRepository: GenLctnMRepository,

    @inject('repositories.GenCadreMRepository')
    private genCadreMRepository: GenCadreMRepository,

    @inject('repositories.RefreshTokenMRepository')
    private refreshTokenMRepository: RefreshTokenMRepository,

    @inject('repositories.TokenMRepository')
    private tokenMRepository: TokenMRepository,

    @inject('repositories.UsrLoginDetailsTRepository')
    private usrLoginDetailsTRepository: UsrLoginDetailsTRepository,

    @inject('datasources.ircmsDs')
    private dataSource: juggler.DataSource,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,

    @inject(RestBindings.Http.RESPONSE)
    private response: Response,
  ) { }


  @post('/userValidation')
  async userValidation(): Promise<void> {
    this.response.status(400).send({
      message: 'This service is not in Use!',
    });
  }


  @post('/userValidationJwt')
  async userValidationJwt(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId', 'userPswd'],
            properties: {
              userId: {type: 'string'},
              userPswd: {type: 'string'},
            },
          },
        },
      },
    })
    credentials: {
      userId: string;
      userPswd: string;
    },
  ): Promise<object | void> {
    let userId = credentials.userId?.trim();
    const userPswd = credentials.userPswd;

    if (!userId || typeof userPswd !== 'string' || !userPswd) {
      return this.response.status(400).send({
        message: 'userId and userPswd are required.',
      });
    }

    if (userPswd.length < 6) {
      return this.response.status(400).send({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        message_2065: `Password must be at least of length 6 characters. Provided is of length(${userPswd.length})!`,
      });
    }

    const existingUser = await this.genUserLoginsRepository.find({
      where: {userId},
      limit: 1,
    });

    if (existingUser.length === 0) {
      const employees = await this.genEmpMRepository.find({
        where: {hrmsId: userId, empStatus: 'S'},
        limit: 1,
      });

      if (employees.length === 0) {
        return this.response.status(400).send({
          // eslint-disable-next-line @typescript-eslint/naming-convention
          message_2064: `User(${userId}) does not exists!`,
        });
      }

      userId = employees[0].empId;
    }

    // Retains the legacy password format for existing accounts.
    const hashedPassword = createHash('sha1').update(userPswd).digest('base64');

    const users = await this.genUserLoginsRepository.find({
      where: {userId, userPswd: hashedPassword},
      limit: 1,
    });

    if (users.length === 0) {
      return this.response.status(400).send({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        message_2026: `Invalid User(${userId}) or Password!`,
      });
    }

    const user = users[0];
    const location = user.lctnSlno;
    const cadre = user.deptSlno;

    const locationData = await this.genLctnMRepository.find({
      where: {lctnSlno: location},
      limit: 1,
    });

    if (locationData.length === 0) {
      return this.response.status(400).send({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        message_2066: 'Not a valid organisation!',
      });
    }

    const cadreData = await this.genCadreMRepository.find({
      where: {cadreId: cadre},
      limit: 1,
    });

    if (cadreData.length === 0) {
      return this.response.status(400).send({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        message_2067: `Not a valid Cadre(${cadre})!`,
      });
    }

    const secret = process.env.SECRET_KEY;

    if (!secret) {
      throw new Error('SECRET_KEY environment variable is not configured.');
    }

    const now = new Date();
    const payload = {
      userid: userId,
      userType: user.userType,
      location,
      cadre,
      intime: now.toISOString(),
      remaks: `${userId} last logged-in on ${now.toISOString()}`,
    };

    const accessToken = jwt.sign(payload, secret, {
      issuer: 'cris.org.in',
      subject: 'token id generate',
      audience: 'portal access token generate',
      expiresIn: '1h',
    });

    const refreshToken = jwt.sign(payload, secret, {
      issuer: 'cris.org.in',
      subject: 'token id generate',
      audience: 'portal access token generate',
      expiresIn: '60d',
    });

    const ipAddress =
      this.request.ip ?? this.request.socket?.remoteAddress ?? 'unknown';

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      await this.refreshTokenMRepository.create(
        {
          userId,
          refreshToken,
          sysDate: now.toISOString(),
          ipAddress,
          deviceId: getmac.default(),
          validFlag: 'Y',
        },
        {transaction: tx},
      );

      await this.usrLoginDetailsTRepository.create(
        {
          userId,
          loginTime: now.toISOString(),
          ipAddr: ipAddress,
        },
        {transaction: tx},
      );

      await tx.commit();
    } catch (error) {
      await tx.rollback();
      throw error;
    }
    return this.response.status(200).send({
      accessToken,
      refreshToken,
    });
  }

  @post('/generateATFromRT')
  async generateATFromRT(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId', 'refreshToken'],
            properties: {
              userId: {type: 'string'},
              refreshToken: {type: 'string'},
            },
          },
        },
      },
    })
    credentials: {
      userId: string;
      refreshToken: string;
    },
  ): Promise<object | void> {
    const userId = credentials.userId?.trim();
    const refreshToken = credentials.refreshToken;

    if (!userId || !refreshToken) {
      return this.response.status(400).send({
        message: 'userId and refreshToken are required.',
      });
    }

    const records = await this.refreshTokenMRepository.find({
      where: {userId, refreshToken},
      limit: 1,
    });

    if (records.length === 0) {
      return this.response.status(401).send({
        message: 'Invalid refresh token or userId.',
      });
    }

    const secret = process.env.SECRET_KEY;
    if (!secret) {
      throw new Error('SECRET_KEY environment variable is not configured.');
    }

    try {
      jwt.verify(refreshToken, secret, {
        issuer: 'cris.org.in',
        subject: 'token id generate',
        audience: 'portal access token generate',
      });
    } catch {
      return this.response.status(401).send({
        message: 'Invalid or expired refresh token.',
      });
    }

    // const user = await this.genUserLoginsRepository.findById(userId);
    const users = await this.genUserLoginsRepository.find({
      where: {userId},
      limit: 1,
    });

    if (users.length === 0) {
      return this.response.status(401).send({
        message: 'Invalid UserId!',
      });
    }

    const user = users[0];

    const now = new Date();
    const currentDateTime = `${now.getFullYear()}-${String(
      now.getMonth() + 1,
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.getHours()}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`; const payload = {
      userid: userId,
      userType: user.userType,
      location: user.lctnSlno,
      cadre: user.deptSlno,
      intime: currentDateTime,
      remaks: `${userId} last logged-in on ${currentDateTime}`,
    };

    const accessToken = jwt.sign(payload, secret, {
      issuer: 'cris.org.in',
      subject: 'token id generate',
      audience: 'portal access token generate',
      expiresIn: '1h',
    });

    return this.response.status(200).send({accessToken});
  }
  @post('/userOut')
  async userOut(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId'],
            properties: {
              userId: {type: 'string'},
            },
          },
        },
      },
    })
    credentials: {
      userId: string;
    },
  ): Promise<object | void> {
    const userId = credentials.userId?.trim();

    if (!userId) {
      return this.response.status(400).send({
        message: 'userId is required.',
      });
    }

    const tokens = await this.tokenMRepository.find({
      where: {userid: userId},
    });

    if (tokens.length === 0) {
      return this.response.status(200).send({
        message: 'No such user exist.',
      });
    }

    await this.tokenMRepository.deleteAll({
      userid: userId,
    });

    return this.response.status(200).send({
      message: 'Log out successfully.',
    });
  }
  @post('/signOutFromAllDevice')
  async signOutFromAllDevice(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId'],
            properties: {
              userId: {type: 'string'},
            },
          },
        },
      },
    })
    credentials: {
      userId: string;
    },
  ): Promise<object | void> {
    const userId = credentials.userId?.trim();

    if (!userId) {
      return this.response.status(400).send({
        message: 'userId is required.',
      });
    }

    const ipAddress =
      this.request.ip ?? this.request.socket?.remoteAddress ?? 'unknown';

    let deviceId: string;

    try {
      deviceId = getmac.default();
    } catch {
      return this.response.status(400).send({
        message: 'Device not identified',
      });
    }
    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const matchingRecords = await this.refreshTokenMRepository.find(
        {
          where: {userId, ipAddress, deviceId},
          limit: 1,
        },
        {transaction: tx},
      );

      if (matchingRecords.length === 0) {
        await tx.rollback();
        return this.response.status(400).send({
          message: 'Device not identified',
        });
      }

      await this.refreshTokenMRepository.deleteAll(
        {userId},
        {transaction: tx},
      );

      await tx.commit();
    } catch (error) {
      await tx.rollback();
      throw error;
    }
    return this.response.status(200).send({
      message: 'Success!',
    });
  }
  @post('/signOutFromSingleDevice')
  async signOutFromSingleDevice(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId'],
            properties: {
              userId: {type: 'string'},
            },
          },
        },
      },
    })
    credentials: {
      userId: string;
    },
  ): Promise<object | void> {
    const userId = credentials.userId?.trim();

    if (!userId) {
      return this.response.status(400).send({
        message: 'userId is required.',
      });
    }

    const ipAddress =
      this.request.ip ?? this.request.socket?.remoteAddress ?? 'unknown';

    let deviceId: string;

    try {
      deviceId = getmac.default();
    } catch {
      return this.response.status(400).send({
        message: 'Device not identified',
      });
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const matchingRecords = await this.refreshTokenMRepository.find(
        {
          where: {userId, ipAddress, deviceId},
          limit: 1,
        },
        {transaction: tx},
      );

      if (matchingRecords.length === 0) {
        await tx.rollback();
        return this.response.status(400).send({
          message: 'Device not identified',
        });
      }

      await this.refreshTokenMRepository.deleteAll(
        {userId, ipAddress, deviceId},
        {transaction: tx},
      );

      await tx.commit();
    } catch (error) {
      await tx.rollback();
      throw error;
    }

    return this.response.status(200).send({message: 'Success!'});

  }
  @get('/decodeRefreshAndAccessToken')
  decodeRefreshAndAccessToken(
    @inject(RestBindings.Http.REQUEST) request: Request,
  ): object {
    const user = (request as Request & {user?: object}).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user information not available.',
      );
    }

    return user;
  }
}
