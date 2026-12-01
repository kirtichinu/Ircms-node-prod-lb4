// WARNING: composite primary key in LB3 (orderNo, issueDt, empNo).
// DefaultCrudRepository only supports a single id. Using "orderNo" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'order_m'}}})
export class OrderM extends Entity {
  @property({
    type: 'string',
    postgresql: {
      columnName: 'order_type',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  orderType?: string;

  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'order_no',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  orderNo: string;

  @property({
    type: 'date',
    required: true,
    postgresql: {columnName: 'issue_dt', dataType: 'date'},
  })
  issueDt: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'emp_no',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empNo: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'issue_by',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  issueBy?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'order_desc',
      dataType: 'character varying',
      dataLength: 2000,
    },
  })
  orderDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'trf_to_org',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  trfToOrg?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'trf_to_post',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  trfToPost?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'imp_dt', dataType: 'date'},
  })
  impDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'remarks',
      dataType: 'character varying',
      dataLength: 2000,
    },
  })
  remarks?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ord_status',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  ordStatus?: string;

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
    type: 'string',
    postgresql: {
      columnName: 'reason_type',
      dataType: 'character',
      dataLength: 1,
    },
  })
  reasonType?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cl_user',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  clUser?: string;

  @property({type: 'date', postgresql: {columnName: 'cl_at', dataType: 'date'}})
  clAt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cl_remarks',
      dataType: 'character varying',
      dataLength: 200,
    },
  })
  clRemarks?: string;

  constructor(data?: Partial<OrderM>) {
    super(data);
  }
}
