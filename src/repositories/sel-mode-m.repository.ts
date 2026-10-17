import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {SelModeM} from '../models';

export class SelModeMRepository extends DefaultCrudRepository<
  SelModeM,
  typeof SelModeM.prototype.modeId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(SelModeM, dataSource);
  }
}
