// WARNING: composite primary key in LB3 (ruid, grade).
// DefaultCrudRepository only supports a single id. Using "ruid" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_prom_t'}}})
export class EmpPromT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'ruid',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  ruid: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'ord_no',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  ordNo?: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  grade: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'eff_date', dataType: 'date'},
  })
  effDate?: string;

  constructor(data?: Partial<EmpPromT>) {
    super(data);
  }
}
