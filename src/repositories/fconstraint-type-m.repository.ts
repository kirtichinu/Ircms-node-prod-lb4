import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {FConstraintTypeM} from '../models';

export class FConstraintTypeMRepository extends DefaultCrudRepository<
  FConstraintTypeM,
  typeof FConstraintTypeM.prototype.fcCode
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(FConstraintTypeM, dataSource);
  }
}
