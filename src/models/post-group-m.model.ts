import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'post_group_m'}}})
export class PostGroupM extends Entity {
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
      columnName: 'post_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  postDesc?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'disp_ord', dataType: 'numeric'},
  })
  dispOrd?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cadre',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  cadre?: string;

  constructor(data?: Partial<PostGroupM>) {
    super(data);
  }
}
