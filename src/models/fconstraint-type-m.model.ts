import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {postgresql: {schema: 'ircms', table: 'f_constraint_type_m'}},
})
export class FConstraintTypeM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'fc_code',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  fcCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'fc_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  fcDesc?: string;

  constructor(data?: Partial<FConstraintTypeM>) {
    super(data);
  }
}
