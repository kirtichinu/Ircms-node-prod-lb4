import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {GenEmpM, } from '../models';

export class GenEmpMRepository extends DefaultCrudRepository<
  GenEmpM,
  typeof GenEmpM.prototype.empId
> {
  constructor(
    @inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource,
  ) {
    super(GenEmpM, dataSource);
  }
}
