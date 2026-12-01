import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'post_stream_m'}}})
export class PostStreamM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'stream_id',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  streamId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'stream_short_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  streamShortDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'stream_long_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  streamLongDesc?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'cadre_id',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  cadreId?: string;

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

  constructor(data?: Partial<PostStreamM>) {
    super(data);
  }
}
