import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'emp_grade_m'}}})
export class EmpGradeM extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'grade_id',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  gradeId: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'grade_desc',
      dataType: 'character varying',
      dataLength: 100,
    },
  })
  gradeDesc?: string;

  @property({
    type: 'string',
    postgresql: {columnName: 'grd_group', dataType: 'character', dataLength: 1},
  })
  grdGroup?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'regular_adhoc',
      dataType: 'character',
      dataLength: 1,
    },
  })
  regularAdhoc?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'grd_lvl', dataType: 'numeric'},
  })
  grdLvl?: number;

  @property({
    type: 'string',
    postgresql: {columnName: 'post_flag', dataType: 'character', dataLength: 1},
  })
  postFlag?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'eqv_post_grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  eqvPostGrade?: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'sl_no', dataType: 'numeric'},
  })
  slNo?: number;

  constructor(data?: Partial<EmpGradeM>) {
    super(data);
  }
}
