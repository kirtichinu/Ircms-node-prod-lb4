import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {GenLctnTypeM} from '../models';

export class GenLctnTypeMRepository extends DefaultCrudRepository<
  GenLctnTypeM,
  typeof GenLctnTypeM.prototype.lctnType
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenLctnTypeM, dataSource);
  }
}
