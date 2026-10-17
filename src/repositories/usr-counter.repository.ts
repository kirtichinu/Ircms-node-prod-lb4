import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {UsrCounter} from '../models';

export class UsrCounterRepository extends DefaultCrudRepository<
  UsrCounter,
  typeof UsrCounter.prototype.dtFrom
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(UsrCounter, dataSource);
  }
}
