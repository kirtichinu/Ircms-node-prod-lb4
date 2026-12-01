import * as Joi from '@hapi/joi';
import {inject} from '@loopback/core';
import {IsolationLevel, juggler, Where} from '@loopback/repository';
import {
  get,
  HttpErrors,
  param,
  post,
  Request,
  requestBody,
  Response,
  RestBindings,
} from '@loopback/rest';
import {createHash} from 'crypto';
import {createTransport} from 'nodemailer';
import {AccessTokenPayload} from '../middleware/access-token';
import {GenEmpM} from '../models';
import {
  DocAttachmentTRepository,
  EmpDpMRepository,
  EmpGradeMRepository,
  EmpPassResetTRepository,
  EmpPostingRepository,
  EmpPrefMRepository,
  EmpStatusMRepository,
  GenEmpMRepository,
  GenPostMRepository,
  GenUserLoginsRepository,
  OrderMRepository,
  PromoHistTRepository,
} from '../repositories';

export class FunctionalityProcessesController {
  constructor(
    @inject('repositories.GenUserLoginsRepository')
    private genUserLoginsRepository: GenUserLoginsRepository,

    @inject('repositories.GenEmpMRepository')
    private genEmpMRepository: GenEmpMRepository,

    @inject('repositories.OrderMRepository')
    private orderMRepository: OrderMRepository,

    @inject('repositories.EmpDpMRepository')
    private empDpMRepository: EmpDpMRepository,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,

    @inject(RestBindings.Http.RESPONSE)
    private response: Response,

    @inject('datasources.ircmsDs')
    private dataSource: juggler.DataSource,

    @inject('repositories.DocAttachmentTRepository')
    private docAttachmentTRepository: DocAttachmentTRepository,

    @inject('repositories.PromoHistTRepository')
    private promoHistTRepository: PromoHistTRepository,

    @inject('repositories.EmpGradeMRepository')
    private empGradeMRepository: EmpGradeMRepository,

    @inject('repositories.EmpPassResetTRepository')
    private empPassResetTRepository: EmpPassResetTRepository,

    @inject('repositories.EmpPrefMRepository')
    private empPrefMRepository: EmpPrefMRepository,

    @inject('repositories.GenPostMRepository')
    private genPostMRepository: GenPostMRepository,

    @inject('repositories.EmpPostingRepository')
    private empPostingRepository: EmpPostingRepository,

    @inject('repositories.EmpStatusMRepository')
    private empStatusMRepository: EmpStatusMRepository,


  ) { }

  @post('/updateEmployeeBasedOnObject')
  async updateEmployeeBasedOnObject(): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const body = this.request.body as {
      conditionObject1?: unknown;
      dataObject2?: unknown;
    };

