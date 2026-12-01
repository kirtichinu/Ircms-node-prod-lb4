import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_pass_reset_t'}}})
export class EmpPassResetT extends Entity {
  @property({
    type: 'number',
    id: true,
    postgresql: {columnName: 'srl_no', dataType: 'Integer', dataLength: 5},
  })
  srlNo: number;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  userId: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'reset_code',
      dataType: 'character',
      dataLength: 10,
    },
  })
  resetCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'created_on',
      dataType: 'timestamp without time zone',
    },
  })
  createdOn?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'created_by',
      dataType: 'character varying',
      dataLength: 30,
    },
  })
  createdBy?: string;

  @property({
    type: 'boolean',
    postgresql: {columnName: 'valid_flag', dataType: 'boolean'},
  })
  validFlag?: boolean;

  constructor(data?: Partial<EmpPassResetT>) {
    super(data);
  }
}
