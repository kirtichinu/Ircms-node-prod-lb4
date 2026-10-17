import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {GenLctnM} from '../models';

export class GenLctnMRepository extends DefaultCrudRepository<
  GenLctnM,
  typeof GenLctnM.prototype.lctnSlno
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenLctnM, dataSource);
  }
}
