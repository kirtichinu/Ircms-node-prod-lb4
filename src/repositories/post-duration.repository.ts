import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PostDuration} from '../models';

export class PostDurationRepository extends DefaultCrudRepository<
  PostDuration,
  typeof PostDuration.prototype.catId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PostDuration, dataSource);
  }
}
