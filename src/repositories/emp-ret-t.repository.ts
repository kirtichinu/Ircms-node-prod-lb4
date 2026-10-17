import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {EmpRetT} from '../models';

export class EmpRetTRepository extends DefaultCrudRepository<
  EmpRetT,
  typeof EmpRetT.prototype.empId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpRetT, dataSource);
  }
}
