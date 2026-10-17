import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PostingStatus} from '../models';

export class PostingStatusRepository extends DefaultCrudRepository<
  PostingStatus,
  typeof PostingStatus.prototype.statusCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PostingStatus, dataSource);
  }
}
