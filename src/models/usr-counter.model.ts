import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'usr_counter'}}})
export class UsrCounter extends Entity {
  @property({
    type: 'date',
    id: true,
    required: true,
    postgresql: {columnName: 'dt_from', dataType: 'date'},
  })
  dtFrom: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'count', dataType: 'numeric'},
  })
  count?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'count_type',
      dataType: 'character',
      dataLength: 1,
    },
  })
  countType?: string;

  constructor(data?: Partial<UsrCounter>) {
    super(data);
  }
}
