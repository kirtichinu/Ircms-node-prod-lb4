import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_user_m'}}})
export class GenUserLogins extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'user_name',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  userName?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'user_type', dataType: 'character', dataLength: 1},
  })
  userType?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'user_pswd',
      dataType: 'character varying',
      dataLength: 64,
    },
  })
  userPswd?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_slno',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  lctnSlno?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'dept_slno',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  deptSlno?: string;

  constructor(data?: Partial<GenUserLogins>) {
    super(data);
  }
}
