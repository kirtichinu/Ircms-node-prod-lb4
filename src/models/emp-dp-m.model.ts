import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_dp_m'}}})
export class EmpDpM extends Entity {
  @property({
    type: 'string',
    id: true,
    postgresql: {
      columnName: 'emp_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empId: string;

  @property({
    type: 'buffer',
    postgresql: {columnName: 'photo', dataType: 'bytea'},
  })
  photo?: Buffer;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'date_stamp', dataType: 'date'},
  })
  dateStamp?: string;

  constructor(data?: Partial<EmpDpM>) {
    super(data);
  }
}
