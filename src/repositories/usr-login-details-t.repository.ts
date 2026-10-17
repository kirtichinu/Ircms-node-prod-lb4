import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {UsrLoginDetailsT} from '../models';

export class UsrLoginDetailsTRepository extends DefaultCrudRepository<
  UsrLoginDetailsT,
  typeof UsrLoginDetailsT.prototype.userId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(UsrLoginDetailsT, dataSource);
  }
}
