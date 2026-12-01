import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_status_m'}}})
export class EmpStatusM extends Entity {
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
      dataLength: 20,
    },
  })
  statusDesc?: string;

  constructor(data?: Partial<EmpStatusM>) {
    super(data);
  }
}
