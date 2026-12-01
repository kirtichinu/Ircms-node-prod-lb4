import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_lctn_type_m'}}})
export class GenLctnTypeM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'lctn_type',
      dataType: 'character varying',
      dataLength: 2,
    },
  })
  lctnType: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_type_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  lctnTypeDesc?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'lcnt_type_lvl', dataType: 'numeric'},
  })
  lcntTypeLvl?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'prtn_lctn_type',
      dataType: 'character varying',
      dataLength: 2,
    },
  })
  prtnLctnType?: string;

  constructor(data?: Partial<GenLctnTypeM>) {
    super(data);
  }
}
