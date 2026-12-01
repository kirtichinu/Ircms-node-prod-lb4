import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_award_m'}}})
export class GenAwardM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'award_code',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  awardCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'award_short',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  awardShort?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'award_long',
      dataType: 'character varying',
      dataLength: 500,
    },
  })
  awardLong?: string;

  constructor(data?: Partial<GenAwardM>) {
    super(data);
  }
}
