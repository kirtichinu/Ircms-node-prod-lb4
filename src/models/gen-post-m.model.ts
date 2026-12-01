import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_post_m'}}})
export class GenPostM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'post_code',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_desig',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  postDesig?: string;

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
      columnName: 'org_type',
      dataType: 'character varying',
      dataLength: 2,
    },
  })
  orgType?: string;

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
      columnName: 'post_grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  postGrade?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_cader',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCader?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_duration',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  postDuration?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'wc_currency', dataType: 'date'},
  })
  wcCurrency?: string;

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
      columnName: 'org_unit',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  orgUnit?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'email_id',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  emailId?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'phone',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  phone?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mob',
      dataType: 'character varying',
      dataLength: 11,
    },
  })
  mob?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'fax',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  fax?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'rly_ph',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  rlyPh?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'room_no',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  roomNo?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'remarks',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  remarks?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_code_disp',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCodeDisp?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'enbl_flag', dataType: 'character', dataLength: 1},
  })
  enblFlag?: string;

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
      columnName: 'stream',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  stream?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'reporting_cadre',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  reportingCadre?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'dk', dataType: 'bigint'},
  })
  dk?: number;

  constructor(data?: Partial<GenPostM>) {
    super(data);
  }
}
