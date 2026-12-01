import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'post_lctn_m'}}})
export class PostLctnM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'lctn_code',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  lctnCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'lctn_nm',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  lctnNm?: string;

  constructor(data?: Partial<PostLctnM>) {
    super(data);
  }
}
