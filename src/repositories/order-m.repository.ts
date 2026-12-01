import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {OrderM} from '../models';

export class OrderMRepository extends DefaultCrudRepository<
  OrderM,
  typeof OrderM.prototype.orderNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(OrderM, dataSource);
  }
}
