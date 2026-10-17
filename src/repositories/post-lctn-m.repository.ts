import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PostLctnM} from '../models';

export class PostLctnMRepository extends DefaultCrudRepository<
  PostLctnM,
  typeof PostLctnM.prototype.lctnCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PostLctnM, dataSource);
  }
}
