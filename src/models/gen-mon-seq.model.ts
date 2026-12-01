import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'gen_mon_seq'}}})
export class GenMonSeq extends Entity {
  @property({
    type: 'number',
    id: true,
    required: true,
    postgresql: {columnName: 'mon_seq', dataType: 'numeric'},
  })
  monSeq: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mon_name',
      dataType: 'character varying',
      dataLength: 3,
    },
  })
  monName?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'mon_fnam',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  monFnam?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'fin_seq', dataType: 'numeric'},
  })
  finSeq?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'prev_mon_seq', dataType: 'numeric'},
  })
  prevMonSeq?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'pmon_seq', dataType: 'numeric'},
  })
  pmonSeq?: number;

  constructor(data?: Partial<GenMonSeq>) {
    super(data);
  }
}
