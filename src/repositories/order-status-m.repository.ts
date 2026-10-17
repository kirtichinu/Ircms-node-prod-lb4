import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {OrderStatusM} from '../models';

export class OrderStatusMRepository extends DefaultCrudRepository<
  OrderStatusM,
  typeof OrderStatusM.prototype.typeCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(OrderStatusM, dataSource);
  }
}
