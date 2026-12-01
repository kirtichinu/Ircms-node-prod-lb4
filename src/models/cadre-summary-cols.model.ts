import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'cadre_summary_cols'}}})
export class CadreSummaryCols extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'col_head',
      dataType: 'character varying',
      dataLength: 10,
    },
  })
  colHead: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'col_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  colDesc: string;

  @property({
    type: 'number',
    required: true,
    postgresql: {columnName: 'slno', dataType: 'numeric'},
  })
  slno: number;

  constructor(data?: Partial<CadreSummaryCols>) {
    super(data);
  }
}
