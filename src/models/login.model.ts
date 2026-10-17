import {Entity, model, property} from '@loopback/repository';

@model()
export class Login extends Entity {
  // TODO: non-string type: true
  @property({type: 'string'})
  userId?: string;

  // TODO: non-string type: true
  @property({type: 'string'})
  userName?: string;

  // TODO: non-string type: true
  @property({type: 'string'})
  userType?: string;

  // TODO: non-string type: true
  @property({type: 'string'})
  userPswd?: string;

  // TODO: non-string type: true
  @property({type: 'string'})
  lctnSlno?: string;

  // TODO: non-string type: true
  @property({type: 'string'})
  deptSlno?: string;

  constructor(data?: Partial<Login>) {
    super(data);
  }
}
