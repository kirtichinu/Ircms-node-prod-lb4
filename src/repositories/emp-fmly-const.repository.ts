import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpFmlyConst} from '../models';

export class EmpFmlyConstRepository extends DefaultCrudRepository<
  EmpFmlyConst,
  typeof EmpFmlyConst.prototype.empCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpFmlyConst, dataSource);
  }
}
