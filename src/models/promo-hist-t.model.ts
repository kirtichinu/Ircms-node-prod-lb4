import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'promo_hist_t'}}})
export class PromoHistT extends Entity {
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
      columnName: 'plc_grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  plcGrade?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'plc_dt', dataType: 'date'},
  })
  plcDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ord_no',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  ordNo?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'ord_dt', dataType: 'date'},
  })
  ordDt?: string;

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
    type: 'date',
    postgresql: {columnName: 'date_stamp', dataType: 'date'},
  })
  dateStamp?: string;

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
    type: 'date',
    postgresql: {columnName: 'date_update', dataType: 'date'},
  })
  dateUpdate?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'doc_id', dataType: 'numeric'},
  })
  docId?: number;

  constructor(data?: Partial<PromoHistT>) {
    super(data);
  }
}
