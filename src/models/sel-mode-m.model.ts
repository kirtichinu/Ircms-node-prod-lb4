import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'sel_mode_m'}}})
export class SelModeM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'mode_id',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  modeId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mode_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  modeDesc?: string;

  constructor(data?: Partial<SelModeM>) {
    super(data);
  }
}
