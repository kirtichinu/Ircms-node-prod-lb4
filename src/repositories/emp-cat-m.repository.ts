import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {EmpCatM} from '../models';

export class EmpCatMRepository extends DefaultCrudRepository<
  EmpCatM,
  typeof EmpCatM.prototype.catId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpCatM, dataSource);
  }
}
