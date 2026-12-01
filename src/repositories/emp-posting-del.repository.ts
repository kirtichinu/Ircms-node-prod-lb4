import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpPostingDel} from '../models';

// Composite primary key in LB3: (empNo, postCode, fromDt).
// Avoid ID-based CRUD methods for this model.
export class EmpPostingDelRepository extends DefaultCrudRepository<
  EmpPostingDel,
  typeof EmpPostingDel.prototype.empNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpPostingDel, dataSource);
  }
}
