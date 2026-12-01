// WARNING: composite primary key in LB3 (empNo, postCode, fromDt).
// DefaultCrudRepository only supports a single id. Using "empNo" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_posting_del'}}})
export class EmpPostingDel extends Entity {
  @property({
    type: 'string',
    id: true,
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
    required: true,
    postgresql: {
      columnName: 'post_code',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCode: string;

  @property({
    type: 'date',
    required: true,
    postgresql: {columnName: 'from_dt', dataType: 'date'},
  })
  fromDt: string;

  @property({type: 'date', postgresql: {columnName: 'to_dt', dataType: 'date'}})
  toDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'posting_status',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  postingStatus?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'emp_posting_counter', dataType: 'numeric'},
  })
  empPostingCounter?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'post_holder_counter', dataType: 'numeric'},
  })
  postHolderCounter?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_full_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  postFullDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'org_nm',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  orgNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'org_unit',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  orgUnit?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'location',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  location?: string;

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
    type: 'date',
    postgresql: {columnName: 'issue_dt', dataType: 'date'},
  })
  issueDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'rlv_order_no',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  rlvOrderNo?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'jng_order_no',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  jngOrderNo?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'entry_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  entryFlag?: string;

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
      columnName: 'jng_day_part',
      dataType: 'character',
      dataLength: 2,
    },
  })
  jngDayPart?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'rlv_user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  rlvUserId?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'rlv_date_stamp', dataType: 'date'},
  })
  rlvDateStamp?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'dk', dataType: 'numeric'},
  })
  dk?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'achievement',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  achievement?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'deletion_reason',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  deletionReason?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'created_by',
      dataType: 'character varying',
      dataLength: 30,
    },
  })
  createdBy?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'created_on', dataType: 'date'},
  })
  createdOn?: string;

  constructor(data?: Partial<EmpPostingDel>) {
    super(data);
  }
}
