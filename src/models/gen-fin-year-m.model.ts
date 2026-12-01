import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_fin_year_m'}}})
export class GenFinYearM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'fin_year',
      dataType: 'character varying',
      dataLength: 8,
    },
  })
  finYear: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'from_year',
      dataType: 'character varying',
      dataLength: 4,
    },
  })
  fromYear?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'to_year',
      dataType: 'character varying',
      dataLength: 4,
    },
  })
  toYear?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'prev_fin_year',
      dataType: 'character varying',
      dataLength: 8,
    },
  })
  prevFinYear?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'crnt_fin_year_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  crntFinYearFlag?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'fin_seq', dataType: 'numeric'},
  })
  finSeq?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'fin_short',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  finShort?: string;

  constructor(data?: Partial<GenFinYearM>) {
    super(data);
  }
}
