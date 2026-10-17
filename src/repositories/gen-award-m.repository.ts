import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {GenAwardM} from '../models';

export class GenAwardMRepository extends DefaultCrudRepository<
  GenAwardM,
  typeof GenAwardM.prototype.awardCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(GenAwardM, dataSource);
  }
}
