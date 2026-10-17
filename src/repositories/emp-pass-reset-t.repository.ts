import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {EmpPassResetT} from '../models';

export class EmpPassResetTRepository extends DefaultCrudRepository<
  EmpPassResetT,
  typeof EmpPassResetT.prototype.srlNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpPassResetT, dataSource);
  }
}
