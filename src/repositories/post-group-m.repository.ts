import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PostGroupM} from '../models';

export class PostGroupMRepository extends DefaultCrudRepository<
  PostGroupM,
  typeof PostGroupM.prototype.postCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PostGroupM, dataSource);
  }
}
