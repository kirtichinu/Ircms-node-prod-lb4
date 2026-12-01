import {Entity, model, property} from '@loopback/repository';

@model({settings: {postgresql: {schema: 'ircms', table: 'doc_attachment_t'}}})
export class DocAttachmentT extends Entity {
  @property({
    type: 'number',
    id: true,
    postgresql: {columnName: 'doc_id', dataType: 'numeric'},
  })
  docId: number;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'file_name',
      dataType: 'character varying',
      dataLength: 50,
    },
  })
  fileName?: string;

  @property({
    type: 'buffer',
    postgresql: {columnName: 'file_data', dataType: 'bytea'},
  })
  fileData?: Buffer;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'description',
      dataType: 'character varying',
      dataLength: 255,
    },
  })
  description?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'doc_dt', dataType: 'date'},
  })
  docDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'doc_type',
      dataType: 'character varying',
      dataLength: 2,
    },
  })
  docType?: string;

  @property({
    type: 'date',
    postgresql: {columnName: 'upload_dt', dataType: 'date'},
  })
  uploadDt?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'user_id',
      dataType: 'character varying',
      dataLength: 15,
    },
  })
  userId?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'emp_id',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  empId?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'post_code',
      dataType: 'character varying',
      dataLength: 20,
    },
  })
  postCode?: string;

  @property({
    type: 'string',
    postgresql: {
      columnName: 'grade',
      dataType: 'character varying',
      dataLength: 5,
    },
  })
  grade?: string;

  constructor(data?: Partial<DocAttachmentT>) {
    super(data);
  }
}
