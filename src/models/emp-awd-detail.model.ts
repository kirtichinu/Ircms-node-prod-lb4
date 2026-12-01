// WARNING: composite primary key in LB3 (empRuidNo, awdName, rcptDt).
// DefaultCrudRepository only supports a single id. Using "empRuidNo" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_awd_detail'}}})
export class EmpAwdDetail extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'emp_ruid_no',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empRuidNo: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'awd_name',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  awdName: string;

  @property({
    type: 'date',
    required: true,
    postgresql: {columnName: 'rcpt_dt', dataType: 'date'},
  })
  rcptDt: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'achvmt',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  achvmt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_code',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCode?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'desg',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  desg?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'org',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  org?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  lctn?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'grp_flag', dataType: 'character', dataLength: 1},
  })
  grpFlag?: string;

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

  @property({
    type: 'number',
    postgresql: {columnName: 'sl_no', dataType: 'numeric'},
  })
  slNo?: number;

  constructor(data?: Partial<EmpAwdDetail>) {
    super(data);
  }
}
