import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpQualiDetail} from '../models';

export class EmpQualiDetailRepository extends DefaultCrudRepository<
  EmpQualiDetail,
  typeof EmpQualiDetail.prototype.ruidNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpQualiDetail, dataSource);
  }
}
