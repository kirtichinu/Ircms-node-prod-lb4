import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {OrderTypeM} from '../models';

export class OrderTypeMRepository extends DefaultCrudRepository<
  OrderTypeM,
  typeof OrderTypeM.prototype.typeCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(OrderTypeM, dataSource);
  }
}
