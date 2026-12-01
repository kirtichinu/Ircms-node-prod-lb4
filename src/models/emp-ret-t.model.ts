import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_ret_t'}}})
export class EmpRetT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'emp_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ret_type',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  retType?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'actl_dor', dataType: 'date'},
  })
  actlDor?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ret_desc',
      dataType: 'character varying',
      dataLength: 1000,
    },
  })
  retDesc?: string;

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

  constructor(data?: Partial<EmpRetT>) {
    super(data);
  }
}
