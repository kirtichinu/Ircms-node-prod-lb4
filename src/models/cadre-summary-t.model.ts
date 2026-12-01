// WARNING: composite primary key in LB3 (orgNm, cadre, rowHead, colHead).
// DefaultCrudRepository only supports a single id. Using "orgNm" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'cadre_summary_t'}}})
export class CadreSummaryT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'org_nm',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  orgNm: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cadre',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  cadre?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'row_head',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  rowHead?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'col_head',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  colHead?: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'remarks',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  remarks: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'user_by',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userBy: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'date_stamp',
      dataType: 'timestamp without time zone',
    },
  })
  dateStamp: string;

  constructor(data?: Partial<CadreSummaryT>) {
    super(data);
  }
}
