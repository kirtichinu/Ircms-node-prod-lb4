// WARNING: composite primary key in LB3 (empCode, fcCode).
// DefaultCrudRepository only supports a single id. Using "empCode" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_fmly_const'}}})
export class EmpFmlyConst extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'emp_code',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empCode: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'fc_code',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  fcCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'dtls',
      dataType: 'character varying',
      dataLength: 2000,
    },
  })
  dtls?: string;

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

  constructor(data?: Partial<EmpFmlyConst>) {
    super(data);
  }
}
