// WARNING: composite primary key in LB3 (lctnSlno, reportingYear, reportingMonSeq, userId).
// DefaultCrudRepository only supports a single id. Using "lctnSlno" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'monthly_status_t'}}})
export class MonthlyStatusT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'lctn_slno',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  lctnSlno: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'reporting_year',
      dataType: 'character varying',
      dataLength: 4,
    },
  })
  reportingYear: string;

  @property({
    type: 'number',
    required: true,
    postgresql: {columnName: 'reporting_mon_seq', dataType: 'numeric'},
  })
  reportingMonSeq: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'trnsfr_post_order_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  trnsfrPostOrderFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'training_order_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  trainingOrderFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'award_order_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  awardOrderFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'contact_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  contactFlag?: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'date_stamp', dataType: 'date'},
  })
  dateStamp?: string;

  constructor(data?: Partial<MonthlyStatusT>) {
    super(data);
  }
}
