// WARNING: composite primary key in LB3 (empRuidNo, trngName, fromDt).
// DefaultCrudRepository only supports a single id. Using "empRuidNo" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_training_info'}}})
export class EmpTrainingInfo extends Entity {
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
      columnName: 'trng_name',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  trngName: string;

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
      columnName: 'lctn_dtl',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  lctnDtl?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'country',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  country?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'purp',
      dataType: 'character varying',
      dataLength: 3000,
    },
  })
  purp?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'inst_nm',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  instNm?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'posted', dataType: 'character', dataLength: 1},
  })
  posted?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'sl_no', dataType: 'numeric'},
  })
  slNo?: number;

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
    postgresql: {columnName: 'create_date', dataType: 'date'},
  })
  createDate?: string;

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
    postgresql: {columnName: 'update_date', dataType: 'date'},
  })
  updateDate?: string;

  constructor(data?: Partial<EmpTrainingInfo>) {
    super(data);
  }
}
