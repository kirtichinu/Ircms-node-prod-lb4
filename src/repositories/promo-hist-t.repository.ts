import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {PromoHistT} from '../models';

export class PromoHistTRepository extends DefaultCrudRepository<
  PromoHistT,
  typeof PromoHistT.prototype.empId
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(PromoHistT, dataSource);
  }
}
