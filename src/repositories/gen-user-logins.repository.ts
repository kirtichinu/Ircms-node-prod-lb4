import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {GenUserLogins} from '../models';

export class GenUserLoginsRepository extends DefaultCrudRepository<
  GenUserLogins,
  typeof GenUserLogins.prototype.userId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenUserLogins, dataSource);
  }
}
