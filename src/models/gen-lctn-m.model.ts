import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_lctn_m'}}})
export class GenLctnM extends Entity {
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
    postgresql: {
      columnName: 'lctn_code',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  lctnCode?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'lctn_type', dataType: 'character', dataLength: 2},
  })
  lctnType?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  lctnDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_seq',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  lctnSeq?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'prnt_lctn_slno',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  prntLctnSlno?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'inc_type',
      dataType: 'character varying',
      dataLength: 3,
    },
  })
  incType?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_addr',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  lctnAddr?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'carr_flag',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  carrFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'wag_flag',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  wagFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'gis_inc', dataType: 'character', dataLength: 1},
  })
  gisInc?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'bg_flag', dataType: 'character', dataLength: 1},
  })
  bgFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'mg_flag', dataType: 'character', dataLength: 1},
  })
  mgFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'ng_flag', dataType: 'character', dataLength: 1},
  })
  ngFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'wg_pu_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  wgPuFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'num_code',
      dataType: 'character varying',
      dataLength: 2,
    },
  })
  numCode?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_sub_type',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  lctnSubType?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'rsp_owner_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  rspOwnerFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'staf_strn_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  stafStrnFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'roh_flag', dataType: 'character', dataLength: 1},
  })
  rohFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'roh_cat', dataType: 'character', dataLength: 1},
  })
  rohCat?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'cc_flag', dataType: 'character', dataLength: 1},
  })
  ccFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'cc_cat', dataType: 'character', dataLength: 1},
  })
  ccCat?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'sl_flag', dataType: 'character', dataLength: 1},
  })
  slFlag?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'sl_cat', dataType: 'character', dataLength: 1},
  })
  slCat?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'dep_flag', dataType: 'character', dataLength: 1},
  })
  depFlag?: string;

  constructor(data?: Partial<GenLctnM>) {
    super(data);
  }
}
