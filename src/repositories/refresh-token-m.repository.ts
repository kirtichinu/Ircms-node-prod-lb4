import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {RefreshTokenM} from '../models';

export class RefreshTokenMRepository extends DefaultCrudRepository<
  RefreshTokenM,
  typeof RefreshTokenM.prototype.sysDate
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(RefreshTokenM, dataSource);
  }
}