    const isObject = (value: unknown): value is Record<string, unknown> =>
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value);

    if (
      !isObject(body?.conditionObject1) ||
      !isObject(body?.dataObject2)
    ) {
      throw new HttpErrors.BadRequest(
        '"conditionObject1" and "dataObject2" must be objects.',
      );
    }

    const conditionObject1 = body.conditionObject1 as Where<GenEmpM>;
    const dataObject2 = body.dataObject2;

    const updateData = {
      ...dataObject2,
      updateUser: authUser.userid,
      updateDate: new Date().toISOString(),
    } as Partial<GenEmpM>;

    const result1 = await this.genEmpMRepository.find({
      where: conditionObject1,
    });

    if (result1.length === 0) {
      this.response.status(400).send({message: 'Not a vliad record'});
      return;
    }

    if (result1.length === 1) {
      await this.genEmpMRepository.updateAll(
        updateData,
        conditionObject1,
      );
    }

    this.response.send({message: 'Success'});
  }

  @post('/resetPasswordByRb')
  async resetPasswordByRb(): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const body = this.request.body as {
      userId?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    const userId = body?.userId;
    const newPassword = body?.newPassword;
    const confirmPassword = body?.confirmPassword;

    if (typeof userId !== 'string' || !userId) {
      throw new HttpErrors.BadRequest('"userId" is required');
    }

    if (typeof newPassword !== 'string' || !newPassword) {
      throw new HttpErrors.BadRequest('"newPassword" is required');
    }

    if (newPassword.length < 6) {
      throw new HttpErrors.BadRequest(
        '"newPassword" length must be at least 6 characters long',
      );
    }

    if (typeof confirmPassword !== 'string' || !confirmPassword) {
      throw new HttpErrors.BadRequest('"confirmPassword" is required');
    }

    if (confirmPassword !== newPassword) {
      throw new HttpErrors.BadRequest('"confirmPassword" does not match');
    }

    const location = authUser.location;
    const userType = authUser.userType;

    const hashedPassword = createHash('sha1')
      .update(newPassword)
      .digest('base64');

    let activeTransaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      const transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      activeTransaction = transaction;

      const existingUsers = await this.genUserLoginsRepository.find(
        {where: {userId}},
        {transaction},
      );

      if (existingUsers.length === 0) {
        const employees = await this.genEmpMRepository.find(
          {where: {empId: userId}},
          {transaction},
        );

        if (employees.length === 0) {
          await transaction.rollback();

          const errorResponse: Record<string, string> = {};
          errorResponse['message_2072'] = 'Employee does not exist!';

          this.response.status(400).send(errorResponse);
          return;
        }

        const employee = employees[0];

        await this.genUserLoginsRepository.create(
          {
            userId,
            userName: employee.empNm,
            userType: 'E',
            userPswd: hashedPassword,
            lctnSlno: 'RB',
            deptSlno: employee.cadre,
          },
          {transaction},
        );

        await transaction.commit();

        this.response.status(200).send({
          message: `UserId(${userId})/Password created successfully!`,
        });
        return;
      }

      const existingUser = existingUsers[0];

      if (userType === 'E') {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_1994'] =
          'Password is allow for change only for End User';

        this.response.status(400).send(errorResponse);
        return;
      }

      if (location !== 'RB' && userType !== 'U') {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_1995'] =
          'You are not allowed to change password of ' +
          `${existingUser.lctnSlno} location's End Users!`;

        this.response.status(400).send(errorResponse);
        return;
      }

      await this.genUserLoginsRepository.updateAll(
        {userPswd: hashedPassword},
        {userId},
        {transaction},
      );

      await transaction.commit();

      this.response.status(200).send({
        message: 'Password reset successfully!',
      });
    } catch (error) {
      if (activeTransaction) {
        try {
          await activeTransaction.rollback();
        } catch {
          // Preserve the original operation error.
        }
      }

      throw error;
    }
  }

  @post('/initiatePromotion')
  async initiatePromotion(): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const body = this.request.body as {
      empId?: unknown;
      description?: unknown;
      nextGrade?: unknown;
      docDt?: unknown;
      docType?: unknown;
      plcDt?: unknown;
      ordNo?: unknown;
      ordDt?: unknown;
      postCode?: unknown;
      fileName?: unknown;
      fileDataBase64?: unknown;
      grade?: unknown;
    };

    const {
      empId,
      description,
      nextGrade,
      docDt,
      docType,
      plcDt,
      ordNo,
      ordDt,
      postCode,
      fileName,
      fileDataBase64,
      grade,
    } = body ?? {};

    const optionalStrings: Array<[string, unknown]> = [
      ['description', description],
      ['docType', docType],
      ['ordNo', ordNo],
      ['grade', grade],
      ['postCode', postCode],
      ['fileName', fileName],
      ['fileDataBase64', fileDataBase64],
    ];

    if (typeof empId !== 'string' || !empId) {
      throw new HttpErrors.BadRequest('"empId" is required');
    }

    if (typeof nextGrade !== 'string' || !nextGrade) {
      throw new HttpErrors.BadRequest('"nextGrade" is required');
    }

    for (const [name, value] of optionalStrings) {
      if (value !== undefined && typeof value !== 'string') {
        throw new HttpErrors.BadRequest(`"${name}" must be a string`);
      }
    }

    const isValidDate = (value: unknown): value is string => {
      if (typeof value !== 'string' || !value) {
        return false;
      }

      const parsed = new Date(value);

      return (
        !Number.isNaN(parsed.getTime()) &&
        /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)
      );
    };

    const now = new Date();

    const isNotFutureDate = (value: string): boolean =>
      new Date(value).getTime() <= now.getTime();

    if (!isValidDate(ordDt) || !isNotFutureDate(ordDt)) {
      throw new HttpErrors.BadRequest(
        '"ordDt" must be a valid ISO date not in the future',
      );
    }

    if (!isValidDate(plcDt) || !isNotFutureDate(plcDt)) {
      throw new HttpErrors.BadRequest(
        '"plcDt" must be a valid ISO date not in the future',
      );
    }

    if (
      docDt !== undefined &&
      docDt !== null &&
      (!isValidDate(docDt) || !isNotFutureDate(docDt))
    ) {
      throw new HttpErrors.BadRequest(
        '"docDt" must be a valid ISO date not in the future',
      );
    }

    if (
      typeof authUser.userid !== 'string' ||
      !authUser.userid ||
      typeof authUser.cadre !== 'string' ||
      !authUser.cadre
    ) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user ID or cadre is missing.',
      );
    }

    const userId = authUser.userid;

    const currentDateTime = now
      .toISOString()
      .replace('T', ' ')
      .replace('Z', '')
      .slice(0, 23);

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const employees = await this.genEmpMRepository.find(
        {
          where: {
            empId,
            empStatus: 'S',
            cadre: authUser.cadre,
          },
        },
        {transaction},
      );

      if (employees.length === 0) {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_2024'] = 'Not a valid record';

        this.response.status(400).send(errorResponse);
        return;
      }

      const currentGrade = employees[0].grade;

      if (!currentGrade) {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_2022'] = 'Invalid Grade!';

        this.response.status(400).send(errorResponse);
        return;
      }

      const currentGrades = await this.empGradeMRepository.find(
        {where: {gradeId: currentGrade}},
        {transaction},
      );

      if (currentGrades.length === 0) {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_2022'] = `Invalid Grade(${currentGrade})!`;

        this.response.status(400).send(errorResponse);
        return;
      }

      const currentGradeDetails = currentGrades[0];
      let eligibleGrades: string[] = [];

      if (currentGradeDetails.regularAdhoc === 'A') {
        if (currentGradeDetails.grdLvl !== undefined) {
          const sameLevelGrades = await this.empGradeMRepository.find(
            {
              where: {
                grdLvl: currentGradeDetails.grdLvl,
                gradeId: {nin: [currentGrade]},
              },
            },
            {transaction},
          );

          eligibleGrades = sameLevelGrades.map(item => item.gradeId);
        }
      } else if (
        currentGradeDetails.regularAdhoc === 'R' &&
        currentGradeDetails.grdLvl !== undefined
      ) {
        const upperGradeLevel = currentGradeDetails.grdLvl - 1;

        if (upperGradeLevel !== 0) {
          const upperGrades = await this.empGradeMRepository.find(
            {where: {grdLvl: upperGradeLevel}},
            {transaction},
          );

          eligibleGrades = upperGrades.map(item => item.gradeId);
        }
      }

      if (!eligibleGrades.includes(nextGrade)) {
        await transaction.rollback();

        const errorResponse: Record<string, string> = {};
        errorResponse['message_2023'] =
          `Not a valid Grade(${nextGrade}) to promote!`;

        this.response.status(400).send(errorResponse);
        return;
      }

      let docId: number | null = null;

      if (fileDataBase64 !== undefined) {
        if (docDt === undefined || docDt === null) {
          await transaction.rollback();

          const errorResponse: Record<string, string> = {};
          errorResponse['message_1914'] = 'document Issue Date is required!';

          this.response.status(400).send(errorResponse);
          return;
        }

        if (
          description === undefined ||
          description === null ||
          description === ''
        ) {
          await transaction.rollback();

          const errorResponse: Record<string, string> = {};
          errorResponse['message_1915'] =
            'Please provide document description!';

          this.response.status(400).send(errorResponse);
          return;
        }

        const latestDocuments = await this.docAttachmentTRepository.find(
          {
            fields: {docId: true},
            order: ['docId DESC'],
            limit: 1,
          },
          {transaction},
        );

        docId =
          latestDocuments.length > 0 ? Number(latestDocuments[0].docId) + 1 : 1;

        await this.docAttachmentTRepository.create(
          {
            docId,
            fileName: fileName as string | undefined,
            fileData: Buffer.from(fileDataBase64 as string, 'base64'),
            description: description as string,
            docDt: docDt as string,
            docType: docType as string | undefined,
            uploadDt: currentDateTime,
            userId,
            empId,
            postCode: postCode as string | undefined,
            grade: grade as string | undefined,
          },
          {transaction},
        );
      }

      await this.promoHistTRepository.create(
        {
          empId,
          plcGrade: nextGrade,
          plcDt: plcDt as string,
          ordNo: ordNo as string | undefined,
          ordDt: ordDt as string,
          createUser: userId,
          dateStamp: currentDateTime,
          docId: docId ?? undefined,
        },
        {transaction},
      );

      await this.genEmpMRepository.updateAll(
        {
          grade: nextGrade,
          updateUser: userId,
          updateDate: currentDateTime,
        },
        {empId},
        {transaction},
      );

      await transaction.commit();

      this.response.status(200).send({
        message: 'Success!',
      });
    } catch (error) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch {
          // Preserve the original operation error.
        }
      }

      throw error;
    }
  }


  @get('/viewEmpDetails')
  async viewEmpDetails(
    @param.query.string('filter') filter: string,
  ): Promise<object[]> {
    if (!filter?.trim()) {
      throw new HttpErrors.BadRequest('filter is required');
    }

    const locationResult = (await this.dataSource.execute(
      `SELECT EXISTS (
        SELECT 1
        FROM ircms.gen_lctn_m
        WHERE lctn_slno = $1
      ) AS "isLocation"`,
      [filter],
    )) as Array<{isLocation: boolean}>;

    let sql: string;
    let params: unknown[];

    if (locationResult[0]?.isLocation) {
      if (filter === 'RB') {
        sql = `
          SELECT a.*, b.*, c.*
          FROM ircms.emp_posting a,
               ircms.gen_post_m b,
               ircms.gen_emp_m c
          WHERE a.posting_status IN ('CP', 'CL', 'CT', 'DP')
            AND a.post_code = b.post_code
            AND a.emp_no = c.emp_id
        `;
        params = [];
      } else {
        sql = `
          SELECT a.*, b.*, c.*
          FROM ircms.emp_posting a,
               ircms.gen_post_m b,
               ircms.gen_emp_m c
          WHERE a.posting_status IN ('CP', 'CL', 'CT', 'DP')
            AND a.post_code = b.post_code
            AND a.emp_no = c.emp_id
            AND a.org_nm = $1
        `;
        params = [filter];
      }
    } else {
      sql = `
        SELECT a.*, b.*, c.*
        FROM ircms.emp_posting a,
             ircms.gen_post_m b,
             ircms.gen_emp_m c
        WHERE a.emp_no = $1
          AND a.posting_status IN ('CP', 'CL', 'CT', 'DP')
          AND a.post_code = b.post_code
          AND a.emp_no = c.emp_id
      `;
      params = [filter];
    }

    return (await this.dataSource.execute(sql, params)) as object[];
  }

  @get('/getEmployeeLocationPreference')
  async getEmployeeLocationPreference(
    @param.query.string('empId') empId: string,
  ): Promise<{empOrgPrefDetails: object[]}> {
    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('empId is required');
    }

    const employeeRows = (await this.dataSource.execute(
      `SELECT *
       FROM ircms.gen_emp_m
       WHERE emp_id = $1`,
      [empId],
    )) as Record<string, unknown>[];

    if (employeeRows.length === 0) {
      throw new HttpErrors.BadRequest('Employee does not exists!');
    }

    const preferences = (await this.dataSource.execute(
      `SELECT
         emp_id AS "empId",
         pref_no AS "prefNo",
         lctn_code AS "lctnCode",
         update_time AS "updateTime",
         update_user AS "updateUser"
       FROM ircms.emp_pref_m
       WHERE emp_id = $1
       ORDER BY pref_no ASC
       LIMIT 3`,
      [empId],
    )) as Record<string, unknown>[];

    if (preferences.length === 0) {
      throw new HttpErrors.BadRequest(
        'Employee has no preference for any location!',
      );
    }

    const excludedFields = [
      'phoneOff', 'phoneResi', 'mob', 'emailOff', 'emailPers',
      'pan', 'pf', 'passport', 'uidNo', 'sbNo', 'residAdd',
      'bldGrp', 'userId', 'dateStamp', 'homeTown', 'updateUser',
      'updateDate', 'pAddr', 'vacYear', 'dpcDate', 'pAddrContact',
      'ipasEmpNo', 'ipasEmpId', 'hrmsId',
    ];

    const toCamelCase = (value: string) =>
      value.replace(/_([a-z])/g, (_, letter: string) =>
        letter.toUpperCase(),
      );

    const employeeDetails: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(employeeRows[0])) {
      const camelKey = toCamelCase(key);
      if (!excludedFields.includes(camelKey)) {
        employeeDetails[camelKey] = value;
      }
    }

    const locationCodes = [
      ...new Set(
        preferences
          .map(pref => pref.lctnCode)
          .filter((code): code is string => typeof code === 'string'),
      ),
    ];

    const locationMap = new Map<string, string>();

    if (locationCodes.length > 0) {
      const locations = (await this.dataSource.execute(
        `SELECT
           lctn_code AS "lctnCode",
           lctn_nm AS "lctnNm"
         FROM ircms.post_lctn_m
         WHERE lctn_code = ANY($1::varchar[])`,
        [locationCodes],
      )) as Array<{lctnCode: string; lctnNm: string}>;

      for (const location of locations) {
        locationMap.set(location.lctnCode, location.lctnNm);
      }
    }

    const result: Array<Record<string, unknown>> = preferences.map(
      (pref: Record<string, unknown>) => {
        const dateValue = pref.updateTime;
        let formattedDate = dateValue;

        if (dateValue) {
          const parsedDate = new Date(String(dateValue));

          if (!Number.isNaN(parsedDate.getTime())) {
            const day = parsedDate.getDate();
            const suffix =
              day % 10 === 1 && day !== 11 ? 'st' :
                day % 10 === 2 && day !== 12 ? 'nd' :
                  day % 10 === 3 && day !== 13 ? 'rd' : 'th';

            formattedDate = `${parsedDate.toLocaleString('en-US', {
              month: 'long',
            })} ${day}${suffix} ${parsedDate.getFullYear()}`;
          }
        }

        return {
          ...pref,
          updateTime: formattedDate,
          locationName:
            typeof pref.lctnCode === 'string'
              ? locationMap.get(pref.lctnCode)
              : undefined,
        };
      });

    const existingPrefNos = new Set(
      result.map(pref => Number(pref.prefNo)),
    );

    for (let prefNo = 1; prefNo <= 3; prefNo++) {
      if (!existingPrefNos.has(prefNo)) {
        result.push({
          ...Object.fromEntries(
            Object.keys(result[0]).map(key => [
              key,
              key === 'empId' ? empId : '-',
            ]),
          ),
          empId,
          prefNo,
          lctnCode: '-',
          updateTime: '-',
          updateUser: '-',
          locationName: '-',
        });
      }
    }

    result.sort(
      (a, b) => Number(a['prefNo']) - Number(b['prefNo']),
    );

    return {
      empOrgPrefDetails: result.map(pref => ({
        ...pref,
        prefNo: String(pref['prefNo']),
      })),
    };
  }

  @get('/cadreSummaryPartB')
  async cadreSummaryPartB(
    @param.query.string('postCader') postCader: string,
    @param.query.string('orgNm') orgNm: string,
  ) {
    if (!postCader || !orgNm) {
      throw new HttpErrors.BadRequest(
        'postCader and orgNm are required.',
      );
    }

    try {
      const rows = await this.dataSource.execute(
        `SELECT * FROM ircms.cadre_summary_partb($1, $2)`,
        [postCader, orgNm],
      );

      return {message: rows[0]?.cadre_summary_partb};
    } catch (error) {
      console.error('Error in cadreSummaryPartB:', error);
      throw new HttpErrors.BadRequest(
        'Error-Something went wrong! Contact IRCMS.',
      );
    }
  }

  @post('/createAndUpdateEmpPrefM')
  async createAndUpdateEmpPrefM(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              empPrefMObj: {
                type: 'array',
                items: {type: 'object'},
              },
            },
            required: ['empPrefMObj'],
          },
        },
      },
    })
    body: {
      empPrefMObj: Array<{
        empId: string;
        prefNo: number;
        lctnCode: string | null;
        purpose: 'CREATE' | 'UPDATE';
      }>;
    },
  ) {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    if (!Array.isArray(body.empPrefMObj)) {
      throw new HttpErrors.BadRequest('empPrefMObj must be an array.');
    }

    for (const item of body.empPrefMObj) {
      if (
        !item.empId ||
        typeof item.prefNo !== 'number' ||
        !Object.prototype.hasOwnProperty.call(item, 'lctnCode') ||
        (item.lctnCode !== null && typeof item.lctnCode !== 'string') ||
        !['CREATE', 'UPDATE'].includes(item.purpose)
      ) {
        throw new HttpErrors.BadRequest('Invalid empPrefMObj entry.');
      }
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      for (const item of body.empPrefMObj) {
        if (item.purpose === 'UPDATE') {
          await this.empPrefMRepository.updateAll(
            {
              lctnCode: item.lctnCode ?? undefined,
              updateUser: userId,
              updateTime: new Date().toISOString(),
            },
            {
              empId: item.empId,
              prefNo: item.prefNo,
            },
            {transaction: tx},
          );
        } else {
          await this.empPrefMRepository.create(
            {
              empId: item.empId,
              prefNo: item.prefNo,
              lctnCode: item.lctnCode ?? undefined,
            },
            {transaction: tx},
          );
        }
      }

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/createNewPost')

  async createNewPost(
    body: {
      postCode: string;
      postDesig: string;
      postFullDesc: string;
      orgType: string;
      orgNm: string;
      postGrade: string;
      postCadre: string;
      postDuration: string;
      wcCurrency?: string;
      location: string;
      orgUnit: string;
      postCodeDisp?: string | null;
      emailId?: string | null;
      phone?: string | null;
      mob?: string | null;
      fax?: string | null;
      rlyPh?: string | null;
      roomNo?: string | null;
      remarks?: string | null;
      stream?: string | null;
    },
  ) {
    const userId = (
      this.request as Request & {user?: AccessTokenPayload}
    ).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const required = [
      body.postCode, body.postDesig, body.postFullDesc,
      body.orgType, body.orgNm, body.postGrade,
      body.postCadre, body.postDuration, body.location, body.orgUnit,
    ];

    if (required.some(value => !value)) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const existing = await this.genPostMRepository.find(
        {where: {postCode: body.postCode}},
        {transaction: tx},
      );

      if (existing.length > 0) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1944']: `PostCode/Record(${body.postCode}) already exist!`,
        });
        return {} as object;
      }

      await this.genPostMRepository.create(
        {
          postCode: body.postCode,
          postDesig: body.postDesig,
          postFullDesc: body.postFullDesc,
          orgType: body.orgType,
          orgNm: body.orgNm,
          postGrade: body.postGrade,
          postCader: body.postCadre,
          postDuration: body.postDuration,
          wcCurrency: body.wcCurrency,
          location: body.location,
          orgUnit: body.orgUnit,
          postCodeDisp: body.postCode,
          enblFlag: 'Y',
          reportingCadre: body.postCadre,
          emailId: body.emailId as string | undefined,
          phone: body.phone as string | undefined,
          mob: body.mob as string | undefined,
          fax: body.fax as string | undefined,
          rlyPh: body.rlyPh as string | undefined,
          roomNo: body.roomNo as string | undefined,
          remarks: body.remarks as string | undefined,
          stream: body.stream as string | undefined,
          userId,
          dateStamp: new Date()
            .toISOString()
            .replace('T', ' ')
            .replace('Z', '')
            .slice(0, 23),
        },
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/createNewUser')

  async createNewUser(
    body: {
      userId: string;
      userName: string;
      userType: string;
      userPswd: string;
      lctnSlno: string;
      deptSlno: string;
    },
  ) {
    const {userId, userName, userType, userPswd, lctnSlno, deptSlno} = body;

    if (
      !userId || !userName || !userType ||
      !userPswd || !lctnSlno || !deptSlno
    ) {
      throw new HttpErrors.BadRequest('All fields are required.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      if (userType.toUpperCase() === 'E') {
        const employee = await this.genEmpMRepository.find(
          {where: {empId: userId}},
          {transaction: tx},
        );

        if (employee.length === 0) {
          await tx.rollback();
          throw new HttpErrors.BadRequest('Employee not exist!');
        }
      }

      const encryptedPassword = createHash('sha1')
        .update(userPswd)
        .digest('base64');

      await this.genUserLoginsRepository.create(
        {
          userId,
          userName,
          userType,
          userPswd: encryptedPassword,
          lctnSlno,
          deptSlno,
        },
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/createDocumentOrder')
  async createDocumentOrder(
    body: {
      fileName?: string;
      fileDataBase64?: string;
      description?: string;
      docDt?: string;
      docType?: string;
      empId: string;
      postCode?: string;
      grade: string;
      plcDt: string;
      ordNo?: string;
      ordDt?: string;
      uploadDt?: string;
    },
  ) {
    const userId = (
      this.request as Request & {user?: AccessTokenPayload}
    ).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    if (!body.empId || !body.grade || !body.plcDt) {
      throw new HttpErrors.BadRequest('empId, grade and plcDt are required.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      let docId: number | null = null;

      if (body.fileDataBase64 !== undefined) {
        if (!body.docDt) {
          throw new HttpErrors.BadRequest(
            'document Issue Date is required!',
          );
        }

        if (!body.description) {
          throw new HttpErrors.BadRequest(
            'Please provide document description!',
          );
        }

        const rows = await this.dataSource.execute(
          'SELECT MAX(doc_id) AS max FROM ircms.doc_attachment_t',
          [],
          {transaction: tx},
        );

        docId = Number(rows[0]?.max ?? 0) + 1;

        await this.docAttachmentTRepository.create(
          {
            docId,
            fileName: body.fileName,
            fileData: Buffer.from(body.fileDataBase64, 'base64'),
            description: body.description,
            docDt: body.docDt,
            docType: body.docType,
            uploadDt: new Date().toISOString(),
            userId,
            empId: body.empId,
            postCode: body.postCode,
            grade: body.grade,
          },
          {transaction: tx},
        );
      }

      await this.promoHistTRepository.create(
        {
          empId: body.empId,
          plcGrade: body.grade,
          plcDt: body.plcDt,
          ordNo: body.ordNo,
          ordDt: body.ordDt,
          createUser: userId,
          dateStamp: new Date().toISOString(),
          docId: docId ?? undefined,
        },
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }


  @post('/genEmpMasterUpdate')
  async genEmpMasterUpdate(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId'],
            properties: {
              empId: {type: 'string'},
              empName: {type: 'string'},
              dob: {type: 'string'},
              doits: {type: 'string'},
              batch: {type: 'number'},
              srNo: {type: 'string'},
              grade: {type: 'string'},
              selMode: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      empName?: string;
      dob?: string;
      doits?: string;
      batch?: number;
      srNo?: string;
      grade?: string;
      selMode?: string;
    },
  ): Promise<object> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    if (!body?.empId) {
      throw new HttpErrors.BadRequest('Employee ID is required.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const employee = await this.genEmpMRepository.find(
        {where: {empId: body.empId}},
        {transaction: tx},
      );

      if (employee.length === 0) {
        throw new HttpErrors.BadRequest('Employee not found!');
      }

      const updateData: Partial<GenEmpM> = {
        empNm: body.empName,
        dob: body.dob,
        doits: body.doits,
        batch: body.batch,
        srOrderNo:
          body.srNo !== undefined && body.srNo !== ''
            ? Number(body.srNo)
            : undefined,
        updateUser: authUser.userid,
        updateDate: new Date().toISOString(),
        grade: body.grade,
        selMode: body.selMode,
      };

      await this.genEmpMRepository.updateAll(
        updateData,
        {empId: body.empId},
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @get('/employeeListCadreOrgWise')
  async employeeListCadreOrgWise(): Promise<unknown> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    if (!authUser.cadre || !authUser.location) {
      throw new HttpErrors.BadRequest('Cadre and location are required.');
    }

    const rows = await this.dataSource.execute(
      'SELECT ircms.employee_list_cadre_org_wise($1, $2) AS "employeeListCadreOrgWise"',
      [authUser.cadre, authUser.location],
    );

    return rows[0]?.employeeListCadreOrgWise;
  }


  @post('/employeesToBePostedEndOfService')
  async employeesToBePostedEndOfService(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'empStatus', 'dor'],
            properties: {
              empId: {type: 'string'},
              empStatus: {type: 'string'},
              dor: {type: 'string', format: 'date'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      empStatus: string;
      dor: string;
    },
  ): Promise<object> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    if (
      !body?.empId ||
      !body.empStatus ||
      !body.dor ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.dor) ||
      Number.isNaN(Date.parse(body.dor))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const employees = await this.genEmpMRepository.find(
        {where: {empId: body.empId}},
        {transaction: tx},
      );

      if (employees.length === 0) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1975']: 'Record not found!',
        });
        return {} as object;
      }

      const employee = employees[0];
      if (employee.empStatus !== 'S') {
        await tx.rollback();
        this.response.status(400).send({
          [' message_2012']: `Employee(${body.empId}) not in service!`,
        });
        return {} as object;
      }

      const statuses = await this.empStatusMRepository.find(
        {where: {statusCode: body.empStatus}},
        {transaction: tx},
      );
      if (statuses.length === 0 || body.empStatus === 'S') {
        await tx.rollback();
        this.response.status(400).send({
          ['message_2012']: `${body.empStatus} - Not a valid option for end of service!`,
        });
        return {} as object;
      }

      const activeStatuses = ['CP', 'CT', 'CL', 'CA', 'DP'];
      let finalDor = body.dor;

      const formatDate = (date: Date): string => {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      if (body.empStatus === 'R') {
        if (!employee.dob) {
          throw new HttpErrors.BadRequest('Employee DOB not found.');
        }

        const dob = new Date(employee.dob);

        if (Number.isNaN(dob.getTime())) {
          throw new HttpErrors.BadRequest('Invalid employee DOB.');
        }

        const retirementDate = new Date(
          new Date(dob).setFullYear(dob.getFullYear() + 60),
        );

        let dorActualDate: Date;

        if (retirementDate.getDate() === 1) {
          dorActualDate = new Date(
            retirementDate.getFullYear(),
            retirementDate.getMonth(),
            0,
          );
        } else {
          dorActualDate = new Date(
            retirementDate.getFullYear(),
            retirementDate.getMonth() + 1,
            0,
          );
        }

        const dorActual = formatDate(dorActualDate);
        const today = formatDate(new Date());

        if (today < dorActual) {
          await tx.rollback();
          this.response.status(400).send({
            ['message_2020']: `Employee(${body.empId}) cannot be Superannuated before ${dorActual}!`,
          });
          return {} as object;
        }

        const requestedDor = new Date(finalDor);

        if (dorActualDate < requestedDor) {
          finalDor = dorActual;
        }
      } else {
        const activePostings = await this.empPostingRepository.find(
          {
            where: {
              empNo: body.empId,
              postingStatus: {inq: activeStatuses},
            },
          },
          {transaction: tx},
        );

        if (activePostings.length > 0) {
          const posting = activePostings[0];

          await tx.rollback();
          this.response.status(400).send({
            ['message_2010']: `Employee(${body.empId}) is already posted as ${posting.postFullDesc}/${posting.orgNm} with status(${posting.postingStatus}). Perform relieving process first!`,
          });
          return {} as object;
        }
      }

      const postings = await this.empPostingRepository.find(
        {
          where: {
            empNo: body.empId,
            postingStatus: {inq: activeStatuses},
          },
        },
        {transaction: tx},
      );

      const statusMap: Record<string, string> = {
        CP: 'PP',
        DP: 'PD',
        CL: 'PL',
        CT: 'PT',
        CA: 'PA',
      };

      const now = new Date();
      const currentDateTime = now
        .toISOString()
        .replace('T', ' ')
        .replace('Z', '')
        .slice(0, 23);

      for (const posting of postings) {
        if (!posting.dk) {
          throw new HttpErrors.BadRequest(
            'Posting DK is missing; cannot update posting safely.',
          );
        }

        await this.empPostingRepository.updateAll(
          {
            postingStatus: statusMap[posting.postingStatus ?? ''],
            toDt: finalDor,
            remarks: `End Of Service - ${body.empStatus}`,
            rlvUserId: authUser.userid,
            rlvDateStamp: currentDateTime,
          },
          {
            empNo: body.empId,
            dk: posting.dk,
          },
          {transaction: tx},
        );
      }

      await this.genEmpMRepository.updateAll(
        {
          empStatus: body.empStatus,
          dor: finalDor,
          dorUserBy: authUser.userid,
          dorTimestamp: currentDateTime,
        },
        {empId: body.empId},
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/createRecordInGenEmpMAndEmployee')
  async createRecordInGenEmpMAndEmployee(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: [
              'empId', 'sex', 'empCat', 'dob', 'doits', 'selMode',
              'grade', 'ipasEmpNo', 'lienRly', 'crntOrg', 'hrmsId', 'uidNo',
            ],
            properties: {
              empId: {type: 'string'},
              empNm: {type: 'string'},
              sex: {type: 'string'},
              empCat: {type: 'string'},
              dob: {type: 'string', format: 'date'},
              doits: {type: 'string', format: 'date'},
              selMode: {type: 'string'},
              batch: {type: 'number'},
              grade: {type: 'string'},
              phoneOff: {type: 'string'},
              phoneResi: {type: 'string'},
              ipasEmpNo: {type: 'string'},
              mob: {type: 'string'},
              emailOff: {type: 'string'},
              emailPers: {type: 'string'},
              remark: {type: 'string'},
              srOrderNo: {type: 'number'},
              cadre: {type: 'string'},
              lienRly: {type: 'string'},
              crntOrg: {type: 'string'},
              hrmsId: {type: 'string'},
              uidNo: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      empNm?: string | null;
      sex: string;
      empCat: string;
      dob: string;
      doits: string;
      selMode: string | null;
      batch?: number | null;
      grade: string;
      phoneOff?: string | null;
      phoneResi?: string | null;
      ipasEmpNo: string;
      mob?: string | null;
      emailOff?: string | null;
      emailPers?: string | null;
      remark?: string | null;
      srOrderNo?: number | null;
      cadre?: string | null;
      lienRly: string;
      crntOrg: string;
      hrmsId: string;
      uidNo: string;
    },
  ): Promise<object> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const requiredTextFields = [
      body?.empId,
      body?.sex,
      body?.empCat,
      body?.dob,
      body?.doits,
      body?.grade,
      body?.ipasEmpNo,
      body?.lienRly,
      body?.crntOrg,
      body?.hrmsId,
      body?.uidNo,
    ];

    if (
      requiredTextFields.some(
        value => typeof value !== 'string' || !value.trim(),
      ) ||
      !['M', 'F'].includes(body.sex.toUpperCase()) ||
      !/^[A-Z0-9]{11}$/i.test(body.ipasEmpNo) ||
      (body.mob != null && !/^[6-9]\d{9}$/.test(body.mob)) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.dob) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.doits)
    ) {
      throw new HttpErrors.BadRequest('Invalid employee details.');
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const dobDate = new Date(`${body.dob}T00:00:00Z`);
    const doitsDate = new Date(`${body.doits}T00:00:00Z`);

    if (
      Number.isNaN(dobDate.getTime()) ||
      Number.isNaN(doitsDate.getTime()) ||
      dobDate.getUTCFullYear() < currentYear - 61 ||
      dobDate.getUTCFullYear() > currentYear - 18
    ) {
      throw new HttpErrors.BadRequest('Invalid date of birth or service date.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const existingEmployees = await this.genEmpMRepository.find(
        {where: {empId: body.empId}},
        {transaction: tx},
      );

      if (existingEmployees.length > 0) {
        throw new HttpErrors.BadRequest(
          `Employee already exists with id-(${body.empId})!`,
        );
      }

      const grades = await this.empGradeMRepository.find(
        {where: {gradeId: body.grade}},
        {transaction: tx},
      );

      if (grades.length === 0) {
        throw new HttpErrors.BadRequest('Invalid Grade!');
      }

      if (grades[0].grdGroup === 'A' && !body.batch) {
        throw new HttpErrors.BadRequest(
          'Exam batch is mandatory for Group A employees!',
        );
      }

      const retirementDate = new Date(
        Date.UTC(
          dobDate.getUTCFullYear() + 60,
          dobDate.getUTCMonth(),
          dobDate.getUTCDate(),
        ),

      );

      const dor = [
        retirementDate.getUTCFullYear(),
        String(retirementDate.getUTCMonth() + 1).padStart(2, '0'),
        String(retirementDate.getUTCDate()).padStart(2, '0'),
      ].join('-');

      const employeeData: Partial<GenEmpM> = {
        ...body,
        empId: body.empId,
        empNm: body.empNm ?? undefined,
        sex: body.sex.toUpperCase(),
        empCat: body.empCat.toUpperCase(),
        hrmsId: body.hrmsId.toUpperCase(),
        dob: body.dob,
        doits: body.doits,
        dor,
        empStatus: 'S',
        userId: authUser.userid,
        dateStamp: new Date().toISOString(),
        selMode: body.selMode ?? undefined,
        batch: body.batch ?? undefined,
        phoneOff: body.phoneOff ?? undefined,
        phoneResi: body.phoneResi ?? undefined,
        mob: body.mob ?? undefined,
        emailOff: body.emailOff ?? undefined,
        emailPers: body.emailPers ?? undefined,
        remark: body.remark ?? undefined,
        cadre: body.cadre ?? undefined,
        srOrderNo: body.srOrderNo ?? undefined,
      };
      await this.genEmpMRepository.create(employeeData, {
        transaction: tx,
      });

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }
  @post('/getCadreSummaryDetails')
  async getCadreSummaryDetails(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['postCader', 'orgNm'],
            properties: {
              postCader: {type: 'string'},
              orgNm: {type: 'string'},
            },
          },
        },
      },
    })
    body: {postCader: string; orgNm: string},
  ): Promise<object> {
    if (
      !body.postCader?.trim() ||
      !body.orgNm?.trim()
    ) {
      this.response.status(400).send({
        ['message_1969']: 'postCader and orgNm are required.',
      });
      return {};
    }
    const sql =
      'SELECT cadre_summary AS "cadreSummary" FROM ircms.cadre_summary($1, $2)';
    const rows = (await this.dataSource.execute(sql, [
      body.postCader,
      body.orgNm,
    ])) as Array<{cadreSummary: unknown}>;

    return {
      ['message_1970']: rows[0]?.cadreSummary,
    };
  }
  @get('/getCadreSummary')
  async getCadreSummary(): Promise<object> {
    const query = this.request.query as {
      orgNm?: string;
      cadre?: string;
      rowHead?: string;
      colHead?: string;
      level?: string;
      location?: string;
    };

    const filters: Record<string, string> = {};

    for (const key of ['orgNm', 'cadre', 'rowHead', 'colHead'] as const) {
      const value = query[key]?.trim();
      if (value) {
        filters[key] = value;
      }
    }

    if (!Object.keys(filters).length) {
      this.response.status(400).send({
        ['message_1930']: 'Please send atleast one search parameter!',
      });
      return {};
    }
    if (!filters.orgNm) {
      this.response.status(400).send({
        ['message_1931']: '"orgNm" is required.',
      });
      return {};
    }

    const columnMap: Record<string, string> = {
      orgNm: 'org_nm',
      cadre: 'cadre',
      rowHead: 'row_head',
      colHead: 'col_head',
    };

    const conditions: string[] = [];
    const params: string[] = [];

    for (const [key, value] of Object.entries(filters)) {
      params.push(value);
      conditions.push(
        `${columnMap[key]} = $${params.length}`,
      );
    }

    const summarySql = `
      SELECT
        org_nm AS "orgNm",
        cadre,
        row_head AS "rowHead",
        col_head AS "colHead",
        remarks,
        user_by AS "userBy",
        date_stamp AS "dateStamp"
      FROM ircms.cadre_summary_t
      WHERE ${conditions.join(' AND ')}
    `;

    const summaries = (await this.dataSource.execute(
      summarySql,
      params,
    )) as Array<Record<string, unknown>>;

    if (!summaries.length) {
      this.response.status(400).send({
        ['message_1931']: `No summary exists for ${filters.orgNm}!`,
      });
      return {};
    }

    const cadreIds = [
      ...new Set(summaries.map(item => String(item.cadre))),
    ];

    const cadreSql = `
      SELECT
        cadre_id AS "cadreId",
        cadre_desc AS "cadreDesc",
        dept_desc AS "deptDesc",
        go_live_flag AS "goLiveFlag"
      FROM ircms.gen_cadre_m
      WHERE cadre_id = ANY($1::varchar[])
    `;

    const cadreRows = (await this.dataSource.execute(
      cadreSql,
      [cadreIds],
    )) as Array<Record<string, unknown>>;

    if (!cadreRows.length) {
      this.response.status(400).send({
        ['message_1932']: 'Invalid Cadre!',
      });
      return {};
    }
    const cadreMap = new Map(
      cadreRows.map(cadre => [
        String(cadre.cadreId),
        {
          cadreDesc: cadre.cadreDesc,
          deptDesc: cadre.deptDesc,
          goLiveFlag: cadre.goLiveFlag,
        },
      ]),
    );

    const invalidCadres: string[] = [];

    const finalResultList = summaries.map(summary => {
      const cadreId = String(summary.cadre);
      const cadreDetails = cadreMap.get(cadreId);

      if (!cadreDetails) {
        invalidCadres.push(cadreId);
        return null;
      }

      return {
        ...summary,
        cadreDetails,
      };
    });

    if (invalidCadres.length) {
      this.response.status(400).send({
        ['message_1933']: `The following cadre(s) (${invalidCadres.toString()} for '${filters.orgNm}' are invalid!`,
      });
      return {};
    }

    return {
      message: finalResultList,
    };
  }

  @get('/getEmpDetails')
  async getEmpDetails(
    @param.query.string('empId') empId: string,
  ): Promise<object> {
    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    const employees = await this.genEmpMRepository.find({
      where: {empId},
    });

    if (!employees.length) {
      this.response.status(400).send({
        ['message_1996']: 'No employee exists!',
      });
      return {};
    }

    const empDetails = {...employees[0]} as Record<string, unknown>;

    for (const prop of [
      'ipasEmpId',
      'updateUser',
      'updateDate',
      'dateStamp',
    ]) {
      delete empDetails[prop];
    }

    return {message: empDetails};
  }
  @get('/getEmployeeOrgPreference')
  async getEmployeeOrgPreference(
    @param.query.string('empId') empId: string,
  ): Promise<object> {
    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    // Fetch employee details
    const employees = await this.genEmpMRepository.find({
      where: {empId},
    });

    if (!employees.length) {
      this.response.status(400).send({
        ['message_1935']: 'Employee doesnot exists!',
      });
      return {};
    }

    const employeeDetails = {
      ...employees[0],
    } as Record<string, unknown>;

    // Remove sensitive and unnecessary employee fields
    const excludedFields = [
      'phoneOff',
      'phoneResi',
      'mob',
      'emailOff',
      'emailPers',
      'pan',
      'pf',
      'passport',
      'uidNo',
      'sbNo',
      'residAdd',
      'bldGrp',
      'userId',
      'dateStamp',
      'homeTown',
      'updateUser',
      'updateDate',
      'pAddr',
      'vacYear',
      'dpcDate',
      'pAddrContact',
      'ipasEmpNo',
      'ipasEmpId',
      'hrmsId',
    ];

    for (const field of excludedFields) {
      delete employeeDetails[field];
    }

    // OrgPrefT has a composite primary key, so use parameterized SQL.
    const preferences = (await this.dataSource.execute(
      `SELECT
         emp_id AS "empId",
         pref_no AS "prefNo",
         org_slno AS "orgSlno",
         user_by AS "userBy",
         date_stamp AS "dateStamp"
       FROM ircms.org_pref_t
       WHERE emp_id = $1`,
      [empId],
    )) as Array<Record<string, unknown>>;
    if (!preferences.length) {
      this.response.status(400).send({
        ['message_1936']: 'Employee has no preference for any organisation!',
      });
      return {};
    }
    return {
      empOrgPrefDetails: preferences,
      employeeDetails: {...employeeDetails},
    };
  }
  @get('/getEmployeeOrgPreferenceOnly')
  async getEmployeeOrgPreferenceOnly(
    @param.query.string('empId') empId: string,
  ): Promise<object> {
    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    // Verify that the employee exists.
    const employees = await this.genEmpMRepository.find({
      where: {empId},
    });

    if (!employees.length) {
      throw new HttpErrors.BadRequest('Employee does not exists!');
    }

    // OrgPrefT has a composite primary key; use parameterized SQL.
    const preferences = (await this.dataSource.execute(
      `SELECT
         emp_id AS "empId",
         pref_no AS "prefNo",
         org_slno AS "orgSlno",
         user_by AS "userBy",
         date_stamp AS "dateStamp"
       FROM ircms.org_pref_t
       WHERE emp_id = $1
       ORDER BY pref_no ASC
       LIMIT 5`,
      [empId],
    )) as Array<Record<string, unknown>>;

    if (!preferences.length) {
      throw new HttpErrors.BadRequest(
        'Employee has no preference for any organisation!',
      );
    }

    const formatDate = (value: unknown): string => {
      if (!value) return '-';

      const date = new Date(value as string | number | Date);
      if (Number.isNaN(date.getTime())) return String(value);

      const pad = (num: number) => String(num).padStart(2, '0');

      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
        date.getDate(),
      )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
        date.getSeconds(),
      )}`;
    };

    const result: Array<Record<string, unknown>> = preferences.map(
      (preference) => ({
        ...preference,
        prefNo: String(preference.prefNo),
        dateStamp: formatDate(preference.dateStamp),
      }),
    );

    // Fill missing preference slots up to five, as in LB3.
    const existingPrefNos = new Set(
      result.map((preference) => Number(preference.prefNo)),
    );

    for (let prefNo = 1; prefNo <= 5; prefNo++) {
      if (!existingPrefNos.has(prefNo)) {
        result.push({
          empId,
          prefNo: String(prefNo),
          orgSlno: '-',
          userBy: '-',
          dateStamp: '-',
        });
      }
    }

    result.sort(
      (a, b) => Number(a.prefNo) - Number(b.prefNo),
    );

    return {
      empOrgPrefDetails: result,
    };
  }
  @post('/getPostCodeCommon')
  async getPostCodeCommon(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['orgNm', 'cadre'],
            properties: {
              orgNm: {type: 'string'},
              cadre: {type: 'string'},
            },
          },
        },
      },
    })
    body: {orgNm: string; cadre: string},
  ): Promise<object[]> {
    const {orgNm, cadre} = body;

    if (!orgNm?.trim() || !cadre?.trim()) {
      throw new HttpErrors.BadRequest('orgNm and cadre are required.');
    }

    // Find post codes already occupied by CP or CA postings.
    const existingPostings = await this.empPostingRepository.find({
      where: {
        postingStatus: {inq: ['CP', 'CA']},
      },
      fields: {postCode: true},
    });

    const occupiedPostCodes = [
      ...new Set(
        existingPostings
          .map(posting => posting.postCode)
          .filter((code): code is string => Boolean(code)),
      ),
    ];

    // Return enabled posts for the organisation and cadre.
    const genPostMFindData = await this.genPostMRepository.find({
      where: {
        orgNm,
        enblFlag: 'Y',
        postCader: {inq: ['GEN', cadre]},
        postCode: {nin: occupiedPostCodes},
      },
    });

    return genPostMFindData;
  }

  @post('/getPostCodeCommonForVacent')
  async getPostCodeCommonForVacent(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['orgNm', 'cadre'],
            properties: {
              orgNm: {type: 'string'},
              cadre: {type: 'string'},
            },
          },
        },
      },
    })
    body: {orgNm: string; cadre: string},
  ): Promise<object[]> {
    const {orgNm, cadre} = body;

    if (!orgNm?.trim() || !cadre?.trim()) {
      throw new HttpErrors.BadRequest('orgNm and cadre are required.');
    }

    const existingPostings = await this.empPostingRepository.find({
      where: {
        postingStatus: {inq: ['CP', 'CA']},
      },
      fields: {postCode: true},
    });

    const occupiedPostCodes = [
      ...new Set(
        existingPostings
          .map(posting => posting.postCode)
          .filter((code): code is string => Boolean(code)),
      ),
    ];

    const vacantPosts = await this.genPostMRepository.find({
      where: {
        orgNm,
        enblFlag: 'Y',
        postCader: {inq: ['GEN', cadre]},
        postCode: {nin: occupiedPostCodes},
      },
      order: ['postCader DESC', 'postGrade DESC'],
    });

    return vacantPosts;
  }
  @post('/insertEmporgpreft')
  async insertEmporgpreft(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'orgSlno', 'prefNo', 'createUser'],
            properties: {
              empId: {type: 'string'},
              orgSlno: {type: 'string'},
              prefNo: {type: 'number'},
              createUser: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      orgSlno: string;
      prefNo: number;
      createUser: string;
    },
  ): Promise<object> {
    const {empId, orgSlno, prefNo, createUser} = body;

    if (
      !empId?.trim() ||
      !orgSlno?.trim() ||
      !createUser?.trim() ||
      !Number.isFinite(prefNo)
    ) {
      throw new HttpErrors.BadRequest('Invalid or missing input parameters.');
    }

    await this.dataSource.execute(
      `INSERT INTO ircms.emp_org_pref_t
        (emp_id, org_slno, pref_no, create_user, create_time_stamp)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [empId, orgSlno, prefNo, createUser],
    );

    return {message: 'Success!'};
  }


  @post('/relieveEmpPosting')
  async relieveEmpPosting(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: [
              'empNo',
              'postCode',
              'fromDt',
              'toDt',
              'rlvDayPart',
            ],
            properties: {
              empNo: {type: 'string'},
              postCode: {type: 'string'},
              fromDt: {type: 'string', format: 'date-time'},
              toDt: {type: 'string', format: 'date-time'},
              rlvOrderNo: {type: 'string'},
              rlvDayPart: {type: 'string', enum: ['AN', 'FN']},
            },
          },
        },
      },
    })
    body: {
      empNo: string;
      postCode: string;
      fromDt: string;
      toDt: string;
      rlvOrderNo?: string;
      rlvDayPart: 'AN' | 'FN';
    },
  ): Promise<object> {
    const {empNo, postCode, fromDt, toDt, rlvOrderNo, rlvDayPart} = body;

    // Validate required fields.
    if (!empNo?.trim() || !postCode?.trim() || !fromDt || !toDt) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    if (!['AN', 'FN'].includes(rlvDayPart)) {
      throw new HttpErrors.BadRequest('Invalid relieving day part.');
    }

    // Validate dates.
    const fromDate = new Date(fromDt);
    const toDate = new Date(toDt);

    if (
      Number.isNaN(fromDate.getTime()) ||
      Number.isNaN(toDate.getTime())
    ) {
      throw new HttpErrors.BadRequest('Invalid relieving dates.');
    }

    if (fromDate.getTime() > Date.now()) {
      throw new HttpErrors.BadRequest('From Date cannot be in the future.');
    }

    if (toDate.getTime() < fromDate.getTime()) {
      throw new HttpErrors.BadRequest(
        'To Date should not be earlier than From Date.',
      );
    }

    // Normalize dates for PostgreSQL DATE comparison.
    const fromDateOnly = fromDate.toISOString().slice(0, 10);
    const toDateOnly = toDate.toISOString().slice(0, 10);

    // Validate employee.
    const empData = await this.genEmpMRepository.find({
      where: {empId: empNo},
    });



    // Validate post code.
    const postCodeData = await this.genPostMRepository.find({
      where: {postCode},
    });

    if (!postCodeData.length) {
      this.response.status(400).send({
        ['message_1957']: 'Invalid PostCode!',
      });
      return {};
    }

    // Find the existing posting.
    const previousPostingData = await this.empPostingRepository.find({
      where: {empNo, postCode},
    });

    const previousPosting = previousPostingData.find(posting => {
      const existingDate = new Date(posting.fromDt)
        .toISOString()
        .slice(0, 10);

      return existingDate === fromDateOnly;
    });

    if (!previousPosting) {
      throw new HttpErrors.BadRequest(
        `${empData[0].empNm ?? empNo} doesnot hold this post(${postCodeData[0].postFullDesc ?? postCode})!`,
      );
    }

    // Map the existing posting status to its relieved status.
    const statusMap: Record<string, string> = {
      CP: 'PP',
      CT: 'PT',
      CL: 'PL',
      DP: 'PD',
      CA: 'PA',
    };

    const newStatus = previousPosting.postingStatus
      ? statusMap[previousPosting.postingStatus]
      : undefined;

    if (!newStatus) {
      throw new HttpErrors.BadRequest(
        'Posting cannot be relieved because its current status is invalid.',
      );
    }

    // Get authenticated user.
    const authRequest = this.request as Request & {
      user?: {userid?: string};
    };

    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    // Update using all three identifying fields of the composite key.
    await this.dataSource.execute(
      `UPDATE ircms.emp_posting
       SET to_dt = $1,
           rlv_order_no = COALESCE($2, rlv_order_no),
           rlv_user_id = $3,
           rlv_date_stamp = CURRENT_TIMESTAMP,
           posting_status = $4
       WHERE emp_no = $5
         AND post_code = $6
         AND from_dt = $7`,
      [
        toDateOnly,
        rlvOrderNo ?? null,
        userId,
        newStatus,
        empNo,
        postCode,
        fromDateOnly,
      ],
    );

    return {
      message: `${empData[0].empNm ?? empNo} successfully relieved from ${postCodeData[0].postFullDesc ?? postCode}.`,
    };
  }
  @post('/updateNodalOfficers')
  async updateNodalOfficers(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['cadre', 'rly', 'slno', 'name', 'designation'],
            properties: {
              cadre: {type: 'string'},
              rly: {type: 'string'},
              slno: {type: 'number', enum: [1, 2]},
              name: {type: 'string'},
              designation: {type: 'string'},
              emailId: {type: 'string'},
              mob: {type: 'string'},
            },
          },
        },
      },
    })
    requestBodyData: object,
  ): Promise<object> {
    const body = this.request.body as Record<string, unknown>;
    // Validate request body.
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpErrors.BadRequest('Invalid request body.');
    }

    const {cadre, rly, slno, name, designation, emailId, mob} = body;

    if (
      typeof cadre !== 'string' || !cadre ||
      typeof rly !== 'string' || !rly ||
      typeof name !== 'string' || !name ||
      typeof designation !== 'string' || !designation
    ) {
      this.response.status(400).send({
        ['message_1965']: 'cadre, rly, name and designation are required.',
      });
      return {};
    }

    if (typeof slno !== 'number' || ![1, 2].includes(slno)) {
      this.response.status(400).send({
        ['message_1965']: 'slno must be either 1 or 2.',
      });
      return {};
    }

    if (
      (emailId !== undefined &&
        (typeof emailId !== 'string' || emailId.length === 0)) ||
      (mob !== undefined &&
        (typeof mob !== 'string' || mob.length === 0))
    ) {
      this.response.status(400).send({
        ['message_1965']: 'emailId and mob must be strings.',
      });
      return {};
    }

    // Validate cadre.
    const cadreRows = (await this.dataSource.execute(
      `SELECT cadre_id
       FROM ircms.gen_cadre_m
       WHERE cadre_id = $1`,
      [cadre],
    )) as Array<Record<string, unknown>>;

    if (!cadreRows.length) {
      this.response.status(400).send({
        ['message_1924']: `Invalid Cadre(${cadre})!`,
      });
      return {};
    }
    // Validate organisation.
    const locationRows = (await this.dataSource.execute(
      `SELECT lctn_slno
       FROM ircms.gen_lctn_m
       WHERE lctn_slno = $1`,
      [rly],
    )) as Array<Record<string, unknown>>;

    if (!locationRows.length) {
      this.response.status(400).send({
        ['message_1925']: `Invalid Organisation(${rly})!`,
      });
      return {};
    }
    // Check whether the nodal officer already exists.
    const existingRows = (await this.dataSource.execute(
      `SELECT cadre
       FROM ircms.ircms_nodal_office
       WHERE cadre = $1
         AND rly = $2
         AND slno = $3`,
      [cadre, rly, slno],
    )) as Array<Record<string, unknown>>;

    const email = emailId ?? null;
    const mobile = mob ?? null;

    if (existingRows.length > 0) {
      // Update non-key fields only.
      await this.dataSource.execute(
        `UPDATE ircms.ircms_nodal_office
        SET name = $1,
          designation = $2,
          mob = COALESCE($3, mob),
          e_mailid = COALESCE($4, e_mailid)
         WHERE cadre = $5
           AND rly = $6
           AND slno = $7`,
        [
          name,
          designation,
          mobile,
          email,
          cadre,
          rly,
          slno,
        ],
      );
    } else {
      // Insert a new nodal officer.
      await this.dataSource.execute(
        `INSERT INTO ircms.ircms_nodal_office
           (cadre, rly, slno, name, designation, mob, e_mailid)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          cadre,
          rly,
          slno,
          name,
          designation,
          mobile,
          email,
        ],
      );
    }

    const action = existingRows.length > 0 ? 'updated' : 'created';

    return {
      message: `Nodal Officer for '${rly}-${cadre}' ${action} successfully!`,
    };
  }

  @get('/nodalOfficeDetails')
  async nodalOfficeDetails(
    @param.query.string('cadre') cadre?: string,
    @param.query.string('rly') rly?: string,
  ): Promise<object[]> {
    // Validate cadre if supplied.
    if (cadre) {
      const cadreRows = (await this.dataSource.execute(
        `SELECT cadre_id
         FROM ircms.gen_cadre_m
         WHERE cadre_id = $1`,
        [cadre],
      )) as Array<Record<string, unknown>>;

      if (!cadreRows.length) {
        this.response.status(400).send({
          ['message_1926']: `Invalid cadre(${cadre})!`,
        });
        return [];
      }
    }

    // Validate organisation if supplied.
    if (rly) {
      const locationRows = (await this.dataSource.execute(
        `SELECT lctn_slno
         FROM ircms.gen_lctn_m
         WHERE lctn_slno = $1`,
        [rly],
      )) as Array<Record<string, unknown>>;

      if (!locationRows.length) {
        this.response.status(400).send({
          ['message_1927']: `Invalid Organisation(${rly})!`,
        });
        return [];
      }
    }

    // Build filters only for supplied query parameters.
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (cadre) {
      params.push(cadre);
      conditions.push(`cadre = $${params.length}`);
    }

    if (rly) {
      params.push(rly);
      conditions.push(`rly = $${params.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const rows = await this.dataSource.execute(
      `SELECT x.*
       FROM ircms.ircms_nodal_office x
       ${whereClause}`,
      params,
    );

    return rows as object[];
  }

  @post('/newPosting')
  async newPosting(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',

            properties: {
              empNo: {type: 'string'},
              postCode: {type: 'string'},
              fromDt: {type: 'string', format: 'date-time'},
              toDt: {type: 'string', format: 'date-time', nullable: true},
              postingStatus: {type: 'string'},
              postFullDesc: {type: 'string'},
              orgNm: {type: 'string'},
              orgUnit: {type: 'string'},
              location: {type: 'string'},
              lctnCode: {type: 'string'},
              remarks: {type: 'string'},
              issueDt: {type: 'string', format: 'date-time', nullable: true},
              jngOrderNo: {type: 'string', nullable: true},
              entryFlag: {type: 'string', minLength: 1, maxLength: 1},
            },
          },
        },
      },
    })
    body: {
      empNo: string;
      postCode: string;
      fromDt: string;
      toDt?: string | null;
      postingStatus?: string;
      postFullDesc: string;
      orgNm: string;
      orgUnit?: string;
      location?: string;
      lctnCode: string;
      remarks?: string;
      issueDt?: string | null;
      jngOrderNo?: string | null;
      entryFlag?: string | null;
    },
  ): Promise<object> {
    const schema = Joi.object({
      empNo: Joi.string().required(),
      postCode: Joi.string().required(),
      fromDt: Joi.date().iso().max('now').required(),
      toDt: Joi.date().iso().allow(null, ''),
      postingStatus: Joi.string(),
      postFullDesc: Joi.string().required(),
      orgNm: Joi.string().required(),
      orgUnit: Joi.string(),
      location: Joi.string(),
      remarks: Joi.string(),
      issueDt: Joi.date().iso().allow(null, ''),
      jngOrderNo: Joi.date().iso().allow(null, ''),
      entryFlag: Joi.string().length(1).allow(null, ''),
    }).unknown(true);

    const validationResult = schema.validate(body);

    if (validationResult.error) {
      this.response.status(400).send({
        ['message_1955']: validationResult.error.details[0].message,
      });
      return {};
    }
    const {
      empNo,
      postCode,
      fromDt,
      toDt,
      postingStatus,
      postFullDesc,
      orgNm,
      orgUnit,
      location,
      lctnCode,
      remarks,
      issueDt,
      jngOrderNo,
    } = validationResult.value;


    // Validate employee.
    const empData = await this.genEmpMRepository.find({
      where: {empId: empNo},
    });

    if (!empData.length) {
      this.response.status(400).send({
        ['message_1956']: 'Employee doesnot exist!',
      });
      return {};
    }

    // Validate post code.
    const postCodeData = await this.genPostMRepository.find({
      where: {postCode},
    });

    if (!postCodeData.length) {
      this.response.status(400).send({
        ['message_1957']: 'Invalid PostCode!',
      });
      return {};
    }
    // Check whether the same employee already has this post
    // with the same From Date.
    const previousPostingData = await this.empPostingRepository.find({
      where: {empNo, postCode},
    });
    const duplicatePosting = previousPostingData.some(posting => {
      const existingDate = new Date(posting.fromDt).toISOString().slice(0, 10);
      const requestedDate = new Date(fromDt).toISOString().slice(0, 10);

      return existingDate === requestedDate;
    });

    if (duplicatePosting) {
      this.response.status(400).send({
        ['message_1958']: `Posting already exists for ${empData[0].empNm}(${postCodeData[0].postFullDesc})!`,
      });
      return {};
    }

    // Validate posting status, if supplied.
    const currentPostingStatus = ['CP', 'CT', 'CL', 'DP', 'CA'];

    if (postingStatus) {
      const statusRows = (await this.dataSource.execute(
        `SELECT status_code
       FROM ircms.posting_status
       WHERE status_code = $1`,
        [postingStatus],
      )) as Array<{statuscode: string}>;

      if (!statusRows.length) {
        this.response.status(400).send({
          ['message_1959']: 'Invalid Posting Status!',
        });
        return {};
      }
      if (currentPostingStatus.includes(postingStatus) && !toDt) {
        this.response.status(400).send({
          ['message_1960']: `To Date is mandatory for posting statuses(${currentPostingStatus})`,
        });
        return {};
      }
      if (toDt && new Date(fromDt) > new Date(toDt)) {
        const formatLegacyDate = (value: string): string => {
          const date = new Date(value);
          const day = date.getUTCDate();
          const suffix =
            day % 10 === 1 && day % 100 !== 11
              ? 'st'
              : day % 10 === 2 && day % 100 !== 12
                ? 'nd'
                : day % 10 === 3 && day % 100 !== 13
                  ? 'rd'
                  : 'th';

          const month = date.toLocaleString('en-GB', {
            month: 'short',
            timeZone: 'UTC',
          });

          return `${day}${suffix} ${month} ${date.getUTCFullYear()}`;
        };

        this.response.status(400).send({
          ['message_1961']: `From date(${formatLegacyDate(fromDt)}) should be less than To date(${formatLegacyDate(toDt)})!`,
        });
        return {};
      }
    }

    // Validate organisation.
    const organisationRows = (await this.dataSource.execute(
      `SELECT lctn_slno
     FROM ircms.gen_lctn_m
     WHERE lctn_slno = $1`,
      [orgNm],
    )) as Array<{lctnslno: string}>;

    if (!organisationRows.length) {
      this.response.status(400).send({
        ['message_1962']: `Organisation ${orgNm} doesnot exist!`,
      });
      return {};
    }

    // Validate location.
    const locationRows = (await this.dataSource.execute(
      `SELECT lctn_code
     FROM ircms.post_lctn_m
     WHERE lctn_code = $1`,
      [lctnCode],
    )) as Array<{lctncode: string}>;

    if (!locationRows.length) {
      this.response.status(400).send({
        ['message_1963']: `Location ${lctnCode} doesnot exist!`,
      });
      return {};
    }

    // Get authenticated user.
    const authRequest = this.request as Request & {
      user?: {userid?: string};
    };

    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    // Preserve the legacy counter calculation.
    const empPostingCounter = previousPostingData.length + 1;
    const postHolderCounter = previousPostingData.filter(
      posting => posting.postCode === postCode,
    ).length + 1;


    // Insert using SQL because EmpPosting has a composite primary key.
    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      await this.dataSource.execute(
        `INSERT INTO ircms.emp_posting (
           emp_no,
           post_code,
           from_dt,
           to_dt,
           posting_status,
           emp_posting_counter,
           post_holder_counter,
           post_full_desc,
           org_nm,
           org_unit,
           location,
           remarks,
           issue_dt,
           jng_order_no,
           entry_flag,
           user_id,
           date_stamp
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9,
           $10, $11, $12, $13, $14, $15, $16, $17
         )`,
        [
          empNo,
          postCode,
          fromDt,
          toDt ?? null,
          postingStatus ?? null,
          empPostingCounter,
          postHolderCounter,
          postFullDesc,
          orgNm,
          orgUnit ?? null,
          location ?? null,
          remarks ?? null,
          issueDt ?? null,
          jngOrderNo ?? null,
          'S',
          userId,
          new Date(),
        ],
        {transaction: tx},
      );

      await tx.commit();
      return {
        message: `${empData[0].empNm} successfully posted as ${postCodeData[0].postFullDesc}.`,
      };
    } catch (error) {
      try {
        await tx.rollback();
      } catch {
        // Preserve the original error.
      }

      this.response.status(400).send({
        ['message_1964']: 'ERROR- Something went wrong! Contact FMM.',
      });
      return {};
    }
  }
  @post('/listEmporgpreft')
  async listEmporgpreft(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId'],
            properties: {
              empId: {type: 'string'},
            },
          },
        },
      },
    })
    body: {empId: string},
  ): Promise<object> {
    const empId = body.empId;

    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    const employees = await this.genEmpMRepository.find({
      where: {empId},
    });

    if (!employees.length) {
      throw new HttpErrors.BadRequest('Employee does not exist!');
    }

    const preferences = (await this.dataSource.execute(
      `SELECT
       emp_id AS "empId",
       org_slno AS "orgSlno",
       pref_no AS "prefNo",
       create_user AS "createUser",
       create_time_stamp AS "createTimeStamp",
       update_user AS "updateUser",
       update_time_stamp AS "updateTimeStamp"
     FROM ircms.emp_org_pref_t
     WHERE emp_id = $1
     ORDER BY pref_no ASC`,
      [empId],
    )) as Array<Record<string, unknown>>;

    return {
      message: preferences,
    };
  }


  @post('/updateEmployeeLocationPreference')
  async updateEmployeeLocationPreference(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'prefNo', 'lctnCode'],
            properties: {
              empId: {type: 'string'},
              prefNo: {type: 'number', minimum: 1, maximum: 3},
              lctnCode: {type: 'string'},
            },
          },
        },
      },
    })
    body: {empId: string; prefNo: number; lctnCode: string},
  ): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const userBy = authRequest.user?.userid;

    if (!userBy) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const {empId, prefNo, lctnCode} = body;

    if (
      !empId?.trim() ||
      !lctnCode?.trim() ||
      !Number.isInteger(prefNo) ||
      prefNo < 1 ||
      prefNo > 3
    ) {
      throw new HttpErrors.BadRequest('Invalid or missing input parameters.');
    }

    // Validate user.
    const users = (await this.dataSource.execute(
      `SELECT user_id
       FROM ircms.gen_user_m
       WHERE user_id = $1`,
      [userBy],
    )) as object[];

    if (!users.length) {
      this.response.status(400).send({
        ['message_1920']: 'Invalid UserId!',
      });
      return;
    }

    // Validate location and obtain its name.
    const locations = (await this.dataSource.execute(
      `SELECT lctn_nm AS "lctnNm"
       FROM ircms.post_lctn_m
       WHERE lctn_code = $1`,
      [lctnCode],
    )) as Array<{lctnNm: string}>;

    if (!locations.length) {
      this.response.status(400).send({
        ['message_1921']: `Location-(${lctnCode}) is invalid!`,
      });
      return;
    }

    const locationName = locations[0].lctnNm;

    // Validate employee.
    const employees = (await this.dataSource.execute(
      `SELECT emp_id
       FROM ircms.gen_emp_m
       WHERE emp_id = $1`,
      [empId],
    )) as object[];

    if (!employees.length) {
      this.response.status(400).send({
        ['message_1922']: `Employee with Id-${empId} does not exist!`,
      });
      return;
    }

    // Read existing preferences.
    const preferences = (await this.dataSource.execute(
      `SELECT
         pref_no AS "prefNo",
         lctn_code AS "lctnCode"
       FROM ircms.emp_pref_m
       WHERE emp_id = $1
       ORDER BY pref_no ASC`,
      [empId],
    )) as Array<{prefNo: number; lctnCode: string}>;

    const existingLocation = preferences.find(
      item => item.lctnCode === lctnCode,
    );

    if (existingLocation && Number(existingLocation.prefNo) === prefNo) {
      this.response.status(400).send({
        ['message_1923']:
          `${locationName}'s preference is already set to ${prefNo}!`,
      });
      return;
    }

    const occupiedPreference = preferences.find(
      item => Number(item.prefNo) === prefNo,
    );

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      // Remove the location's previous preference, if any.
      if (existingLocation) {
        await this.dataSource.execute(
          `DELETE FROM ircms.emp_pref_m
           WHERE emp_id = $1
             AND lctn_code = $2
             AND pref_no = $3`,
          [empId, lctnCode, existingLocation.prefNo],
          {transaction: tx},
        );
      }

      // Remove the location currently occupying the requested preference.
      if (occupiedPreference) {
        await this.dataSource.execute(
          `DELETE FROM ircms.emp_pref_m
           WHERE emp_id = $1
             AND lctn_code = $2
             AND pref_no = $3`,
          [empId, occupiedPreference.lctnCode, prefNo],
          {transaction: tx},
        );
      }

      // Insert the new preference.
      await this.dataSource.execute(
        `INSERT INTO ircms.emp_pref_m
           (emp_id, lctn_code, pref_no, update_user, update_time)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
        [empId, lctnCode, prefNo, userBy],
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send({
        message: `Success - ${locationName}'s preference set to ${prefNo}.`,
      });
    } catch (error) {
      try {
        await tx.rollback();
      } catch {
        // Preserve the original error.
      }

      this.response.status(400).send({
        ['message_1964']: 'ERROR- Something went wrong! Contact FMM.',
      });
      return;
    }
  }

  @post('/updateEmployeeOrgPreference')
  async updateEmployeeOrgPreference(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'prefNo', 'orgSlno'],
            properties: {
              empId: {type: 'string'},
              prefNo: {type: 'number', minimum: 1, maximum: 5},
              orgSlno: {type: 'string'},
            },
          },
        },
      },
    })
    body: {empId: string; prefNo: number; orgSlno: string},
  ): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const userBy = authRequest.user?.userid;

    if (!userBy) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const {empId, prefNo, orgSlno} = body;

    if (
      !empId?.trim() ||
      !orgSlno?.trim() ||
      !Number.isInteger(prefNo) ||
      prefNo < 1 ||
      prefNo > 5
    ) {
      throw new HttpErrors.BadRequest('Invalid or missing input parameters.');
    }

    // Validate user.
    const users = (await this.dataSource.execute(
      `SELECT user_id
       FROM ircms.gen_user_m
       WHERE user_id = $1`,
      [userBy],
    )) as object[];

    if (!users.length) {
      this.response.status(400).send({
        ['message_1971']: 'Invalid UserId!',
      });
      return;
    }

    // Validate organisation.
    const organisations = (await this.dataSource.execute(
      `SELECT lctn_slno
       FROM ircms.gen_lctn_m
       WHERE lctn_slno = $1`,
      [orgSlno],
    )) as object[];

    if (!organisations.length) {
      this.response.status(400).send({
        ['message_1972']: `OrgSlno-(${orgSlno}) is invalid!`,
      });
      return;
    }

    // Validate employee.
    const employees = (await this.dataSource.execute(
      `SELECT emp_id
       FROM ircms.gen_emp_m
       WHERE emp_id = $1`,
      [empId],
    )) as object[];

    if (!employees.length) {
      this.response.status(400).send({
        ['message_1973']: `Employee with Id-${empId} doesnot exist!`,
      });
      return;
    }

    // Read existing organisation preferences.
    const preferences = (await this.dataSource.execute(
      `SELECT
         pref_no AS "prefNo",
         org_slno AS "orgSlno"
       FROM ircms.org_pref_t
       WHERE emp_id = $1
       ORDER BY pref_no ASC`,
      [empId],
    )) as Array<{prefNo: number; orgSlno: string}>;

    const existingOrganisation = preferences.find(
      item => item.orgSlno === orgSlno,
    );

    if (
      existingOrganisation &&
      Number(existingOrganisation.prefNo) === prefNo
    ) {
      this.response.status(400).send({
        ['message_1942']: `${orgSlno}'s preference is already set to ${prefNo}!`,
      });
      return;
    }

    const occupiedPreference = preferences.find(
      item => Number(item.prefNo) === prefNo,
    );

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      // Remove the organisation's previous preference, if any.
      if (existingOrganisation) {
        await this.dataSource.execute(
          `DELETE FROM ircms.org_pref_t
           WHERE emp_id = $1
             AND org_slno = $2
             AND pref_no = $3`,
          [empId, orgSlno, existingOrganisation.prefNo],
          {transaction: tx},
        );
      }

      // Remove the organisation occupying the requested preference.
      if (occupiedPreference) {
        await this.dataSource.execute(
          `DELETE FROM ircms.org_pref_t
           WHERE emp_id = $1
             AND org_slno = $2
             AND pref_no = $3`,
          [empId, occupiedPreference.orgSlno, prefNo],
          {transaction: tx},
        );
      }

      // Insert the new organisation preference.
      await this.dataSource.execute(
        `INSERT INTO ircms.org_pref_t
           (emp_id, org_slno, pref_no, user_by, date_stamp)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
        [empId, orgSlno, prefNo, userBy],
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send({
        message: `Success - ${orgSlno}'s preference set to ${prefNo}.`,
      });
    } catch (error) {
      try {
        await tx.rollback();
      } catch {
        // Preserve the original error.
      }
      throw error;
    }
  }

  @post('/updateEmporgpreft')
  async updateEmporgpreft(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'orgSlno', 'prefNo', 'createUser'],
            properties: {
              empId: {type: 'string'},
              orgSlno: {type: 'string'},
              prefNo: {type: 'number'},
              createUser: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      orgSlno: string;
      prefNo: number;
      createUser: string;
    },
  ): Promise<void> {
    const {empId, orgSlno, prefNo, createUser} = body;

    if (
      !empId?.trim() ||
      !orgSlno?.trim() ||
      !createUser?.trim() ||
      !Number.isFinite(prefNo)
    ) {
      throw new HttpErrors.BadRequest('Invalid or missing input parameters.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });


    try {
      // Preserve legacy updateAll behaviour: the matching values are
      // written back unchanged. This is intentionally a no-op update.
      await this.dataSource.execute(
        `UPDATE ircms.emp_org_pref_t
         SET org_slno = $2,
             pref_no = $3
         WHERE emp_id = $1
           AND org_slno = $2
           AND pref_no = $3`,
        [empId, orgSlno, prefNo],
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send({message: 'Success!'});
    } catch (error) {
      try {
        await tx.rollback();
      } catch {
        // Preserve the original error.
      }
      throw error;
    }
  }

  @post('/viewEmporgpreft')
  async viewEmporgpreft(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId'],
            properties: {
              empId: {type: 'string'},
            },
          },
        },
      },
    })
    body: {empId: string},
  ): Promise<void> {
    const {empId} = body;

    if (!empId?.trim()) {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const preferences = await this.dataSource.execute(
        `SELECT
           emp_id AS "empId",
           org_slno AS "orgSlno",
           pref_no AS "prefNo",
           create_user AS "createUser",
           create_time_stamp AS "createTimeStamp",
           update_user AS "updateUser",
           update_time_stamp AS "updateTimeStamp"
         FROM ircms.emp_org_pref_t
         WHERE emp_id = $1`,
        [empId],
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send(preferences);
    } catch (error) {
      try {
        await tx.rollback();
      } catch {
        // Preserve the original error.
      }
      throw error;
    }
  }


  @post('/newPostingOrder')
  async newPostingOrder(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: [
              'empNo',
              'orderType',
              'orderNo',
              'issueDt',
              'issueBy',
              'orderDesc',
              'trfToOrg',
              'trfToPost',
              'ordStatus',
              'reasonType',
              'remarks',
            ],
            properties: {
              empNo: {type: 'string'},
              orderType: {type: 'string'},
              orderNo: {type: 'string'},
              issueDt: {type: 'string', format: 'date'},
              issueBy: {type: 'string'},
              orderDesc: {type: 'string'},
              trfToOrg: {type: 'string', maxLength: 20},
              trfToPost: {type: 'string', maxLength: 20},
              ordStatus: {type: 'string'},
              reasonType: {type: 'string'},
              remarks: {type: 'string', nullable: true},
              impDt: {type: 'string', format: 'date', nullable: true},
            },
          },
        },
      },
    })
    body: {
      empNo: string;
      orderType: string;
      orderNo: string;
      issueDt: string;
      issueBy: string;
      orderDesc: string;
      trfToOrg: string;
      trfToPost: string;
      ordStatus: string;
      reasonType: string;
      remarks: string | null;
      impDt?: string | null;
    },
  ): Promise<object> {
    const {
      empNo,
      orderType,
      orderNo,
      issueDt,
      issueBy,
      orderDesc,
      trfToOrg,
      trfToPost,
      ordStatus,
      reasonType,
      remarks,
      impDt,
    } = body;

    // Validate required fields.
    if (
      !empNo?.trim() ||
      !orderType?.trim() ||
      !orderNo?.trim() ||
      !issueDt ||
      !issueBy?.trim() ||
      !orderDesc?.trim() ||
      !trfToOrg?.trim() ||
      !trfToPost?.trim() ||
      !ordStatus?.trim() ||
      !reasonType?.trim() ||
      remarks === undefined
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    if (trfToOrg.length > 20 || trfToPost.length > 20) {
      throw new HttpErrors.BadRequest(
        'trfToOrg and trfToPost must not exceed 20 characters.',
      );
    }

    const issueDate = new Date(issueDt);

    if (Number.isNaN(issueDate.getTime())) {
      throw new HttpErrors.BadRequest('Invalid Issue Date.');
    }

    if (impDt && Number.isNaN(new Date(impDt).getTime())) {
      throw new HttpErrors.BadRequest('Invalid Implementation Date.');
    }

    // Get authenticated user.
    const authRequest = this.request as Request & {
      user?: {userid?: string};
    };

    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    // Insert using parameterized SQL because OrderM has a composite key.
    await this.dataSource.execute(
      `INSERT INTO ircms.order_m (
       order_type,
       order_no,
       issue_dt,
       emp_no,
       issue_by,
       order_desc,
       trf_to_org,
       trf_to_post,
       ord_status,
       reason_type,
       user_id,
       date_stamp,
       remarks
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7,
       $8, $9, $10, $11, CURRENT_TIMESTAMP, $12
     )`,
      [
        orderType,
        orderNo,
        issueDt,
        empNo,
        issueBy,
        orderDesc,
        trfToOrg,
        trfToPost,
        ordStatus,
        reasonType,
        userId,
        remarks,
      ],
    );

    return {message: 'Success!'};
  }
  @post('/resetPasswordOfEndUserByRbNRly')
  async resetPasswordOfEndUserByRbNRly(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['userId', 'newPassword', 'confirmPassword'],
            properties: {
              userId: {type: 'string'},
              newPassword: {type: 'string'},
              confirmPassword: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      userId: string;
      newPassword: string;
      confirmPassword: string;
    },
  ): Promise<object> {
    const {userId, newPassword, confirmPassword} = body;

    if (
      !userId?.trim() ||
      !newPassword ||
      !confirmPassword
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    if (newPassword !== confirmPassword) {
      throw new HttpErrors.BadRequest(
        'New password and confirm password is different!',
      );
    }

    const authRequest = this.request as Request & {
      user?: AccessTokenPayload & {
        location?: string;
      };
    };

    const authUser = authRequest.user;

    if (!authUser) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const location = authUser.location;

    if (!location) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user location not found.',
      );
    }

    const genUserLoginFindData =
      await this.genUserLoginsRepository.find({
        where: {userId},
      });

    if (!genUserLoginFindData.length) {
      throw new HttpErrors.BadRequest('UserId does not exist!');
    }

    const targetUser = genUserLoginFindData[0];

    // Only End Users can have their password reset through this endpoint.
    if (targetUser.userType !== 'E') {
      throw new HttpErrors.BadRequest(
        'Password is allow for change only End User',
      );
    }

    // RB users can reset passwords for all locations.
    // Other users can reset passwords only for their own location.
    if (location !== 'RB' && targetUser.lctnSlno !== location) {
      throw new HttpErrors.BadRequest(
        `You are not allowed to change password of ${targetUser.lctnSlno} location's End Users!`,
      );
    }

    // Preserve the legacy password hashing format for compatibility.
    const encryptedPassword = createHash('sha1')
      .update(newPassword)
      .digest('base64');

    await this.genUserLoginsRepository.updateAll(
      {userPswd: encryptedPassword},
      {userId},
    );

    return {
      message: 'Password reset successfully!',
    };
  }
  @post('/updateDocumentOrder')
  async updateDocumentOrder(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: [
              'fileName',
              'fileDataBase64',
              'docDt',
              'docType',
              'empId',
              'grade',
              'plcDt',
              'ordNo',
              'ordDt',
              'uploadDt',
            ],
            properties: {
              docId: {type: 'string'},
              fileName: {type: 'string'},
              fileDataBase64: {type: 'string'},
              description: {type: 'string'},
              docDt: {type: 'string', format: 'date'},
              docType: {type: 'string'},
              empId: {type: 'string'},
              postCode: {type: 'string'},
              grade: {type: 'string'},
              plcDt: {type: 'string', format: 'date'},
              ordNo: {type: 'string'},
              ordDt: {type: 'string', format: 'date'},
              uploadDt: {type: 'string', format: 'date'},
            },
          },
        },
      },
    })
    body: {
      docId?: string;
      fileName: string;
      fileDataBase64: string;
      description?: string;
      docDt: string;
      docType: string;
      empId: string;
      postCode?: string;
      grade: string;
      plcDt: string;
      ordNo: string;
      ordDt: string;
      uploadDt: string;
    },
  ): Promise<object> {
    const {
      docId: inputDocId,
      fileName,
      fileDataBase64,
      description,
      docDt,
      docType,
      empId,
      postCode,
      grade,
      plcDt,
      ordNo,
      ordDt,
      uploadDt,
    } = body;

    if (
      !fileName?.trim() ||
      fileDataBase64 === undefined ||
      !docDt ||
      !docType?.trim() ||
      !empId?.trim() ||
      !grade?.trim() ||
      !plcDt ||
      !ordNo?.trim() ||
      !ordDt ||
      !uploadDt
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    if (
      docDataIsInvalid(docDt) ||
      docDataIsInvalid(plcDt) ||
      docDataIsInvalid(ordDt) ||
      docDataIsInvalid(uploadDt)
    ) {
      throw new HttpErrors.BadRequest('Invalid date supplied.');
    }

    if (fileName.length > 50) {
      throw new HttpErrors.BadRequest(
        'File name must not exceed 50 characters.',
      );
    }

    if (description !== undefined && description.length > 255) {
      throw new HttpErrors.BadRequest(
        'Description must not exceed 255 characters.',
      );
    }

    if (docType.length > 2) {
      throw new HttpErrors.BadRequest(
        'Document type must not exceed 2 characters.',
      );
    }

    let docId: number | undefined;

    if (inputDocId !== undefined) {
      docId = Number(inputDocId);

      if (!Number.isSafeInteger(docId) || docId <= 0) {
        throw new HttpErrors.BadRequest('Invalid docId.');
      }
    }

    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };

    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const bufferData = Buffer.from(fileDataBase64, 'base64');

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      if (docId !== undefined) {
        // Check that the requested document exists.
        const existingDocuments = (await this.dataSource.execute(
          `SELECT docid
           FROM ircms.doc_attachment_t
           WHERE docid = $1`,
          [docId],
          {transaction: tx},
        )) as Array<{docid: number | string}>;

        if (existingDocuments.length === 0) {
          throw new HttpErrors.BadRequest('docId not found!');
        }

        // Update the existing document.
        await this.dataSource.execute(
          `UPDATE ircms.doc_attachment_t
           SET
             file_name = $1,
             file_data = $2,
             description = COALESCE($3, description),
             doc_dt = $4,
             doc_type = $5,
             upload_dt = $6,
             user_id = $7,
             emp_id = $8,
             post_code = $9,
             grade = $10
           WHERE docid = $11`,
          [
            fileName,
            bufferData,
            description ?? null,
            docDt,
            docType,
            uploadDt,
            userId,
            empId,
            postCode ?? null,
            grade,
            docId,
          ],
          {transaction: tx},
        );
      } else {
        // Generate a new document ID.
        await this.dataSource.execute(
          `SELECT pg_advisory_xact_lock(
             hashtext('ircms.doc_attachment_t.doc_id')
           )`,
          [],
          {transaction: tx},
        );

        const idRows = (await this.dataSource.execute(
          `SELECT COALESCE(MAX(docid), 0) + 1 AS docid
           FROM ircms.doc_attachment_t`,
          [],
          {transaction: tx},
        )) as Array<{docid: number | string}>;

        docId = Number(idRows[0]?.docid);

        if (!Number.isSafeInteger(docId) || docId <= 0) {
          throw new HttpErrors.InternalServerError(
            'Unable to generate document ID.',
          );
        }

        await this.dataSource.execute(
          `INSERT INTO ircms.doc_attachment_t (
             doc_id,
             file_name,
             file_data,
             description,
             doc_dt,
             doc_type,
             upload_dt,
             user_id,
             emp_id,
             post_code,
             grade
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            docId,
            fileName,
            bufferData,
            description ?? null,
            docDt,
            docType,
            uploadDt,
            userId,
            empId,
            postCode ?? null,
            grade,
          ],
          {transaction: tx},
        );
      }

      // Update the matching promotion history record.
      await this.dataSource.execute(
        `UPDATE ircms.promo_hist_t
         SET
           doc_id = $1,
           update_user = $2,
           plc_dt = $3,
           ord_no = $4,
           ord_dt = $5,
           date_update = CURRENT_TIMESTAMP
         WHERE emp_id = $6
           AND plc_grade = $7`,
        [docId, userId, plcDt, ordNo, ordDt, empId, grade],
        {transaction: tx},
      );

      await tx.commit();

      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @get('/promotionHistoryDisplay')
  async promotionHistoryDisplay(
    @param.query.string('empId') empId: string,
    @param.query.string('gradeId') gradeId: string,
  ): Promise<object[]> {
    if (!empId || !gradeId) {
      throw new HttpErrors.BadRequest(
        'empId and gradeId are required.',
      );
    }

    const sql = `
      SELECT ph.*, t.*
      FROM (
        SELECT *
        FROM ircms.emp_grade_m a
        LEFT JOIN ircms.promo_hist_t b
          ON a.grade_id = b.plc_grade
          AND b.emp_id = $1
        WHERE a.grade_id NOT IN ('AS', 'JS')
          AND a.sl_no >= (
            SELECT sl_no
            FROM ircms.emp_grade_m
            WHERE grade_id = $2
          )
        ORDER BY a.sl_no DESC
      ) ph
      LEFT JOIN ircms.doc_attachment_t t
        ON ph.doc_id = t.doc_id
      ORDER BY ph.plc_dt DESC
    `;

    const rows = (await this.dataSource.execute(sql, [
      empId,
      gradeId,
    ])) as object[];

    return rows;
  }
  @post('/updateEmpPersDetailInGenEmpM')
  async updateEmpPersDetailInGenEmpM(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['empId', 'hrmsId'],
            properties: {
              empId: {type: 'string'},
              hrmsId: {type: 'string'},
              ipasEmpNo: {type: 'string'},
              lienRly: {type: 'string'},
              grp: {type: 'string'},
              salutation: {type: 'string'},
              sex: {type: 'string'},
              empCat: {type: 'string'},
              mStatus: {type: 'string'},
              spouseNm: {type: 'string'},
              fatherNm: {type: 'string'},
              motherNm: {type: 'string'},
              mob: {type: 'string'},
              emailPers: {type: 'string'},
              phoneOff: {type: 'string'},
              pan: {type: 'string'},
              pf: {type: 'string'},
              uidNo: {type: 'string'},
              pran: {type: 'string'},
              bldGrp: {type: 'string'},
              homeTown: {type: 'string'},
              residAdd: {type: 'string'},
              phoneResi: {type: 'string'},
              grpbAptDt: {type: 'string'},
              vacYear: {type: 'string'},
              dpcDateGrpa: {type: 'string'},
              pAddr: {type: 'string'},
              passport: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      empId: string;
      hrmsId: string;
      ipasEmpNo?: string;
      lienRly?: string | null;
      grp?: string;
      salutation?: string | null;
      sex?: string;
      empCat?: string;
      mStatus?: string | null;
      spouseNm?: string | null;
      fatherNm?: string | null;
      motherNm?: string | null;
      mob?: string | null;
      emailPers?: string | null;
      phoneOff?: string | null;
      pan?: string | null;
      pf?: string | null;
      uidNo?: string;
      pran?: string | null;
      bldGrp?: string | null;
      homeTown?: string | null;
      residAdd?: string | null;
      phoneResi?: string | null;
      grpbAptDt?: string | null;
      vacYear?: string | null;
      dpcDateGrpa?: string;
      pAddr?: string | null;
      passport?: string | null;
    },
  ): Promise<object> {
    if (
      !body.empId?.trim() ||
      !body.hrmsId?.trim()
    ) {
      throw new HttpErrors.BadRequest(
        'empId and hrmsId are required.',
      );
    }

    if (
      body.ipasEmpNo !== undefined &&
      body.ipasEmpNo !== null &&
      body.ipasEmpNo.length !== 11
    ) {
      throw new HttpErrors.BadRequest(
        'ipasEmpNo must be 11 characters long.',
      );
    }

    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };

    const userId = authRequest.user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const hrmsId = body.hrmsId.toUpperCase();

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      // Find employee. Do not use findById because GenEmpM
      // has a composite database primary key (emp_id, dk).
      const employeeRows = (await this.dataSource.execute(
        `SELECT *
         FROM ircms.gen_emp_m
         WHERE emp_id = $1`,
        [body.empId],
        {transaction: tx},
      )) as Array<Record<string, unknown>>;

      if (employeeRows.length === 0) {
        throw new HttpErrors.BadRequest(
          'Invalid Employee Id!',
        );
      }

      const employee = employeeRows[0];

      // Validate organisation when lienRly is supplied.
      if (body.lienRly !== undefined && body.lienRly !== null) {
        const organisationRows = await this.dataSource.execute(
          `SELECT 1
           FROM ircms.gen_lctn_m
           WHERE lctn_slno = $1`,
          [body.lienRly],
          {transaction: tx},
        );

        if (
          !Array.isArray(organisationRows) ||
          organisationRows.length === 0
        ) {
          throw new HttpErrors.BadRequest(
            `Organisation(${body.lienRly}) does not exist!`,
          );
        }
      }

      // Fetch employee details from HRMS.
      const hrmsBaseUrl = 'http://10.77.52.42:3057/api/';
      const hrmsUrl =
        `${hrmsBaseUrl}HrProcesses/empHrmsDataForIrcms` +
        `?hrmsId=${encodeURIComponent(hrmsId)}`;

      const hrmsResponse = await fetch(hrmsUrl, {
        method: 'GET',
        headers: {
          'content-type': 'application/json',
        },
      });

      if (!hrmsResponse.ok) {
        throw new Error(
          `HRMS request failed with status ${hrmsResponse.status}.`,
        );
      }

      const hrmsResponseBody = await hrmsResponse.json() as {
        message?: {
          empno?: string;
          fatherName?: string;
          gender?: string;
          appointmentDate?: string;
          designation?: string;
          billUnit?: string;
          railwayMainUnitCode?: string;
        } | null;
      };

      const hrmsData = hrmsResponseBody.message;

      // HRMS values override the corresponding request values.
      const ipasEmpNo =
        hrmsData?.empno ?? body.ipasEmpNo;

      const fatherNm =
        hrmsData?.fatherName ?? body.fatherNm;

      const sex =
        hrmsData?.gender ?? body.sex;

      const doits = hrmsData?.appointmentDate;

      const hrmsDesignation = hrmsData?.designation;
      const hrmsBillUnit = hrmsData?.billUnit;
      const hrmsOrg = hrmsData?.railwayMainUnitCode;

      // Preserve existing values whenever the request omits a field.
      const values = [
        sex ?? employee.sex,
        body.empCat ?? employee.emp_cat,
        doits ?? employee.doits,
        body.phoneOff ?? employee.phone_off,
        body.phoneResi ?? employee.phone_resi,
        body.mob ?? employee.mob,
        body.emailPers ?? employee.email_pers,
        body.pan ?? employee.pan,
        body.pf ?? employee.pf,
        body.uidNo ?? employee.uid_no,
        body.salutation ?? employee.salutation,
        body.mStatus ?? employee.m_status,
        body.residAdd ?? employee.resid_add,
        body.lienRly ?? employee.lien_rly,
        body.grp ?? employee.grp,
        body.grpbAptDt ?? employee.grpb_apt_dt,
        fatherNm ?? employee.father_nm,
        body.spouseNm ?? employee.spouse_nm,
        body.bldGrp ?? employee.bld_grp,
        body.motherNm ?? employee.mother_nm,
        body.homeTown ?? employee.home_town,
        body.vacYear ?? employee.vac_year,
        body.dpcDateGrpa ?? employee.dpc_date_grpa,
        ipasEmpNo ?? employee.ipas_emp_no,
        body.pran ?? employee.pran,
        hrmsId ?? employee.hrms_id,
        hrmsDesignation ?? employee.hrms_designation,
        hrmsBillUnit ?? employee.hrms_bill_unit,
        hrmsOrg ?? employee.hrms_org,
        body.pAddr ?? employee.p_addr,
        body.passport ?? employee.passport,
        userId,
      ];

      await this.dataSource.execute(
        `UPDATE ircms.gen_emp_m
         SET
           sex = $1,
           emp_cat = $2,
           doits = $3,
           phone_off = $4,
           phone_resi = $5,
           mob = $6,
           email_pers = $7,
           pan = $8,
           pf = $9,
           uid_no = $10,
           salutation = $11,
           m_status = $12,
           resid_add = $13,
           lien_rly = $14,
           grp = $15,
           grpb_apt_dt = $16,
           father_nm = $17,
           spouse_nm = $18,
           bld_grp = $19,
           mother_nm = $20,
           home_town = $21,
           vac_year = $22,
           dpc_date_grpa = $23,
           ipas_emp_no = $24,
           pran = $25,
           hrms_id = $26,
           hrms_designation = $27,
           hrms_bill_unit = $28,
           hrms_org = $29,
           p_addr = $30,
           passport = $31,
           update_user = $32,
           update_date = CURRENT_DATE
         WHERE emp_id = $33`,
        [...values, body.empId],
        {transaction: tx},
      );

      await tx.commit();

      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }
  @post('/forgotPassword')
  async forgotPassword(): Promise<void> {
    const body = this.request.body as {userId?: unknown};
    const userId = body?.userId;

    if (typeof userId !== 'string' || !userId.trim()) {
      throw new HttpErrors.BadRequest('userId is required.');
    }

    const user = (
      this.request as Request & {
        user?: AccessTokenPayload;
      }
    ).user;

    if (!user?.userid) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT);
    const smtpFrom = process.env.SMTP_FROM;

    if (!smtpHost || !Number.isInteger(smtpPort) || !smtpFrom) {
      throw new HttpErrors.InternalServerError(
        'SMTP configuration is incomplete.',
      );
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if ((smtpUser && !smtpPass) ?? (!smtpUser && smtpPass)) {
      throw new HttpErrors.InternalServerError(
        'SMTP authentication configuration is incomplete.',
      );
    }

    const transporter = createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: process.env.SMTP_SECURE === 'true',
      ...(smtpUser && smtpPass
        ? {auth: {user: smtpUser, pass: smtpPass}}
        : {}),
    });

    let tx:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>>
      | undefined;

    try {
      await transporter.verify();

      tx = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const users = await this.genUserLoginsRepository.find(
        {where: {userId}},
        {transaction: tx},
      );

      if (users.length === 0) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1977']: 'Invalid userId/ userId not found !',
        });
        return;
      }

      const employees = await this.genEmpMRepository.find(
        {where: {empId: userId}},
        {transaction: tx},
      );

      if (employees.length === 0) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1947']: 'Invalid emailId/ record not found',
        });
        return;
      }

      const email = employees[0].emailPers;

      if (
        typeof email !== 'string' ||
        !email.trim() ||
        email === 'null' ||
        email === 'undefined'
      ) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1948']: 'Invalid emailId/ record not found',
        });
        return;
      }

      const otp = Math.floor(
        100000 + Math.random() * 900000,
      );

      await this.empPassResetTRepository.updateAll(
        {validFlag: false},
        {userId},
        {transaction: tx},
      );

      await this.empPassResetTRepository.create(
        {
          userId,
          resetCode: String(otp),
          validFlag: true,
          createdBy: user.userid,
          createdOn: new Date()
            .toISOString()
            .slice(0, 19)
            .replace('T', ' '),
        },
        {transaction: tx},
      );

      await transporter.sendMail({
        from: smtpFrom,
        to: email,
        subject: 'OTP for password reset',
        text: `OTP for password reset is ${otp} valid for only 30 minutes`,
      });

      await tx.commit();

      this.response.status(200).send({
        message: 'OTP send successfully!',
      });
    } catch (error) {
      if (tx) {
        await tx.rollback();
      }
      throw error;
    }
  }

  @post('/pendingRelievingAndCancelationOrder')
  async pendingRelievingAndCancelationOrder(): Promise<unknown> {
    const body = this.request.body as {
      status?: unknown;
      toDateImpl?: unknown;
      issueDate?: unknown;
      empNo?: unknown;
      postCode?: unknown;
      fromDate?: unknown;
      rlvOrderNo?: unknown;
      trfToOrg?: unknown;
      remarks?: unknown;
    };

    const user = (
      this.request as Request & {
        user?: AccessTokenPayload;
      }
    ).user;

    if (!user?.userid) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const requiredStrings = [
      body?.status,
      body?.empNo,
      body?.postCode,
      body?.rlvOrderNo,
      body?.remarks,
    ];

    if (
      requiredStrings.some(
        value => typeof value !== 'string' || !value.trim(),
      ) ||
      (body.trfToOrg !== undefined &&
        typeof body.trfToOrg !== 'string')
    ) {
      throw new HttpErrors.BadRequest(
        'Invalid request parameters.',
      );
    }

    const isIsoDate = (value: unknown): value is string =>
      typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) &&
      !Number.isNaN(Date.parse(value));

    if (
      !isIsoDate(body.toDateImpl) ||
      !isIsoDate(body.issueDate) ||
      !isIsoDate(body.fromDate)
    ) {
      throw new HttpErrors.BadRequest(
        'toDateImpl, issueDate and fromDate must be valid ISO dates.',
      );
    }

    const status = body.status as string;
    const empNo = body.empNo as string;
    const postCode = body.postCode as string;
    const rlvOrderNo = body.rlvOrderNo as string;
    const remarks = body.remarks as string;
    const userId = user.userid;

    const toDateImpl = new Date(body.toDateImpl).toISOString().slice(0, 10);
    const issueDate = new Date(body.issueDate).toISOString().slice(0, 10);
    const fromDate = new Date(body.fromDate).toISOString().slice(0, 10);

    const now = new Date();
    const systemCurrentDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');

    let toStatus = 'PP';
    let ordStatus = 'CL';

    if (status === 'CP' || status === 'C') {
      toStatus = 'PP';
      ordStatus = 'JA';
    } else if (status === 'CL') {
      toStatus = 'PL';
      ordStatus = 'JA';
    } else if (status === 'CT') {
      toStatus = 'PT';
      ordStatus = 'JA';
    } else if (status === 'DP') {
      toStatus = 'PD';
      ordStatus = 'JA';
    }

    const isCancellation = status === 'CN';

    if (!isCancellation) {
      if (toDateImpl < fromDate) {
        this.response.status(400).send({
          ['message_1984']: "Releiving Date Can't be Before From Date!",
        });
        return;
      }

      if (toDateImpl < issueDate) {
        this.response.status(400).send({
          ['message_1985']:
            "Releiving Date Can't be Before Order Issue Date!",
        });
        return;
      }

      if (toDateImpl > systemCurrentDate) {
        this.response.status(400).send({
          ['message_1986']: "Releiving Date Can't be a Future Date!",
        });
        return;
      }
    } else {
      if (toDateImpl < issueDate) {
        this.response.status(400).send({
          ['message_1987']:
            "Cancelation Date Can't be Before Order Issue Date!",
        });
        return;
      }

      if (toDateImpl > systemCurrentDate) {
        this.response.status(400).send({
          ['message_1988']: "Cancelation Date Can't be a Future Date!",
        });
        return;
      }
    }

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      if (!isCancellation) {
        await this.empPostingRepository.updateAll(
          {
            toDt: toDateImpl,
            postingStatus: toStatus,
            rlvDateStamp: systemCurrentDate,
            rlvUserId: userId,
            dateStamp: systemCurrentDate,
            userId,
          },
          {
            empNo,
            postCode,
            fromDt: fromDate,
            rlvOrderNo,
          },
          {transaction: tx},
        );

        if (
          typeof body.trfToOrg === 'string' &&
          body.trfToOrg !== ''
        ) {
          await this.genEmpMRepository.updateAll(
            {
              crntOrg: body.trfToOrg,
              dateStamp: systemCurrentDate,
              userId,
            },
            {empId: empNo},
            {transaction: tx},
          );
        }
      }

      await this.orderMRepository.updateAll(
        {
          impDt: toDateImpl,
          remarks,
          ordStatus: isCancellation ? status : ordStatus,
          dateStamp: systemCurrentDate,
          userId,
        },
        {
          empNo,
          orderNo: rlvOrderNo,
          issueDt: issueDate,
        },
        {transaction: tx},
      );

      await tx.commit();
      return {message: 'Success!'};
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/resetOwnPassword')
  async resetOwnPassword(): Promise<unknown> {
    const body = this.request.body as {
      userId?: unknown;
      oldPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    const {userId, oldPassword, newPassword, confirmPassword} = body;

    if (
      typeof userId !== 'string' || !userId.trim() ||
      typeof oldPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      throw new HttpErrors.BadRequest(
        'userId, oldPassword, newPassword and confirmPassword are required.',
      );
    }

    if (newPassword !== confirmPassword) {
      this.response.status(400).send({
        ['message_1989']:
          'New password and confirm password is different!',
      });
      return;
    }

    const newUserPswd = createHash('sha1')
      .update(newPassword)
      .digest('base64');

    const oldUserPswd = createHash('sha1')
      .update(oldPassword)
      .digest('base64');

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const users = await this.genUserLoginsRepository.find(
        {where: {userId}},
        {transaction: tx},
      );

      if (users.length === 0) {
        await tx.rollback();
        throw new HttpErrors.BadRequest('Invalid userId.');
      }

      const storedPassword = users[0].userPswd;

      if (storedPassword !== oldUserPswd) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1990']: 'Old password is incorrect!',
        });
        return;
      }

      if (storedPassword === newUserPswd) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1991']:
            'Your new password and previous password is same please enter enter another new password',
        });
        return;
      }

      await this.genUserLoginsRepository.updateAll(
        {userPswd: newUserPswd},
        {userId},
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send({
        message: 'Password reset successfully!',
      });
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/resetPasswordAndVerifyOTP')
  async resetPasswordAndVerifyOTP(): Promise<unknown> {
    const body = this.request.body as {
      userId?: unknown;
      OTP?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    const {userId, OTP, newPassword, confirmPassword} = body;

    if (
      typeof userId !== 'string' || !userId.trim() ||
      typeof OTP !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      throw new HttpErrors.BadRequest(
        'userId, OTP, newPassword and confirmPassword are required.',
      );
    }

    if (newPassword !== confirmPassword) {
      this.response.status(400).send({
        ['message_1978']:
          'New password and confirm password is different!',
      });
      return;
    }

    const newUserPswd = createHash('sha1')
      .update(newPassword)
      .digest('base64');

    const tx = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const users = await this.genUserLoginsRepository.find(
        {where: {userId}},
        {transaction: tx},
      );

      if (users.length === 0) {
        await tx.rollback();
        throw new HttpErrors.BadRequest('Invalid userId.');
      }

      const oldUserPswd = users[0].userPswd;

      if (oldUserPswd === newUserPswd) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1979']:
            'Your new password and old password is same please enter enter another new password',
        });
        return;
      }

      const resetRecords = await this.empPassResetTRepository.find(
        {
          where: {
            userId,
            validFlag: true,
          },
          order: ['createdOn DESC'],
        },
        {transaction: tx},
      );

      if (resetRecords.length === 0) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1980']:
            'OTP is incorrect please try again/ generate new OTP!',
        });
        return;
      }

      const latestReset = resetRecords[0];

      if (latestReset.resetCode !== OTP) {
        await tx.rollback();
        this.response.status(400).send({
          ['message_1981']: 'OTP is incorrect!',
        });
        return;
      }

      const otpCreationDateTime = new Date(
        latestReset.createdOn ?? '',
      );

      if (Number.isNaN(otpCreationDateTime.getTime())) {
        await tx.rollback();
        throw new HttpErrors.BadRequest(
          'OTP creation date is invalid.',
        );
      }

      const resultInMinutes = Math.round(
        (Date.now() - otpCreationDateTime.getTime()) / 60000,
      );

      if (resultInMinutes > 30) {
        await this.empPassResetTRepository.updateAll(
          {validFlag: false},
          {userId},
          {transaction: tx},
        );

        await tx.commit();

        this.response.status(400).send({
          ['message_1982']:
            ' OTP is expire please regenerate the OTP!',
        });
        return;
      }

      await this.genUserLoginsRepository.updateAll(
        {userPswd: newUserPswd},
        {userId},
        {transaction: tx},
      );

      await this.empPassResetTRepository.updateAll(
        {validFlag: false},
        {userId},
        {transaction: tx},
      );

      await tx.commit();

      this.response.status(200).send({
        message: 'Password reset successfully!',
      });
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }

  @post('/sendEmailFromIrcms')
  async sendEmailFromIrcms(): Promise<unknown> {
    const body = this.request.body as {
      emailTo?: unknown;
      subject?: unknown;
      emailBody?: unknown;
      emailFrom?: unknown;
      emailPassword?: unknown;
    };

    const {
      emailTo,
      subject,
      emailBody,
      emailFrom,
      emailPassword,
    } = body;

    const isEmail =
      typeof emailTo === 'string' &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo);

    if (
      !isEmail ||
      typeof subject !== 'string' ||
      !subject.trim() ||
      typeof emailBody !== 'string' ||
      !emailBody.trim() ||
      typeof emailFrom !== 'string' ||
      !emailFrom.trim() ||
      typeof emailPassword !== 'string' ||
      !emailPassword
    ) {
      this.response.status(400).send({
        ['message_1999']: 'Invalid email request parameters.',
      });
      return;
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT);

    if (
      !smtpHost ||
      !Number.isInteger(smtpPort) ||
      smtpPort <= 0
    ) {
      throw new HttpErrors.InternalServerError(
        'SMTP configuration is incomplete.',
      );
    }

    const transporter = createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: false,
      auth: {
        user: emailFrom,
        pass: emailPassword,
      },
    });

    try {
      await transporter.verify();

      await transporter.sendMail({
        from: emailFrom,
        to: emailTo,
        subject,
        text: emailBody,
      });

      this.response.status(200).send({
        message: 'Success!',
      });
    } catch {
      throw new HttpErrors.InternalServerError(
        'Email could not be sent.',
      );
    }
  }

  @post('/updateCadreSummary')
  async updateCadreSummary(): Promise<object> {
    const body = this.request.body as {
      orgNm?: unknown;
      cadre?: unknown;
      rowHead?: unknown;
      colHead?: unknown;
      remarks?: unknown;
    };

    const {orgNm, cadre, rowHead, colHead, remarks} = body;

    if (
      typeof orgNm !== 'string' || !orgNm.trim() ||
      typeof cadre !== 'string' || !cadre.trim() ||
      typeof rowHead !== 'string' || !rowHead.trim() ||
      typeof colHead !== 'string' || !colHead.trim() ||
      typeof remarks !== 'string' || !remarks.trim()
    ) {
      throw new HttpErrors.BadRequest(
        'orgNm, cadre, rowHead, colHead and remarks are required.',
      );
    }

    const user = (
      this.request as Request & {
        user?: {userid?: string};
      }
    ).user;

    if (!user || typeof user.userid !== 'string' || !user.userid) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const userBy = user.userid;
    const trimmedRemarks = remarks.trim();

    // Validate organisation.
    const orgRows = await this.dataSource.execute(
      'SELECT 1 FROM ircms.gen_lctn_m WHERE lctn_slno = $1;',
      [orgNm],
    ) as unknown[];

    if (orgRows.length === 0) {
      throw new HttpErrors.BadRequest(
        `Organisation Name-(${orgNm}) is invalid!`,
      );
    }

    // Validate cadre.
    const cadreRows = await this.dataSource.execute(
      'SELECT 1 FROM ircms.gen_cadre_m WHERE cadre_id = $1;',
      [cadre],
    ) as unknown[];

    if (cadreRows.length === 0) {
      throw new HttpErrors.BadRequest('Invalid cadre!');
    }

    // Preserve the four-column composite matching criteria.
    const whereParams = [orgNm, cadre, rowHead, colHead];

    const existingRows = await this.dataSource.execute(
      `SELECT remarks
       FROM ircms.cadre_summary_t
       WHERE org_nm = $1
         AND cadre = $2
         AND row_head = $3
         AND col_head = $4
       LIMIT 1;`,
      whereParams,
    ) as Array<{remarks: string}>;

    const now = new Date();
    const dateStamp =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-` +
      `${String(now.getDate()).padStart(2, '0')} ` +
      `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:` +
      `${String(now.getSeconds()).padStart(2, '0')}.` +
      `${String(now.getMilliseconds()).padStart(3, '0')}`;

    if (existingRows.length === 0) {
      await this.dataSource.execute(
        `INSERT INTO ircms.cadre_summary_t
          (org_nm, cadre, row_head, col_head, remarks, user_by, date_stamp)
         VALUES ($1, $2, $3, $4, $5, $6, $7);`,
        [...whereParams, remarks, userBy, dateStamp],
      );

      return {
        message: `Cadre Summary for ${orgNm}-${cadre} successfully created!`,
      };
    }

    let operation = 'updated';

    if (
      existingRows[0].remarks.trim().toUpperCase() !==
      trimmedRemarks.toUpperCase()
    ) {
      await this.dataSource.execute(
        `UPDATE ircms.cadre_summary_t
         SET remarks = $1,
             user_by = $2,
             date_stamp = $3
         WHERE org_nm = $4
           AND cadre = $5
           AND row_head = $6
           AND col_head = $7;`,
        [
          remarks,
          userBy,
          dateStamp,
          ...whereParams,
        ],
      );
      operation = 'updated';
    }

    return {
      message: `Cadre Summary for ${orgNm}-${cadre} successfully ${operation}!`,
    };
  }

  @post('/updateGenPostMForPostMaster')
  async updateGenPostMForPostMaster(): Promise<void> {
    const body = this.request.body as Record<string, unknown>;

    const {
      postCode, postDesig, postFullDesc, orgType, orgNm,
      postGrade, postCadre, postDuration, wcCurrency,
      location, orgUnit, postCodeDisp, reportingCadre,
      enblFlag, emailId, phone, mob, fax, rlyPh,
      roomNo, remarks, stream,
    } = body;

    const isOptionalString = (value: unknown): boolean =>
      value === undefined || typeof value === 'string';

    const isEmail = (value: unknown): boolean =>
      value === undefined || value === null || value === '' ||
      (typeof value === 'string' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));

    const isDate = (value: unknown): boolean =>
      value === undefined || value === null ||
      (typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}/.test(value) &&
        !Number.isNaN(Date.parse(value)));

    if (
      typeof postCode !== 'string' || !postCode.trim() ||
      !isOptionalString(postDesig) ||
      !isOptionalString(postFullDesc) ||
      !isOptionalString(orgType) ||
      !isOptionalString(orgNm) ||
      !isOptionalString(postGrade) ||
      !isOptionalString(postCadre) ||
      !isOptionalString(postDuration) ||
      !isDate(wcCurrency) ||
      !(orgUnit === undefined || orgUnit === null ||
        typeof orgUnit === 'string') ||
      !isOptionalString(location) ||
      !isOptionalString(postCodeDisp) ||
      !isOptionalString(reportingCadre) ||
      !(enblFlag === undefined ||
        (typeof enblFlag === 'string' && enblFlag.length === 1)) ||
      !isEmail(emailId) ||
      !(phone === undefined || phone === null || phone === '' ||
        typeof phone === 'string') ||
      !(mob === undefined || mob === null ||
        (typeof mob === 'string' && /^[6-9][0-9]{9}$/.test(mob))) ||
      !(fax === undefined || fax === null || fax === '' ||
        typeof fax === 'string') ||
      !(rlyPh === undefined || rlyPh === null || rlyPh === '' ||
        typeof rlyPh === 'string') ||
      !(roomNo === undefined || roomNo === null || roomNo === '' ||
        typeof roomNo === 'string') ||
      !(remarks === undefined || remarks === null || remarks === '' ||
        typeof remarks === 'string') ||
      !(stream === undefined || typeof stream === 'string')
    ) {
      throw new HttpErrors.BadRequest(
        'Invalid post master update parameters.',
      );
    }

    const user = (
      this.request as Request & {
        user?: {userid?: string};
      }
    ).user;

    if (!user || typeof user.userid !== 'string' || !user.userid) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const transaction = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const existingRecords = await this.genPostMRepository.find(
        {where: {postCode}},
        {transaction},
      );

      if (existingRecords.length === 0) {
        await transaction.rollback();

        this.response.status(400).send({
          ['message_1943']: 'Not a valid PostCode!',
        });
        return;
      }

      const existing = existingRecords[0];

      const updateData: Record<string, unknown> = {
        postDesig: postDesig ?? existing.postDesig,
        postFullDesc: postFullDesc ?? existing.postFullDesc,
        orgType: orgType ?? existing.orgType,
        orgNm: orgNm ?? existing.orgNm,
        postGrade: postGrade ?? existing.postGrade,
        postCader: postCadre ?? existing.postCader,
        postDuration: postDuration ?? existing.postDuration,
        wcCurrency: wcCurrency ?? existing.wcCurrency,
        location: location ?? existing.location,
        orgUnit: orgUnit ?? existing.orgUnit,
        postCodeDisp: postCodeDisp ?? existing.postCodeDisp,
        enblFlag: enblFlag ?? existing.enblFlag,
        reportingCadre: reportingCadre ?? existing.reportingCadre,
        emailId: emailId ?? existing.emailId,
        phone: phone ?? existing.phone,
        mob: mob ?? existing.mob,
        fax: fax ?? existing.fax,
        rlyPh: rlyPh ?? existing.rlyPh,
        roomNo: roomNo ?? existing.roomNo,
        remarks: remarks ?? existing.remarks,
        stream: stream ?? existing.stream,
        userId: user.userid,
        dateStamp: new Date(),
      };

      await this.genPostMRepository.updateAll(
        updateData as never,
        {postCode},
        {transaction},
      );

      await transaction.commit();

      this.response.status(200).send({
        message: 'Success!',
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  @post('/userPhotoUpdate')
  async userPhotoUpdate(): Promise<void> {
    const authRequest = this.request as Request & {
      user?: AccessTokenPayload;
    };
    const user = authRequest.user;

    if (!user) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const body = this.request.body as {
      empId?: string;
      base64Data?: string;
    };

    const {empId, base64Data} = body;

    if (!empId || typeof empId !== 'string') {
      throw new HttpErrors.BadRequest('"empId" is required.');
    }

    if (!base64Data || typeof base64Data !== 'string') {
      throw new HttpErrors.BadRequest('"base64Data" is required.');
    }

    const photoBuffer = Buffer.from(base64Data, 'base64');

    const transaction = await this.dataSource.beginTransaction(
      IsolationLevel.READ_COMMITTED,
    );

    try {
      // Validate employee using a parameterized query.
      const employeeRows = (await this.dataSource.execute(
        'SELECT emp_id FROM ircms.gen_emp_m WHERE emp_id = $1',
        [empId],
        {transaction},
      )) as Array<{empid: string}>;

      if (!employeeRows || employeeRows.length === 0) {
        await transaction.rollback();

        this.response.status(400).send({
          ['message_1913']: 'Not a valid employee!',
        });
        return;
      }

      const existingPhoto = await this.empDpMRepository.findOne(
        {where: {empId}},
        {transaction},
      );

      const photoData = {
        photo: photoBuffer,
        userId: user.userid,
        dateStamp: new Date().toISOString().slice(0, 10),
      };

      if (!existingPhoto) {
        await this.empDpMRepository.create(
          {
            empId,
            ...photoData,
          },
          {transaction},
        );
      } else {
        await this.empDpMRepository.updateAll(
          photoData,
          {empId},
          {transaction},
        );
      }

      await transaction.commit();

      this.response.status(200).send({
        message: 'Success!',
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

}
function docDataIsInvalid(value?: string): boolean {
  return value !== undefined && Number.isNaN(new Date(value).getTime());
}
