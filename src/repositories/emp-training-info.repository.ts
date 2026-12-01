import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {IrcmsDsDataSource} from '../datasources';
import {EmpTrainingInfo} from '../models';

export class EmpTrainingInfoRepository extends DefaultCrudRepository<
  EmpTrainingInfo,
  typeof EmpTrainingInfo.prototype.empRuidNo
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(EmpTrainingInfo, dataSource);
  }
}
