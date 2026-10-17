import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {TokenM} from '../models';

export class TokenMRepository extends DefaultCrudRepository<
  TokenM,
  typeof TokenM.prototype.userid
> {
  constructor(
    @inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource,
  ) {
    super(TokenM, dataSource);
  }
}
