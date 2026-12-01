import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'refresh_token_m'}}})
export class RefreshTokenM extends Entity {
  @property({
    type: 'string',
    postgresql: {columnName: 'dk_id', dataType: 'character varying'},
  })
  dkId?: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'userid',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {columnName: 'refresh_token', dataType: 'character varying'},
  })
  refreshToken: string;

  @property({
    type: 'date',
    id: true,
    required: true,
    postgresql: {
      columnName: 'sysdate',
      dataType: 'timestamp without time zone',
    },
  })
  sysDate: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ip_address',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  ipAddress?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'device_id',
      dataType: 'character varying',
      dataLength: 200,
    },
  })
  deviceId?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'valid_flag',
      dataType: 'character varying',
      dataLength: 1,
    },
  })
  validFlag?: string;

  constructor(data?: Partial<RefreshTokenM>) {
    super(data);
  }
}
