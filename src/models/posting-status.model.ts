import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'posting_status'}}})
export class PostingStatus extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'status_code',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  statusCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'status_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  statusDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'history_flag',
      dataType: 'character',
      dataLength: 1,
    },
  })
  historyFlag?: string;

  constructor(data?: Partial<PostingStatus>) {
    super(data);
  }
}
