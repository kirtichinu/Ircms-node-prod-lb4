import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_cat_m'}}})
export class EmpCatM extends Entity {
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
      dataLength: 100,
    },
  })
  catDesc?: string;

  constructor(data?: Partial<EmpCatM>) {
    super(data);
  }
}
