import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpPrefM} from '../models';

export class EmpPrefMRepository extends DefaultCrudRepository<
  EmpPrefM,
  typeof EmpPrefM.prototype.empId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpPrefM, dataSource);
  }
}
