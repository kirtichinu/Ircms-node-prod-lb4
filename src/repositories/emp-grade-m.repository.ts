import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpGradeM} from '../models';

export class EmpGradeMRepository extends DefaultCrudRepository<
  EmpGradeM,
  typeof EmpGradeM.prototype.gradeId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpGradeM, dataSource);
  }
}
