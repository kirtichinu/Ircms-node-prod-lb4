// WARNING: composite primary key in LB3 (userid, intime).
// DefaultCrudRepository only supports a single id. Using "userid" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'token_m'}}})
export class TokenM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'userId',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userid: string;

  @property({
    type: 'date',
    required: true,
    postgresql: {columnName: 'inTime', dataType: 'timestamp without time zone'},
  })
  intime: string;

  @property({
    type: 'date',
    postgresql: {
      columnName: 'outTime',
      dataType: 'timestamp without time zone',
    },
  })
  outtime?: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'tokenVal',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  tokenval: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'remaks',
      dataType: 'character varying',
      dataLength: 200,
    },
  })
  remaks?: string;

  constructor(data?: Partial<TokenM>) {
    super(data);
  }
}
