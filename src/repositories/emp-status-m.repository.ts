import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpStatusM} from '../models';

export class EmpStatusMRepository extends DefaultCrudRepository<
  EmpStatusM,
  typeof EmpStatusM.prototype.statusCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpStatusM, dataSource);
  }
}
