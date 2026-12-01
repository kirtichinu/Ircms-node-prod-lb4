// WARNING: composite primary key in LB3 (ruidNo, courseName).
// DefaultCrudRepository only supports a single id. Using "ruidNo" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_quali_detail'}}})
export class EmpQualiDetail extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'ruid_no',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  ruidNo: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'course_name',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  courseName: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'study_area',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  studyArea?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'frm_dt', dataType: 'date'},
  })
  frmDt?: string;

  @property({type: 'date', postgresql: {columnName: 'to_dt', dataType: 'date'}})
  toDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'inst_nm',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  instNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'inst_lctn',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  instLctn?: string;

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

  constructor(data?: Partial<EmpQualiDetail>) {
    super(data);
  }
}
