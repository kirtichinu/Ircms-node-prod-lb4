import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpDpM} from '../models';

export class EmpDpMRepository extends DefaultCrudRepository<
  EmpDpM,
  typeof EmpDpM.prototype.empId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpDpM, dataSource);
  }
}
