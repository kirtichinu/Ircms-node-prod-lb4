import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'post_duration'}}})
export class PostDuration extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'cat_id',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  catId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cat_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  catDesc?: string;

  constructor(data?: Partial<PostDuration>) {
    super(data);
  }
}
