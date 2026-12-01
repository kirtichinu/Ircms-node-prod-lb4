// WARNING: composite primary key in LB3 (userId, cadre).
// DefaultCrudRepository only supports a single id. Using "userId" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'user_cader_map_m'}}})
export class UserCaderMapM extends Entity {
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
    required: true,
    postgresql: {
      columnName: 'cadre',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  cadre: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'enble_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  enbleFlag?: string;

  constructor(data?: Partial<UserCaderMapM>) {
    super(data);
  }
}
