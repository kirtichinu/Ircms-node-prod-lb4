import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'order_status_m'}}})
export class OrderStatusM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'type_code',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  typeCode: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'type_desc',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  typeDesc?: string;

  constructor(data?: Partial<OrderStatusM>) {
    super(data);
  }
}
