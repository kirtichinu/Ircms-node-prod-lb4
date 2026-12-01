// WARNING: composite primary key in LB3 (feedSlno, userId).
// DefaultCrudRepository only supports a single id. Using "feedSlno" as the
// TS/repository id below is almost certainly WRONG for this table -- see chat for
// the 3 resolution options (add synthetic PK / drop id-based CRUD / confirm true unique key).
import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'user_feed_t'}}})
export class UserFeedT extends Entity {
  @property({
    type: 'string',
    id: true,
    required: true,
    postgresql: {
      columnName: 'feed_slno',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  feedSlno: string;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId: string;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_sped', dataType: 'numeric'},
  })
  siteSped?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_accu', dataType: 'numeric'},
  })
  siteAccu?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_navg', dataType: 'numeric'},
  })
  siteNavg?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_frnd', dataType: 'numeric'},
  })
  siteFrnd?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_smpl', dataType: 'numeric'},
  })
  siteSmpl?: number;

  @property({
    type: 'number',
    postgresql: {columnName: 'site_qual', dataType: 'numeric'},
  })
  siteQual?: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'othr_feed',
      dataType: 'character varying',
      dataLength: 4000,
    },
  })
  othrFeed?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'date_stmp', dataType: 'date'},
  })
  dateStmp?: string;

  constructor(data?: Partial<UserFeedT>) {
    super(data);
  }
}
