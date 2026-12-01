import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpPosting} from '../models';

// WARNING: EmpPosting has a composite key in LB3:
// (empNo, postCode, fromDt). Do not use ID-based CRUD methods
// until the composite-key handling is confirmed.
export class EmpPostingRepository extends DefaultCrudRepository<
  EmpPosting,
  typeof EmpPosting.prototype.empNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpPosting, dataSource);
  }
}
