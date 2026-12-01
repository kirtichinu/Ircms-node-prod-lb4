import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpAwdDetail} from '../models';

// LB3 uses a composite key (empRuidNo, awdName, rcptDt).
// Do not use ID-based CRUD until the correct key is confirmed.
export class EmpAwdDetailRepository extends DefaultCrudRepository<
  EmpAwdDetail,
  typeof EmpAwdDetail.prototype.empRuidNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpAwdDetail, dataSource);
  }
}
