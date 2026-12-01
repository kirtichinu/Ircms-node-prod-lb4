// WARNING: composite primary key in LB3 (empId, orgSlno).
// DefaultCrudRepository only supports a single id. Using "empId" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_org_pref_t'}}})
export class EmpOrgPrefT extends Entity {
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
    type: 'string',
    postgresql: {
      columnName: 'org_slno',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  orgSlno?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'pref_no', dataType: 'numeric', dataLength: 2},
  })
  prefNo?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'create_user',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  createUser?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'create_time_stamp',
      dataType: 'timestamp without time zone',
      dataLength: 10,
    },
  })
  createTimeStamp?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'update_user',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  updateUser?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'update_time_stamp',
      dataType: 'timestamp without time zone',
      dataLength: 10,
    },
  })
  updateTimeStamp?: string;

  constructor(data?: Partial<EmpOrgPrefT>) {
    super(data);
  }
}
