import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {GenPostM} from '../models';

export class GenPostMRepository extends DefaultCrudRepository<
  GenPostM,
  typeof GenPostM.prototype.postCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenPostM, dataSource);
  }
}
