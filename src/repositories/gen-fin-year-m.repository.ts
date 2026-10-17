import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {GenFinYearM} from '../models';

export class GenFinYearMRepository extends DefaultCrudRepository<
  GenFinYearM,
  typeof GenFinYearM.prototype.finYear
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenFinYearM, dataSource);
  }
}
