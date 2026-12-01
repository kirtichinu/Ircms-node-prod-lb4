import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_cadre_m'}}})
export class GenCadreM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'cadre_id',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  cadreId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cadre_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  cadreDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'dept_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  deptDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'go_live_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  goLiveFlag?: string;

  constructor(data?: Partial<GenCadreM>) {
    super(data);
  }
}
