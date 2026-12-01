import {inject} from '@loopback/core';
import {juggler} from '@loopback/repository';
import {post} from '@loopback/rest';

export class GenLctnMController {
  constructor(
    @inject('datasources.ircmsDs')
    private dataSource: juggler.DataSource,
  ) {}

  @post('/GenLctnMs/dashboardData')
  async dashboardData(): Promise<unknown> {
    const sql = 'SELECT ircms.dashboard_data()';

    const data = await this.dataSource.execute(sql);

    if (!data || data.length === 0) {
      return null;
    }

    return data;
  }
}
