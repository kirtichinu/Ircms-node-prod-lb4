// WARNING: composite primary key in LB3 (empId, dk).
// DefaultCrudRepository only supports a single id. Using "empId" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_emp_m'}}})
export class GenEmpM extends Entity {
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
    type: 'string',
    postgresql: {
      columnName: 'emp_nm',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  empNm?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'sex', dataType: 'character', dataLength: 1},
  })
  sex?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'emp_cat',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  empCat?: string;

  @property({type: 'date', postgresql: {columnName: 'dob', dataType: 'date'}})
  dob?: string;

  @property({type: 'date', postgresql: {columnName: 'doits', dataType: 'date'}})
  doits?: string;

  @property({type: 'date', postgresql: {columnName: 'dor', dataType: 'date'}})
  dor?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'sel_mode',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  selMode?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'batch', dataType: 'numeric'},
  })
  batch?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  grade?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'phone_off',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  phoneOff?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'phone_resi',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  phoneResi?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mob',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  mob?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'email_off',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  emailOff?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'email_pers',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  emailPers?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'work_pref1',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  workPref1?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'work_pref2',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  workPref2?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'work_pref3',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  workPref3?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'remark',
      dataType: 'character varying',
      dataLength: 2000,
    },
  })
  remark?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'sr_order_no', dataType: 'numeric'},
  })
  srOrderNo?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'emp_status',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  empStatus?: string;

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
      columnName: 'pan',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  pan?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'pf',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  pf?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'passport',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  passport?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'uid_no',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  uidNo?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'salutation',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  salutation?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'sb_no',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  sbNo?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'm_status', dataType: 'character', dataLength: 1},
  })
  mStatus?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'resid_add',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  residAdd?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lien_rly',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  lienRly?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'grp', dataType: 'character', dataLength: 1},
  })
  grp?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'f_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  fNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'm_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  mNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'l_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  lNm?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'grpb_apt_dt', dataType: 'date'},
  })
  grpbAptDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'crnt_org',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  crntOrg?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'father_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  fatherNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'spouse_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  spouseNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'bld_grp',
      dataType: 'character varying',
      dataLength: 3,
    },
  })
  bldGrp?: string;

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
      columnName: 'mother_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  motherNm?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'initials',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  initials?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'home_town',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  homeTown?: string;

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

  @property({
    type: 'string',
    postgresql: {
      columnName: 'p_addr',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  pAddr?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'vac_year',
      dataType: 'character varying',
      dataLength: 7,
    },
  })
  vacYear?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'dpc_date_grpa', dataType: 'date'},
  })
  dpcDateGrpa?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'p_addr_contact',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  pAddrContact?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ipas_emp_no',
      dataType: 'character varying',
      dataLength: 40,
    },
  })
  ipasEmpNo?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'pran',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  pran?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ipas_emp_id',
      dataType: 'character varying',
      dataLength: 30,
    },
  })
  ipasEmpId?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'hrms_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  hrmsId?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'dk', dataType: 'bigint'},
  })
  dk?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'hrms_designation',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  hrmsDesignation?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'hrms_bill_unit',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  hrmsBillUnit?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'hrms_org',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  hrmsOrg?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'dor_user_by',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  dorUserBy?: string;

  @property({
    type: 'date',
    postgresql: {
      columnName: 'dor_timestamp',
      dataType: 'timestamp without time zone',
    },
  })
  dorTimestamp?: string;

  constructor(data?: Partial<GenEmpM>) {
    super(data);
  }
}
