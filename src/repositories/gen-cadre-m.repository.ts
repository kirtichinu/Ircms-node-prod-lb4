import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {GenCadreM} from '../models';

export class GenCadreMRepository extends DefaultCrudRepository<
  GenCadreM,
  typeof GenCadreM.prototype.cadreId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenCadreM, dataSource);
  }
}
