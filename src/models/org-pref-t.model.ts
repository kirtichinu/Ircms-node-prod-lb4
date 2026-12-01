// WARNING: composite primary key in LB3 (empId, prefNo, orgSlno).
// DefaultCrudRepository only supports a single id. Using "empId" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'org_pref_t'}}})
export class OrgPrefT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'emp_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empId: string;

  @property({
    type: 'number',
    required: true,
    postgresql: {columnName: 'pref_no', dataType: 'numeric'},
  })
  prefNo: number;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'org_slno',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  orgSlno: string;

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

  constructor(data?: Partial<OrgPrefT>) {
    super(data);
  }
}
