import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {postgresql: {schema: 'ircms', table: 'usr_login_details_t'}},
})
export class UsrLoginDetailsT extends Entity {
  @property({
    type: 'string',
    id: true,
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'login_time', dataType: 'date'},
  })
  loginTime?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'logout_time', dataType: 'date'},
  })
  logoutTime?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ip_addr',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  ipAddr?: string;

  constructor(data?: Partial<UsrLoginDetailsT>) {
    super(data);
  }
}
