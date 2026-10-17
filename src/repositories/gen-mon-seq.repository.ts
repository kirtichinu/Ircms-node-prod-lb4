import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {GenMonSeq} from '../models';

export class GenMonSeqRepository extends DefaultCrudRepository<
  GenMonSeq,
  typeof GenMonSeq.prototype.monSeq
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenMonSeq, dataSource);
  }
}
