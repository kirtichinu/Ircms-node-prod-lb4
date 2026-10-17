import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PostStreamM} from '../models';

export class PostStreamMRepository extends DefaultCrudRepository<
  PostStreamM,
  typeof PostStreamM.prototype.streamId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PostStreamM, dataSource);
  }
}
