import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_trg_m'}}})
export class GenTrgM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'trg_code',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  trgCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'trg_short',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  trgShort?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'trg_long',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  trgLong?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'fr_flag', dataType: 'character', dataLength: 1},
  })
  frFlag?: string;

  constructor(data?: Partial<GenTrgM>) {
    super(data);
  }
}
