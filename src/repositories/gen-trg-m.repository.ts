import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {GenTrgM} from '../models';

export class GenTrgMRepository extends DefaultCrudRepository<
  GenTrgM,
  typeof GenTrgM.prototype.trgCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenTrgM, dataSource);
  }
}
