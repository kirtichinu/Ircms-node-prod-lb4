import {DefaultCrudRepository} from '@loopback/repository';
import {inject} from '@loopback/core';
import {IrcmsDsDataSource} from '../datasources';
import {CadreSummaryCols} from '../models';

export class CadreSummaryColsRepository extends DefaultCrudRepository<
  CadreSummaryCols,
  typeof CadreSummaryCols.prototype.colHead
> {
  constructor(@inject('datasources.ircmsDs') dataSource: IrcmsDsDataSource) {
    super(CadreSummaryCols, dataSource);
  }
}
