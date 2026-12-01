// WARNING: composite primary key in LB3 (cadre, rly, slno).
// DefaultCrudRepository only supports a single id. Using "cadre" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'ircms_nodal_office'}}})
export class IrcmsNodalOffice extends Entity {
  @property({
    type: 'string',
    id: true,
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
    required: true,
    postgresql: {
      columnName: 'rly',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  rly: string;

  @property({
    type: 'number',
    required: true,
    postgresql: {columnName: 'slno', dataType: 'numeric'},
  })
  slno: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'name',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  name?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'designation',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  designation?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mob',
      dataType: 'character varying',
      dataLength: 25,
    },
  })
  mob?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'e_mailid',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  eMailid?: string;

  constructor(data?: Partial<IrcmsNodalOffice>) {
    super(data);
  }
}
