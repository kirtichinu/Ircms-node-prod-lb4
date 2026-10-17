import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {DocAttachmentT} from '../models';

export class DocAttachmentTRepository extends DefaultCrudRepository<
  DocAttachmentT,
  typeof DocAttachmentT.prototype.docId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(DocAttachmentT, dataSource);
  }
}
