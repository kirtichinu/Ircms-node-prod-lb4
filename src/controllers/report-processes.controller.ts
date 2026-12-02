import {inject} from '@loopback/core';
import {IsolationLevel, juggler} from '@loopback/repository';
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
import {parse as json2csvParse} from 'json2csv';
import {EmpAwdDetail, GenCadreM, GenTrgM} from '../models';
import {
  EmpAwdDetailRepository,
  EmpDpMRepository,
  EmpFmlyConstRepository,
  EmpGradeMRepository,
  EmpPostingDelRepository,
  EmpPostingRepository,
  EmpPrefMRepository,
  EmpQualiDetailRepository,
  EmpTrainingInfoRepository,
  FConstraintTypeMRepository,
  GenCadreMRepository,
  GenEmpMRepository,
  GenLctnMRepository,
  GenPostMRepository,
  GenTrgMRepository,
  OrderMRepository,
  PostingStatusRepository,
  PostLctnMRepository
} from '../repositories';

export class ReportProcessesController {
  constructor(
    @inject('datasources.ircmsDs')
    private dataSource: juggler.DataSource,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,

    @inject('repositories.GenCadreMRepository')
    private genCadreMRepository: GenCadreMRepository,

    @inject('repositories.EmpTrainingInfoRepository')
    private empTrainingInfoRepository: EmpTrainingInfoRepository,

    @inject('repositories.GenTrgMRepository')
    private genTrgMRepository: GenTrgMRepository,

    @inject('repositories.EmpAwdDetailRepository')
    private empAwdDetailRepository: EmpAwdDetailRepository,

    @inject('repositories.EmpPostingRepository')
    private empPostingRepository: EmpPostingRepository,

    @inject('repositories.GenPostMRepository')
    private genPostMRepository: GenPostMRepository,

    @inject('repositories.GenEmpMRepository')
    private genEmpMRepository: GenEmpMRepository,

    @inject('repositories.EmpPrefMRepository')
    private empPrefMRepository: EmpPrefMRepository,

    @inject('repositories.EmpFmlyConstRepository')
    private empFmlyConstRepository: EmpFmlyConstRepository,

    @inject('repositories.EmpQualiDetailRepository')
    private empQualiDetailRepository: EmpQualiDetailRepository,

    @inject('repositories.OrderMRepository')
    private orderMRepository: OrderMRepository,

    @inject('repositories.EmpDpMRepository')
    private empDpMRepository: EmpDpMRepository,

    @inject('repositories.GenLctnMRepository')
    private genLctnMRepository: GenLctnMRepository,

    @inject('repositories.PostLctnMRepository')
    private postLctnMRepository: PostLctnMRepository,

    @inject('repositories.FConstraintTypeMRepository')
    private fConstraintTypeMRepository: FConstraintTypeMRepository,

    @inject('repositories.EmpGradeMRepository')
    private empGradeMRepository: EmpGradeMRepository,

    @inject(RestBindings.Http.RESPONSE)
    private response: Response,

    @inject('repositories.EmpPostingDelRepository')
    private empPostingDelRepository: EmpPostingDelRepository,

    @inject('repositories.PostingStatusRepository')
    private postingStatusRepository: PostingStatusRepository,

  ) { }

  private sendLegacyBadRequest(messageKey: string, message: string): Response {
    return this.response.status(400).send({
      [messageKey]: message,
    });
  }

  private resolveCadre(queryCadre?: string): string {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;
    const cadre = queryCadre?.trim() ? queryCadre : user?.cadre;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    return cadre;
  }

  private formatLocalDateTime(includeMillis = true): string {
    const now = new Date();
    const pad = (value: number, length = 2): string =>
      String(value).padStart(length, '0');

    const datePart =
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
      `${now.getHours()}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    return includeMillis
      ? `${datePart}.${pad(now.getMilliseconds(), 3)}`
      : datePart;
  }

  private async executeFunctionScalar<T = unknown>(
    sql: string,
    column: string,
    params: unknown[] = [],
  ): Promise<T> {
    const rows = (await this.dataSource.execute(sql, params)) as Array<
      Record<string, unknown>
    >;

    return rows[0]?.[column] as T;
  }
  @get('/empJoiningRecent')
  async empJoiningRecent(): Promise<unknown[]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const cadre = user.cadre;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    const result = (await this.dataSource.execute(
      'SELECT * FROM ircms.ircms_recent_joinings($1);',
      [cadre],
    )) as Array<Record<string, unknown>>;

    return [result[0].ircms_recent_joinings];
  }

  @get('/employeeListCrntOrg')
  async employeeListCrntOrg(): Promise<unknown[]> {
    const user = (
      this.request as Request & {
        user?: {location?: string; cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const crntOrg = user.location;
    const cadre = user.cadre;

    if (typeof crntOrg !== 'string' || !crntOrg.trim()) {
      throw new HttpErrors.BadRequest('crntOrg is required.');
    }

    if (
      cadre !== undefined &&
      (typeof cadre !== 'string' || !cadre.trim())
    ) {
      throw new HttpErrors.BadRequest('cadre must be a valid string.');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.employee_list_crnt_org($1, $2);',
      [cadre, crntOrg],
    );

    return result as unknown[];
  }
  @get('/employeeListIr')
  async employeeListIr(): Promise<unknown[]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const cadre = user.cadre;

    if (
      cadre !== undefined &&
      (typeof cadre !== 'string' || !cadre.trim())
    ) {
      throw new HttpErrors.BadRequest('cadre must be a valid string.');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.employee_list_ir($1);',
      [cadre],
    );

    return result as unknown[];
  }

  @get('/employeeSeniorityList')
  async employeeSeniorityList(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const cadre = user.cadre;
    const empGrp = this.request.query.empGrp as string | undefined;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    if (typeof empGrp !== 'string' || !empGrp.trim()) {
      throw new HttpErrors.BadRequest('empGrp is required.');
    }

    const result = (await this.dataSource.execute(
      'SELECT ircms.employee_seniority_list($1, $2);',
      [empGrp, cadre],
    )) as Array<Record<string, unknown>>;

    return result[0].employee_seniority_list;
  }

  @get('/empPostingInRlyCumm')
  async empPostingInRlyCumm(): Promise<unknown[][]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const postCadre = user.cadre;
    const cYear = this.request.query.cYear as string | undefined;
    const orgNm = this.request.query.orgNm as string | undefined;

    if (typeof postCadre !== 'string' || !postCadre.trim()) {
      throw new HttpErrors.BadRequest('postCadre is required.');
    }

    if (typeof cYear !== 'string' || !cYear.trim()) {
      throw new HttpErrors.BadRequest('cYear is required.');
    }

    if (typeof orgNm !== 'string' || !orgNm.trim()) {
      throw new HttpErrors.BadRequest('orgNm is required.');
    }

    const sql = `
      SELECT * FROM (
        SELECT emp_id, emp_nm, grade, cadre, grp, sel_mode, batch,
          SUM(ABS(c.to_dt - from_dt)) / 365 AS years
        FROM ircms.gen_emp_m a, ircms.emp_grade_m b, ircms.emp_posting c
        WHERE a.grade = b.grade_id
          AND emp_status = 'S'
          AND cadre = $1
          AND emp_id IN (
            SELECT DISTINCT a.emp_no
            FROM ircms.emp_posting a
            WHERE a.org_nm = $2
          )
          AND c.emp_no = emp_id
          AND c.org_nm = $3
        GROUP BY emp_id
        ORDER BY years DESC
      ) rc
      WHERE years >= $4
    `;

    const result = await this.dataSource.execute(sql, [
      postCadre,
      orgNm,
      orgNm,
      cYear,
    ]);

    return [result as unknown[]];
  }
  @get('/empPostingOnLocationCumm')
  async empPostingOnLocationCumm(): Promise<unknown[][]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const postCadre = user.cadre;
    const cYear = this.request.query.cYear as string | undefined;
    const city = this.request.query.city as string | undefined;

    if (typeof postCadre !== 'string' || !postCadre.trim()) {
      throw new HttpErrors.BadRequest('postCadre is required.');
    }

    if (typeof cYear !== 'string' || !cYear.trim()) {
      throw new HttpErrors.BadRequest('cYear is required.');
    }

    if (typeof city !== 'string' || !city.trim()) {
      throw new HttpErrors.BadRequest('city is required.');
    }

    const sql = `
      SELECT * FROM (
        SELECT a.emp_id, a.emp_nm, a.grade, a.cadre, a.grp,
          a.sel_mode, a.batch,
          SUM(ABS(c.to_dt - c.from_dt)) / 365 AS years
        FROM ircms.gen_emp_m a,
             ircms.emp_grade_m b,
             ircms.emp_posting c
        WHERE a.grade = b.grade_id
          AND a.emp_status = 'S'
          AND c.emp_no = a.emp_id
          AND c.location = $3
          AND a.cadre = $1
        GROUP BY a.emp_id
        ORDER BY a.emp_id, years DESC
      ) rc
      WHERE years >= $2
    `;

    const result = await this.dataSource.execute(sql, [
      postCadre,
      cYear,
      city,
    ]);

    return [result as unknown[]];
  }
  @get('/empRelievingRecent')
  async empRelievingRecent(): Promise<unknown[]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const cadre = user.cadre;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    const result = (await this.dataSource.execute(
      'SELECT * FROM ircms.ircms_recent_releaving($1);',
      [cadre],
    )) as Array<Record<string, unknown>>;

    return [result[0].ircms_recent_releaving];
  }

  @get('/getUserCadreMapM')
  async getUserCadreMapM(): Promise<object[]> {
    const user = (
      this.request as Request & {
        user?: {userid?: string; cadre?: string};
      }
    ).user;

    const userId = user?.userid;
    const cadre = user?.cadre;

    if (
      typeof userId !== 'string' ||
      !userId ||
      typeof cadre !== 'string' ||
      !cadre
    ) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user ID or cadre is missing.',
      );
    }

    const sql = `
      SELECT user_id, cadre
      FROM ircms.user_cader_map_m
      WHERE user_id = $1 AND enble_flag = 'Y'
      UNION
      SELECT $1 AS user_id, $2 AS cadre
    `;

    const result = await this.dataSource.execute(sql, [userId, cadre]);

    return result as object[];
  }

  @get('/getCadreWithGen')
  async getCadreWithGen(): Promise<GenCadreM[]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    const cadre = user?.cadre;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.Unauthorized('Authenticated user cadre is missing.');
    }

    return this.genCadreMRepository.find({
      where: {
        cadreId: {inq: ['GEN', cadre]},
      },
    });
  }

  @get('/employeeTrainingInfoList')
  async employeeTrainingInfoList(
    @param.query.string('empRuidNo') empRuidNo: string,
  ): Promise<
    Array<{
      empRuidNo: string;
      trngName: string;
      fromDt: string;
      toDt?: string;
      lctnDtl?: string;
      country?: string;
      purp?: string;
      instNm?: string;
      posted?: string;
      slNo?: number;
      createUser?: string;
      createDate?: string;
      updateUser?: string;
      updateDate?: string;
      genTrgMRelation: GenTrgM | null;
    }>
  > {
    if (typeof empRuidNo !== 'string' || !empRuidNo.trim()) {
      throw new HttpErrors.BadRequest('empRuidNo query parameter is required.');
    }

    const trainingRecords = await this.empTrainingInfoRepository.find({
      where: {empRuidNo},
      order: ['fromDt DESC'],
    });

    if (trainingRecords.length === 0) {
      return [];
    }

    const trainingCodes = [
      ...new Set(trainingRecords.map(record => record.trngName)),
    ];

    const trainingMasters = await this.genTrgMRepository.find({
      where: {
        trgCode: {inq: trainingCodes},
      },
    });

    const trainingMasterByCode = new Map(
      trainingMasters.map(master => [master.trgCode, master]),
    );

    return trainingRecords.map(record => ({
      ...record,
      genTrgMRelation: trainingMasterByCode.get(record.trngName) ?? null,
    }));
  }
  @get('/employeeAwardDetailList')
  async employeeAwardDetailList(
    @param.query.string('empRuidNo') empRuidNo: string,
  ): Promise<EmpAwdDetail[]> {
    if (typeof empRuidNo !== 'string' || !empRuidNo.trim()) {
      throw new HttpErrors.BadRequest('empRuidNo query parameter is required.');
    }

    return this.empAwdDetailRepository.find({
      where: {empRuidNo},
      order: ['rcptDt DESC'],
    });
  }
  @get('/employeePostingList')
  async employeePostingList(
    @param.query.string('empNo') empNo: string,
  ): Promise<Array<Record<string, unknown>>> {
    if (typeof empNo !== 'string' || !empNo.trim()) {
      throw new HttpErrors.BadRequest('empNo query parameter is required.');
    }

    const postingRecords = await this.empPostingRepository.find({
      where: {empNo},
      order: ['fromDt DESC'],
    });

    if (postingRecords.length === 0) {
      return [];
    }

    const postCodes = [
      ...new Set(postingRecords.map(record => record.postCode)),
    ];

    const postMasters = await this.genPostMRepository.find({
      where: {
        postCode: {inq: postCodes},
      },
    });

    const postMasterByCode = new Map(
      postMasters.map(master => [master.postCode, master]),
    );

    return postingRecords.map(record => ({
      ...record.toJSON(),
      genPostMRelation: postMasterByCode.get(record.postCode)?.toJSON() ?? null,
    }));
  }
  @get('/employeeLocPrefListOrgNmWise')
  async employeeLocPrefListOrgNmWise(
    @param.query.string('orgNm') orgNm: string,
  ): Promise<object[]> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    const cadre = user?.cadre;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.Unauthorized('Authenticated user cadre is missing.');
    }

    if (typeof orgNm !== 'string' || !orgNm.trim()) {
      throw new HttpErrors.BadRequest('orgNm query parameter is required.');
    }

    const sql = `
      SELECT ircms.employee_loc_pref_list_org_nm_wise(
        $1::text,
        $2::text
      ) AS employee_loc_pref_list
    `;

    const result = await this.dataSource.execute(sql, [cadre, orgNm]);

    return result as object[];
  }

  @get('/employeePrintProfile')
  async employeePrintProfile(
    @param.query.string('empId') empId: string,
  ): Promise<object> {
    const user = (
      this.request as Request & {
        user?: {
          cadre?: string;
          location?: string;
          userType?: string;
        };
      }
    ).user;

    const cadre = user?.cadre;
    const location = user?.location;
    const userType = user?.userType;

    if (
      typeof cadre !== 'string' ||
      typeof location !== 'string' ||
      typeof userType !== 'string'
    ) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user details are missing.',
      );
    }

    if (typeof empId !== 'string' || !empId.trim()) {
      throw new HttpErrors.BadRequest('empId query parameter is required.');
    }

    const employees = await this.genEmpMRepository.find({
      where: {empId},
    });

    if (employees.length === 0) {
      throw new HttpErrors.BadRequest('Employee does not exist!');
    }

    const employee = employees[0];

    if (employee.cadre !== cadre) {
      throw new HttpErrors.BadRequest('Cadre does not match with employee!');
    }

    if (!(
      (location === 'RB' && userType !== 'E') ||
      location === employee.crntOrg
    )) {
      throw new HttpErrors.BadRequest('Cannot download PDF!');
    }

    const callProfileFunction = async (
      functionName: string,
    ): Promise<unknown> => {
      const rows = (await this.dataSource.execute(
        `SELECT * FROM ircms.${functionName}($1)`,
        [empId],
      )) as Array<Record<string, unknown>>;

      return rows[0]?.[functionName] ?? null;
    };

    const [
      personalDetails,
      currentPostingDetails,
      promotionHistory,
      postingHistory,
      zonePreferences,
      cityPreference,
      familyConstraints,
      trainingDetails,
      awardDetails,
      educationalQualification,
    ] = await Promise.all([
      callProfileFunction('emp_basic_details'),
      callProfileFunction('emp_posting_details'),
      callProfileFunction('emp_promotion_history_details'),
      callProfileFunction('emp_posting_history_details'),
      callProfileFunction('emp_zone_pref_details'),
      callProfileFunction('emp_location_pref_details'),
      callProfileFunction('emp_family_contraints_details'),
      callProfileFunction('emp_training_details'),
      callProfileFunction('emp_award_details'),
      callProfileFunction('emp_qualification_details'),
    ]);

    return {
      PersonalDetails: personalDetails,
      CurrentPostingDetails: currentPostingDetails,
      PromotionHistory: promotionHistory,
      PostingHistory: postingHistory,
      ZonePreferences: zonePreferences,
      CityPreference: cityPreference,
      FamilyConstraints: familyConstraints,
      TrainingDetails: trainingDetails,
      AwardDetails: awardDetails,
      ['EducationalQualification_PostclassXll']: educationalQualification,
    };
  }

  @get('/getBdayListOfEmpOnOrg')
  async getBdayListOfEmpOnOrg(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {location?: string};
      }
    ).user;

    const crntOrg = user?.location;

    if (typeof crntOrg !== 'string' || !crntOrg.trim()) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user location is missing.',
      );
    }

    const result = (await this.dataSource.execute(
      'SELECT * FROM ircms.get_bday_list_of_emp_on_org($1)',
      [crntOrg],
    )) as Array<Record<string, unknown>>;

    return result[0]?.get_bday_list_of_emp_on_org ?? null;
  }


  @get('/loginDetailCount')
  async loginDetailCount(
    @param.query.string('fromDate') fromDate: string,
    @param.query.string('toDate') toDate: string,
  ): Promise<unknown> {
    const isValidDate = (value: string): boolean => {
      const isoPattern =
        /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

      if (typeof value !== 'string' || !isoPattern.test(value)) {
        return false;
      }

      const parsed = new Date(value);
      const datePart = value.slice(0, 10);

      return !Number.isNaN(parsed.getTime()) && datePart >= '1970-01-01';
    };

    const today = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });
    const fromDateValue = new Date(fromDate).getTime();
    const toDateValue = new Date(toDate).getTime();

    if (
      !isValidDate(fromDate) ||
      !isValidDate(toDate) ||
      fromDate.slice(0, 10) > today ||
      toDate.slice(0, 10) > today ||
      toDateValue < fromDateValue
    ) {
      throw new HttpErrors.BadRequest('Invalid date range.');
    }

    const result = (await this.dataSource.execute(
      'SELECT * FROM ircms.login_detail_count($1, $2)',
      [fromDate, toDate],
    )) as Array<Record<string, unknown>>;

    return result[0]?.login_detail_count ?? null;
  }

  @get('/getAllDetailsPrintProfile')
  async getAllDetailsPrintProfile(
    @param.query.string('empNo') empNo: string,
  ): Promise<object> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    const pcadre = user?.cadre;

    if (typeof empNo !== 'string' || !empNo.trim()) {
      throw new HttpErrors.BadRequest('empNo query parameter is required.');
    }

    if (typeof pcadre !== 'string' || !pcadre) {
      throw new HttpErrors.Unauthorized('Authenticated user cadre is missing.');
    }

    const [
      personalDetails,
      personalDetailPhoto,
      currentPosting,
      currentPostingDetails,
      promotionHistory,
      postingRecords,
      preferenceRecords,
      familyRecords,
      trainingRecords,
      awardDetails,
      educationalQualification,
      orgPrefDetails,
      additionalChargeRows,
    ] = await Promise.all([
      this.genEmpMRepository.find({where: {empId: empNo}}),
      this.empDpMRepository.find({where: {empId: empNo}}),
      this.orderMRepository.find({where: {empNo}}),
      this.dataSource.execute(
        'SELECT * FROM ircms.current_Posting_On_Cadre($1, $2, $3)',
        [pcadre, empNo, 'ALL'],
      ),
      this.dataSource.execute(
        `SELECT ph.*, t.* FROM (
          SELECT * FROM ircms.emp_grade_m a
          LEFT JOIN ircms.promo_hist_t b
            ON a.grade_id = b.plc_grade AND b.emp_id = $1
          WHERE a.grade_id NOT IN ('AS','JS')
            AND a.sl_no >= (
              SELECT sl_no FROM ircms.emp_grade_m WHERE grade_id = 'HAG+'
            )
          ORDER BY a.sl_no DESC
        ) ph
        LEFT JOIN ircms.doc_attachment_t t ON ph.doc_id = t.doc_id`,
        [empNo],
      ),
      this.empPostingRepository.find({
        where: {empNo},
        order: ['fromDt ASC'],
      }),
      this.empPrefMRepository.find({
        where: {empId: empNo},
        order: ['prefNo ASC'],
      }),
      this.empFmlyConstRepository.find({where: {empCode: empNo}}),
      this.empTrainingInfoRepository.find({
        where: {empRuidNo: empNo},
      }),
      this.empAwdDetailRepository.find({
        where: {empRuidNo: empNo},
      }),
      this.empQualiDetailRepository.find({
        where: {ruidNo: empNo},
      }),
      this.dataSource.execute(
        `SELECT * FROM ircms.ircms_common_get_api('1001', 'RB', $1, '1020')`,
        [empNo],
      ),
      this.dataSource.execute(
        `SELECT * FROM ircms.gen_lctn_m
         WHERE DEP_FLAG = 'N'
           AND lctn_type NOT IN ('DV','SD','FD','WS','CD')
         ORDER BY 3, 2`,
      ),
    ]);

    // Resolve the relations included by the legacy LoopBack 3 endpoint.
    const postCodes = [
      ...new Set(postingRecords.map(record => record.postCode).filter(Boolean)),
    ];

    const locationCodes = [
      ...new Set(
        preferenceRecords
          .map(record => record.lctnCode)
          .filter(
            (code): code is string =>
              typeof code === 'string' && code.length > 0,
          ),
      ),
    ];

    const constraintCodes = [
      ...new Set(familyRecords.map(record => record.fcCode).filter(Boolean)),
    ];

    const trainingCodes = [
      ...new Set(
        trainingRecords.map(record => record.trngName).filter(Boolean),
      ),
    ];

    const [postMasters, locationMasters, constraintMasters, trainingMasters] =
      await Promise.all([
        postCodes.length
          ? this.genPostMRepository.find({
            where: {postCode: {inq: postCodes}},
          })
          : Promise.resolve([]),
        locationCodes.length
          ? this.postLctnMRepository.find({
            where: {lctnCode: {inq: locationCodes}},
          })
          : Promise.resolve([]),
        constraintCodes.length
          ? this.fConstraintTypeMRepository.find({
            where: {fcCode: {inq: constraintCodes}},
          })
          : Promise.resolve([]),
        trainingCodes.length
          ? this.genTrgMRepository.find({
            where: {trgCode: {inq: trainingCodes}},
          })
          : Promise.resolve([]),
      ]);

    const postMasterByCode = new Map(
      postMasters.map(master => [master.postCode, master]),
    );

    const locationMasterByCode = new Map(
      locationMasters.map(master => [master.lctnCode, master]),
    );

    const constraintMasterByCode = new Map(
      constraintMasters.map(master => [master.fcCode, master]),
    );

    const trainingMasterByCode = new Map(
      trainingMasters.map(master => [master.trgCode, master]),
    );

    const postingHistory = postingRecords.map(record => ({
      ...record.toJSON(),
      genPostMRelation: postMasterByCode.get(record.postCode)?.toJSON() ?? null,
    }));

    const cityPreference = preferenceRecords.map(record => ({
      ...record.toJSON(),
      postLctnMRelation: record.lctnCode
        ? (locationMasterByCode.get(record.lctnCode)?.toJSON() ?? null)
        : null,
    }));

    const familyConstraints = familyRecords.map(record => ({
      ...record.toJSON(),
      fConstraintTypeMRelation:
        constraintMasterByCode.get(record.fcCode)?.toJSON() ?? null,
    }));

    const trainingDetails = trainingRecords.map(record => ({
      ...record.toJSON(),
      genTrgMRelation:
        trainingMasterByCode.get(record.trngName)?.toJSON() ?? null,
    }));

    const postingRows = currentPostingDetails as Array<Record<string, unknown>>;
    const orgRows = orgPrefDetails as Array<Record<string, unknown>>;

    return {
      PersonalDetails: personalDetails,
      PersonalDetailPhoto: personalDetailPhoto,
      CurrentPosting: currentPosting,
      CurrentPostingDetails: postingRows[0]?.current_posting_on_cadre ?? null,
      PromotionHistory: promotionHistory,
      PostingHistory: postingHistory,
      CityPreference: cityPreference,
      FamilyConstraints: familyConstraints,
      TrainingDetails: trainingDetails,
      AwardDetails: awardDetails,
      ['EducationalQualification_PostclassXll']: educationalQualification,
      SetOrganizationPreference: orgRows[0]?.ircms_common_get_api ?? null,
      // Legacy code wraps the query result in Promise.all([resPromise]).
      AdditionalCharge: [additionalChargeRows],
    };
  }

  @get('/employeeRetirement')
  async employeeRetirement(
    @param.query.string('year') year?: string,
    @param.query.string('fromDate') fromDate?: string,
    @param.query.string('toDate') toDate?: string,
    @param.query.string('cadre') cadre?: string,
  ): Promise<unknown> {
    const isValidIsoDate = (value: string): boolean => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const parsed = new Date(`${value}T00:00:00Z`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    };

    const todayString = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    const yearIsNull = year === undefined || year === null || year === 'null';
    const normalizedFromDate =
      fromDate === undefined || fromDate === null || fromDate === 'null'
        ? null
        : fromDate;
    const normalizedToDate =
      toDate === undefined || toDate === null || toDate === 'null'
        ? null
        : toDate;

    // Match LB3 Joi.when('year', { is: Joi.not(null), then: Joi.allow(null), otherwise: ... })
    if (
      yearIsNull &&
      ((normalizedFromDate !== null &&
        (!isValidIsoDate(normalizedFromDate) ||
          normalizedFromDate < '1970-01-01' ||
          normalizedFromDate > todayString)) ||
        (normalizedToDate !== null &&
          (!isValidIsoDate(normalizedToDate) ||
            normalizedToDate > todayString ||
            (normalizedFromDate !== null &&
              normalizedToDate < normalizedFromDate))))
    ) {
      throw new HttpErrors.BadRequest(
        'Provide valid ISO dates: fromDate must be on or after 1970-01-01, toDate must be on or after fromDate, and neither date can be in the future.',
      );
    }

    const yearValue = year === 'null' ? null : (year ?? null);

    const result = (await this.dataSource.execute(
      'SELECT * FROM ircms.employee_retirement($1, $2, $3, $4)',
      [yearValue, normalizedFromDate, normalizedToDate, cadre],
    )) as Array<Record<string, unknown>>;

    return result[0]?.employee_retirement ?? null;
  }
  @get('/nextPromotionGrade')
  async nextPromotionGrade(
    @param.query.string('currentGrade') currentGrade: string,
  ): Promise<object | Response> {
    if (typeof currentGrade !== 'string' || !currentGrade.trim()) {
      throw new HttpErrors.BadRequest('currentGrade is required.');
    }

    try {
      const currentGrades = await this.empGradeMRepository.find({
        where: {gradeId: currentGrade},
      });

      if (currentGrades.length === 0) {
        return this.sendLegacyBadRequest(
          'message_2022',
          `Invalid Grade(${currentGrade})!`,
        );
      }

      const currentGradeDetails = currentGrades[0];
      const currentGradeLevel = currentGradeDetails.grdLvl;
      let nextGrades: string[] = [];

      if (currentGradeDetails.regularAdhoc === 'A') {
        if (currentGradeLevel !== undefined) {
          const sameLevelGrades = await this.empGradeMRepository.find({
            where: {
              grdLvl: currentGradeLevel,
              gradeId: {nin: [currentGrade]},
            },
          });

          nextGrades = sameLevelGrades.map(item => item.gradeId);
        }
      } else if (
        currentGradeDetails.regularAdhoc === 'R' &&
        currentGradeLevel !== undefined
      ) {
        const upperGradeLevel = currentGradeLevel - 1;

        if (upperGradeLevel !== 0) {
          const upperGradeDetails = await this.empGradeMRepository.find({
            where: {grdLvl: upperGradeLevel},
          });

          nextGrades = upperGradeDetails.map(item => item.gradeId);
        }
      }

      return {nextGrade: nextGrades};
    } catch (error) {
      if (error instanceof HttpErrors.HttpError) {
        throw error;
      }

      throw new HttpErrors.InternalServerError(
        'Unable to determine the next promotion grade.',
      );
    }
  }
  @get('/viewVacantPost')
  async viewVacantPost(): Promise<unknown[]> {
    const user = (
      this.request as Request & {
        user?: {location?: string};
      }
    ).user;

    const orgSlno = user?.location;

    if (typeof orgSlno !== 'string' || !orgSlno) {
      throw new HttpErrors.Unauthorized('User location is missing.');
    }

    let sql = `
      SELECT *
      FROM ircms.gen_post_m
      WHERE post_code NOT IN (
        SELECT DISTINCT post_code
        FROM ircms.emp_posting
        WHERE posting_status IN ('CP', 'NA', 'DP')
      )
      AND enbl_flag = 'Y'
    `;

    let params: string[] = [];

    if (orgSlno !== 'RB') {
      sql += ' AND org_nm = $1';
      params = [orgSlno];
    }

    const rows = (await this.dataSource.execute(
      sql,
      params,
    )) as unknown[];

    return rows;
  }

  @get('/postMasterListByCadre')
  async postMasterListByCadre(
    @param.query.string('pcadre') pcadre: string,
    @param.query.string('orgNm') orgNm: string,
  ): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {
          userType?: string;
          location?: string;
        };
      }
    ).user;

    const userType = user?.userType;
    const lctnType = user?.location;

    if (
      typeof pcadre !== 'string' ||
      !pcadre ||
      typeof orgNm !== 'string' ||
      !orgNm ||
      typeof userType !== 'string' ||
      !userType ||
      typeof lctnType !== 'string' ||
      !lctnType
    ) {
      throw new HttpErrors.BadRequest(
        'pcadre, orgNm, userType and location are required.',
      );
    }

    const sql = `
      SELECT *
      FROM ircms.post_master_list_by_cadre($1, $2, $3, $4)
    `;

    const rows = (await this.dataSource.execute(sql, [
      pcadre,
      userType,
      lctnType,
      orgNm,
    ])) as Array<Record<string, unknown>>;

    return rows[0]?.post_master_list_by_cadre;
  }

  @get('/cadreSummaryDetailedReport')
  async cadreSummaryDetailedReport(
    @param.query.string('orgNm') orgNm: string,
    @param.query.string('postGrade') postGrade: string,
  ): Promise<unknown> {
    if (
      typeof orgNm !== 'string' ||
      !orgNm ||
      typeof postGrade !== 'string' ||
      !postGrade
    ) {
      throw new HttpErrors.BadRequest(
        'orgNm and postGrade are required.',
      );
    }

    const sql = `
      SELECT *
      FROM ircms.cadre_summary_detailed_report($1, $2)
    `;

    const rows = (await this.dataSource.execute(sql, [
      orgNm,
      postGrade,
    ])) as Array<Record<string, unknown>>;

    return rows[0]?.cadre_summary_detailed_report;
  }

  @get('/cadreSummaryReport')
  async cadreSummaryReport(
    @param.query.string('orgNm') orgNm: string,
    @param.query.string('postCader') postCader: string,
  ): Promise<unknown> {
    if (
      typeof orgNm !== 'string' ||
      !orgNm ||
      typeof postCader !== 'string' ||
      !postCader
    ) {
      throw new HttpErrors.BadRequest(
        'orgNm and postCader are required.',
      );
    }

    const sql = `
      SELECT *
      FROM ircms.cadre_summary_report($1, $2)
    `;

    const rows = (await this.dataSource.execute(sql, [
      orgNm,
      postCader,
    ])) as Array<Record<string, unknown>>;

    return rows[0]?.cadre_summary_report;
  }

  @get('/currentPostingOnCadre')
  async currentPostingOnCadre(
    @param.query.string('pcadre') pcadre: string,
    @param.query.string('empId') empId?: string,
    @param.query.string('postCode') postCode?: string,
  ): Promise<unknown> {
    if (typeof pcadre !== 'string' || !pcadre) {
      throw new HttpErrors.BadRequest('pcadre is required.');
    }

    const sql = `
      SELECT *
      FROM ircms.current_Posting_On_Cadre($1, $2, $3)
    `;

    const rows = (await this.dataSource.execute(sql, [
      pcadre,
      empId ?? null,
      postCode ?? null,
    ])) as Array<Record<string, unknown>>;

    return rows[0]?.current_posting_on_cadre;
  }

  @get('/currentPostingOnEmpNo')
  async currentPostingOnEmpNo(
    @param.query.string('empNo') empNo: string,
  ): Promise<unknown[]> {
    if (typeof empNo !== 'string' || !empNo) {
      throw new HttpErrors.BadRequest('empNo is required.');
    }

    const sql = `
      SELECT
        a.emp_no AS "EmpNo",
        a.post_code AS "postCode",
        a.from_dt,
        a.to_dt,
        a.posting_status,
        a.emp_posting_counter,
        a.post_holder_counter,
        a.post_full_desc,
        a.org_nm,
        a.org_unit,
        a.location,
        a.remarks,
        a.issue_dt,
        a.rlv_order_no,
        a.jng_order_no,
        a.entry_flag,
        a.user_id,
        a.date_stamp,
        a.jng_day_part,
        a.rlv_user_id,
        a.rlv_date_stamp,
        a.jng_rpt_issue_dt,
        a.jng_rpt_issue_by,
        a.dk,
        a.achievement,
        b.emp_nm AS "empNm"
      FROM ircms.emp_posting a
      JOIN ircms.gen_emp_m b ON a.emp_no = b.emp_id
      WHERE a.posting_status IN ('CP', 'DP', 'CD', 'CL', 'CT', 'CA')
        AND a.emp_no = $1
    `;

    return (await this.dataSource.execute(sql, [empNo])) as unknown[];
  }

  @get('/ircmsCommonGetApi')
  async ircmsCommonGetApi(
    @param.query.string('getApiNo') getApiNo: string,
    @param.query.string('orgNm') orgNm: string,
    @param.query.string('empId') empId: string,
    @param.query.string('postCode') postCode: string,
  ): Promise<unknown> {
    if (!getApiNo || !orgNm || !empId || !postCode) {
      throw new HttpErrors.BadRequest(
        'getApiNo, orgNm, empId and postCode are required',
      );
    }

    const sql = `
      SELECT * FROM ircms.ircms_common_get_api($1, $2, $3, $4)
    `;
    const result = await this.dataSource.execute(sql, [
      getApiNo,
      orgNm,
      empId,
      postCode,
    ]);

    return result[0]?.ircms_common_get_api;
  }

  @get('/viewSanctionIrcms')
  async viewSanctionIrcms(): Promise<never> {
    throw new HttpErrors.BadRequest(
      `Service not in use ${new Date()
        .toISOString()
        .replace('T', ' ')
        .replace('Z', '')}`,
    );
  }

  @get('/cardeWiseEmpTotalStayZoneCity')
  async cardeWiseEmpTotalStayZoneCity(
    @param.query.string('cadre') cadre: string,
    @param.query.string('postGrade') postGrade: string,
  ): Promise<unknown> {
    if (!cadre || !postGrade) {
      throw new HttpErrors.BadRequest('cadre and postGrade are required');
    }

    const sql = `
      SELECT * FROM ircms.carde_wise_emp_total_stay_zone_city($1, $2)
    `;
    const result = await this.dataSource.execute(sql, [cadre, postGrade]);

    return result[0]?.carde_wise_emp_total_stay_zone_city;
  }
  @get('/employeeList')
  async employeeList(
    @param.query.string('cadre') cadre: string,
  ): Promise<unknown> {
    if (!cadre?.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    return this.dataSource.execute('SELECT ircms.employee_list($1)', [cadre]);
  }

  @get('/employeePromotionList')
  async employeePromotionList(
    @param.query.string('cadre') cadre: string,
  ): Promise<unknown> {
    if (!cadre?.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    return this.dataSource.execute(
      'SELECT ircms.employee_promotion_list($1)',
      [cadre],
    );
  }

  @get('/organizationWisePosting')
  async organizationWisePosting(
    @param.query.string('lctnType') lctnType: string,
    @param.query.string('location') location: string,
  ): Promise<object> {
    const user = (
      this.request as Request & {
        user?: {
          location?: string;
          cadre?: string;
          userType?: string;
        };
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('Authenticated user not found.');
    }

    const {location: loc, cadre: postCadre, userType} = user;

    if (!loc || !postCadre || !userType || !lctnType || !location) {
      throw new HttpErrors.BadRequest(
        'User location, cadre, userType, lctnType and location are required.',
      );
    }

    const result1 = await this.dataSource.execute(
      'SELECT ircms.organization_wise_posting1($1, $2)',
      [loc, postCadre],
    );

    let result2: unknown = '';

    if (!(userType === 'U' && loc === location) &&
      !(lctnType === 'RB' && userType !== 'E')) {
      const rows2 = await this.dataSource.execute(
        'SELECT ircms.organization_wise_posting2($1, $2)',
        [loc, postCadre],
      );
      result2 = [rows2];
    }

    return {
      EmployeeEmailPhoneDetails: result1,
      PromotionEmpDetails: result2,
    };
  }

  @get('/cadreSummary')
  async cadreSummary(
    @param.query.string('location') location: string,
  ): Promise<object> {
    const user = (
      this.request as Request & {
        user?: {
          location?: string | null;
          cadre?: string;
        };
      }
    ).user;

    if (!user?.cadre) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user cadre is missing.',
      );
    }

    const loc = user.location ?? location;
    const cadre = user.cadre;

    if (!loc) {
      throw new HttpErrors.BadRequest('location is required.');
    }

    const result1 = await this.dataSource.execute(
      'SELECT ircms.cadre_summary1($1, $2) AS cadre_summary1',
      [loc, cadre],
    );

    const result2 = await this.dataSource.execute(
      'SELECT ircms.cadre_summary2($1, $2) AS cadre_summary2',
      [loc, cadre],
    );

    return {
      ['cadreSummary_a']: result1,
      ['cadreSummary_b']: result2,
    };
  }

  @get('/employeeAwaitedPostingList')
  async employeeAwaitedPostingList(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user?.cadre) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user cadre is missing.',
      );
    }

    return this.dataSource.execute(
      'SELECT ircms.employee_awaited_posting_list($1)',
      [user.cadre],
    );
  }

  @get('/employeeGradeJoiningList')
  async employeeGradeJoiningList(
    @param.query.string('group') group: string,
  ): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user?.cadre) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user cadre is missing.',
      );
    }

    if (!group?.trim()) {
      throw new HttpErrors.BadRequest('group is required.');
    }

    return this.dataSource.execute(
      'SELECT ircms.employee_grade_joining_list($1, $2)',
      [user.cadre, group],
    );
  }

  @get('/employeeDepLeaveTrngList')
  async employeeDepLeaveTrngList(
    @param.query.string('option') option: string,
  ): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {location?: string};
      }
    ).user;

    if (!user?.location) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user location is missing.',
      );
    }

    if (!['DP', 'CL', 'CT'].includes(option)) {
      throw new HttpErrors.BadRequest(
        'option must be DP, CL or CT.',
      );
    }

    return this.dataSource.execute(
      'SELECT ircms.employee_dep_leave_trng_list($1, $2)',
      [option, user.location],
    );
  }

  @get('/employeeLocPrefList')
  async employeeLocPrefList(
    @param.query.string('locPref') locPref: string,
  ): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user?.cadre) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user cadre is missing.',
      );
    }

    if (!locPref?.trim()) {
      throw new HttpErrors.BadRequest('locPref is required.');
    }

    return this.dataSource.execute(
      'SELECT ircms.employee_loc_pref_list($1, $2)',
      [user.cadre, locPref],
    );
  }

  @get('/vacantPostList')
  async vacantPostList(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {
          location?: string;
          userType?: string;
          cadre?: string;
        };
      }
    ).user;

    if (!user?.location || !user.userType || !user.cadre) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user location, userType or cadre is missing.',
      );
    }

    return this.dataSource.execute(
      'SELECT ircms.vacant_post_list($1, $2, $3)',
      [user.location, user.userType, user.cadre],
    );
  }
  @get('/cadrePosition')
  async cadrePosition(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    if (!user.cadre) {
      throw new HttpErrors.BadRequest('Cadre is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.cadre_position($1)',
      [user.cadre],
    );

    return result;
  }

  @get('/postContactDetails')
  async postContactDetails(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {location?: string; cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    if (!user.location) {
      throw new HttpErrors.BadRequest('Location is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.post_contact_details($1, $2)',
      [user.location, user.cadre ?? null],
    );

    return result;
  }

  @get('/postGroup')
  async postGroup(
    @param.query.string('postDesig') postDesig: string,
  ): Promise<unknown> {
    if (!postDesig) {
      throw new HttpErrors.BadRequest('Post designation is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.post_group($1)',
      [postDesig],
    );

    return result;
  }

  @get('/employeeWorkingForYears')
  async employeeWorkingForYears(
    @param.query.string('cYear') cYear: string,
  ): Promise<unknown> {
    if (!cYear) {
      throw new HttpErrors.BadRequest('Current year is required');
    }

    const currentDate = new Date().toISOString().slice(0, 10);
    const years = `${cYear} years`;

    const result = await this.dataSource.execute(
      'SELECT ircms.employee_working_for_years($1, $2)',
      [currentDate, years],
    );

    return result;
  }

  @get('/irPostingOrder')
  async irPostingOrder(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string; location?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    if (!user.cadre || !user.location) {
      throw new HttpErrors.BadRequest('Cadre and location are required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.ir_posting_order($1, $2)',
      [user.cadre, user.location],
    );

    return result;
  }

  @get('/employeeWorkingOnLocation')
  async employeeWorkingOnLocation(
    @param.query.string('cYear') cYear: string,
    @param.query.string('city') city: string,
    @param.query.string('grade') grade: string,
  ): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string; location?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    const cadre = user.cadre;
    const lctnType = user.location;

    if (!cadre || !lctnType || !cYear || !city || !grade) {
      throw new HttpErrors.BadRequest(
        'Cadre, location, cYear, city and grade are required',
      );
    }

    const years = `${cYear} years`;

    let sql: string;
    let params: unknown[];

    if (lctnType === 'RB') {
      sql = `
        SELECT
          c.emp_no,
          c.from_dt,
          c.post_code,
          c.post_full_desc,
          c.org_nm,
          c.location,
          b.emp_id,
          b.emp_nm,
          b.grade,
          b.cadre,
          b.grp,
          b.sel_mode,
          b.batch,
          DATE_PART('year', AGE(now(), c.from_dt)) AS years_completed
        FROM ircms.gen_emp_m b, ircms.emp_posting c
        WHERE c.posting_status IN ('C', 'CP', 'DP', 'CL', 'CT')
          AND b.emp_id = c.emp_no
          AND b.cadre = $1
          AND c.from_dt < now() - $2::interval
          AND c.location = $3
          AND b.grade = $4
        ORDER BY b.sr_order_no, b.grade, 2
      `;

      params = [cadre, years, city, grade];
    } else {
      sql = `
        SELECT
          c.emp_no,
          c.from_dt,
          c.post_code,
          c.post_full_desc,
          c.org_nm,
          c.location,
          b.emp_id,
          b.emp_nm,
          b.grade,
          b.cadre,
          b.grp,
          b.sel_mode,
          b.batch,
          DATE_PART('year', AGE(now(), c.from_dt)) AS years_completed
        FROM ircms.gen_emp_m b, ircms.emp_posting c
        WHERE c.posting_status IN ('C', 'CP', 'DP', 'CL', 'CT')
          AND b.emp_id = c.emp_no
          AND b.cadre = $1
          AND c.from_dt < now() - $2::interval
          AND c.location = $3
          AND b.grade = $4
          AND b.crnt_org = $5
        ORDER BY b.sr_order_no, b.grade, 2
      `;

      params = [cadre, years, city, grade, lctnType];
    }

    const result = await this.dataSource.execute(sql, params);

    // Legacy implementation returned a one-element array containing the query result.
    return [result];
  }
  @get('/exPostedEmployee')
  async exPostedEmployee(
    @param.query.string('postDesig') postDesig: string,
  ): Promise<unknown> {
    if (!postDesig) {
      throw new HttpErrors.BadRequest('Post designation is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.ex_posted_employee($1)',
      [postDesig],
    );

    return result;
  }

  @get('/exCadreOfficers')
  async exCadreOfficers(
    @param.query.string('orgNm') orgNm: string,
    @param.query.string('empCadre') empCadre: string,
    @param.query.string('postCadre') postCadre: string,
  ): Promise<unknown> {
    if (!orgNm || !empCadre || !postCadre) {
      throw new HttpErrors.BadRequest(
        'Organization name, employee cadre and post cadre are required',
      );
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.ex_cadre_officers($1, $2, $3)',
      [orgNm, empCadre, postCadre],
    );

    return result;
  }
  @get('/intraPostingOrder')
  async intraPostingOrder(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {location?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    if (!user.location) {
      throw new HttpErrors.BadRequest('Location is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.intra_posting_order($1)',
      [user.location],
    );

    return result;
  }
  @get('/employeeRetiredList')
  async employeeRetiredList(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized('User not authenticated');
    }

    if (!user.cadre) {
      throw new HttpErrors.BadRequest('Cadre is required');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.employee_retired_list($1)',
      [user.cadre],
    );

    return result;
  }
  @post('/relievingOrder')
  async relievingOrder(
    @requestBody()
    body: {
      orderNo?: string | null;
      empNo: string;
      postCode: string;
      issueDate?: string | null;
      fromDate: string;
      impDt: string;
      remarks?: string | null;
      dateStamp?: string;
    },
  ): Promise<Response | void> {
    const authUser = (
      this.request as Request & {
        user?: {userid?: string};
      }
    ).user;

    const userId = authUser?.userid;

    if (typeof userId !== 'string' || !userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user ID is missing.',
      );
    }

    const {
      orderNo,
      empNo,
      postCode,
      issueDate,
      fromDate,
      impDt,
      remarks,
      dateStamp,
    } = body;

    // Validate required string fields.
    if (
      typeof empNo !== 'string' ||
      !empNo.trim() ||
      typeof postCode !== 'string' ||
      !postCode.trim()
    ) {
      throw new HttpErrors.BadRequest(
        'Employee number and post code are required.',
      );
    }

    // Validate optional string fields.
    if (
      (orderNo !== undefined &&
        orderNo !== null &&
        typeof orderNo !== 'string') ||
      (remarks !== undefined &&
        remarks !== null &&
        typeof remarks !== 'string')
    ) {
      throw new HttpErrors.BadRequest('Invalid request fields.');
    }

    // Validate ISO date values.
    const isValidIsoDate = (value: unknown): value is string =>
      typeof value === 'string' &&
      value.trim() !== '' &&
      !Number.isNaN(Date.parse(value));

    if (
      !isValidIsoDate(fromDate) ||
      !isValidIsoDate(impDt) ||
      (issueDate !== undefined &&
        issueDate !== null &&
        !isValidIsoDate(issueDate)) ||
      (dateStamp !== undefined && !isValidIsoDate(dateStamp))
    ) {
      throw new HttpErrors.BadRequest('Invalid ISO date value.');
    }

    const now = new Date();

    if (
      Date.parse(impDt) > now.getTime() ||
      (issueDate !== undefined &&
        issueDate !== null &&
        Date.parse(issueDate) > now.getTime())
    ) {
      throw new HttpErrors.BadRequest(
        'Issue date and implementation date cannot be in the future.',
      );
    }

    // Convert fromDate to YYYY-MM-DD.
    const formattedFromDate = fromDate.slice(0, 10);
    const currentDateTime = this.formatLocalDateTime();

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    let transactionCompleted = false;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const postingRecords = await this.empPostingRepository.find(
        {
          where: {
            postCode,
            empNo,
            fromDt: formattedFromDate,
          },
        },
        {transaction},
      );

      if (postingRecords.length === 0) {
        await transaction.rollback();
        transactionCompleted = true;

        return this.sendLegacyBadRequest(
          'message_2081',
          `Posting details not matched (${postCode}/${empNo}/${formattedFromDate}).`,
        );
      }

      const postingStatus = postingRecords[0].postingStatus;

      const statusMap: Record<string, string> = {
        CP: 'PP',
        DP: 'PD',
        CL: 'PL',
        CT: 'PT',
        CA: 'PA',
      };

      const updatedPostingStatus = postingStatus
        ? statusMap[postingStatus]
        : undefined;

      if (!updatedPostingStatus) {
        await transaction.rollback();
        transactionCompleted = true;

        return this.sendLegacyBadRequest(
          'message_2083',
          'Posting Not Found for Releiving.',
        );
      }

      const hasOrderLookup =
        typeof orderNo === 'string' &&
        orderNo.trim() !== '' &&
        typeof issueDate === 'string' &&
        issueDate.trim() !== '';

      const orderRecords = hasOrderLookup
        ? await this.orderMRepository.find(
            {
              where: {
                orderNo,
                empNo,
                issueDt: issueDate,
              },
            },
            {transaction},
          )
        : [];

      if (
        orderRecords.length === 0 &&
        !['CA', 'PA'].includes(updatedPostingStatus)
      ) {
        await transaction.rollback();
        transactionCompleted = true;

        return this.sendLegacyBadRequest(
          'message_2082',
          'Emp no./Order no./Issue Date does not match with any record',
        );
      }

      const operations: Promise<unknown>[] = [];

      if (orderRecords.length > 0) {
        operations.push(
          this.genEmpMRepository.updateAll(
            {
              crntOrg: orderRecords[0].trfToOrg,
            },
            {
              empId: empNo,
            },
            {transaction},
          ),
        );
      }

      if (typeof orderNo === 'string' && orderNo.trim() !== '') {
        operations.push(
          this.orderMRepository.updateAll(
            {
              impDt,
              ordStatus: 'JA',
              remarks: remarks ?? undefined,
              userId,
              dateStamp: currentDateTime,
            },
            {
              orderNo,
              empNo,
              ordStatus: 'OP',
            },
            {transaction},
          ),
        );
      }

      operations.push(
        this.empPostingRepository.updateAll(
          {
            postingStatus: updatedPostingStatus,
            toDt: impDt,
            issueDt: issueDate ?? undefined,
            rlvOrderNo: orderNo ?? undefined,
            rlvDateStamp: currentDateTime,
            rlvUserId: userId,
          },
          {
            postCode,
            empNo,
            fromDt: formattedFromDate,
          },
          {transaction},
        ),
      );

      await Promise.all(operations);

      await transaction.commit();
      transactionCompleted = true;

      return this.response.status(200).send({
        message: 'Success!',
      });
    } catch (error) {
      if (transaction && !transactionCompleted) {
        await transaction.rollback();
        transactionCompleted = true;
      }

      throw error;
    }
  }

  @post('/cancelationOrder')
  async cancelationOrder(
    @requestBody()
    body: {
      orderNo: string;
      empNo: string;
      issueDate: string;
      impDt: string;
      remarks: string;
      dateStamp: string;
    },
  ): Promise<object | Response> {
    const authUser = (
      this.request as Request & {
        user?: {userid?: string};
      }
    ).user;

    const userId = authUser?.userid;

    if (typeof userId !== 'string' || !userId) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user ID is missing.',
      );
    }

    const {
      orderNo,
      empNo,
      issueDate,
      impDt,
      remarks,
      dateStamp,
    } = body;

    const isValidIsoDate = (value: unknown): value is string =>
      typeof value === 'string' &&
      value.trim() !== '' &&
      !Number.isNaN(Date.parse(value));

    if (
      typeof orderNo !== 'string' ||
      !orderNo.trim() ||
      typeof empNo !== 'string' ||
      !empNo.trim() ||
      typeof remarks !== 'string' ||
      !remarks.trim() ||
      !isValidIsoDate(issueDate) ||
      !isValidIsoDate(impDt) ||
      !isValidIsoDate(dateStamp)
    ) {
      throw new HttpErrors.BadRequest(
        'Invalid or missing request fields.',
      );
    }

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    let transactionCompleted = false;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const orderRecords = await this.orderMRepository.find(
        {
          where: {
            orderNo,
            empNo,
            issueDt: issueDate,
          },
        },
        {transaction},
      );

      if (orderRecords.length === 0) {
        await transaction.rollback();
        transactionCompleted = true;

        return this.sendLegacyBadRequest(
          'message_2019',
          'Emp no./Order no./Issue Date does not match with any record',
        );
      }

      await this.orderMRepository.updateAll(
        {
          impDt,
          remarks,
          userId,
          dateStamp,
          ordStatus: 'CN',
        },
        {
          orderNo,
          empNo,
        },
        {transaction},
      );

      await transaction.commit();
      transactionCompleted = true;

      return {message: 'Success!'};
    } catch (error) {
      if (transaction && !transactionCompleted) {
        await transaction.rollback();
        transactionCompleted = true;
      }

      throw error;
    }
  }
  @post('/downloadCsvOfAnyJson')
  async downloadCsvOfAnyJson(
    @requestBody()
    body: {
      csvName: string;
      data: Record<string, unknown>[][];
      dataHeading: string[];
    },
  ): Promise<Response | void> {
    const {csvName, data, dataHeading} = body;

    if (!Array.isArray(data) || data.length === 0) {
      return this.sendLegacyBadRequest(
        'message_1174',
        'Data not to be blank or undefined!',
      );
    }

    if (!Array.isArray(dataHeading) || data.length !== dataHeading.length) {
      return this.sendLegacyBadRequest(
        'message_1175',
        'Data length and dataHeading length is not matched!',
      );
    }

    if (
      typeof csvName !== 'string' ||
      !csvName.trim() ||
      !/^[a-zA-Z0-9_-]+$/.test(csvName)
    ) {
      return this.sendLegacyBadRequest(
        'message_1176',
        'fileName not to be blank or undefined!',
      );
    }

    const csvSections: string[] = [];

    try {
      for (let i = 0; i < data.length; i++) {
        if (!Array.isArray(data[i]) || data[i].length === 0) {
          throw new HttpErrors.BadRequest(
            `Invalid data at section ${i + 1}.`,
          );
        }

        const heading = dataHeading[i];

        if (typeof heading !== 'string') {
          throw new HttpErrors.BadRequest(
            `Invalid heading at section ${i + 1}.`,
          );
        }

        csvSections.push(
          heading + '\r\n' + json2csvParse(data[i]) + '\r\n\r\n',
        );
      }

      const csvContent = csvSections.join('');

      this.response.setHeader('Content-Type', 'text/csv');
      this.response.setHeader(
        'Content-Disposition',
        `attachment; filename="${csvName}.csv"`,
      );

      this.response.send(csvContent);
    } catch (error) {
      if (error instanceof HttpErrors.HttpError) {
        throw error;
      }

      throw new HttpErrors.BadRequest(
        'Unable to generate CSV file.',
      );
    }
  }
  @post('/deletePostingHistory')
  async deletePostingHistory(
    @requestBody()
    body: {
      empNo: string;
      dk: number;
      deletionReason: string;
    },
  ): Promise<unknown> {
    const {empNo, dk, deletionReason} = body;

    // Validate request
    if (
      typeof empNo !== 'string' ||
      !empNo.trim() ||
      !Number.isInteger(Number(dk)) ||
      typeof deletionReason !== 'string' ||
      !deletionReason.trim()
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      // Find original posting using its business filter
      const empPostingFindData = await this.empPostingRepository.find(
        {
          where: {
            empNo,
            dk: String(dk),
          },
        },
        {transaction},
      );
      if (empPostingFindData.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.response.status(400).send({
          ['message_1912']: 'Invalid record!',
        });
      }

      // Preserve the original posting details in the archive
      const postingData = empPostingFindData[0].toJSON();

      // Format timestamp as YYYY-MM-DD H:mm:ss.SSS (legacy format)
      const now = new Date();
      const pad = (value: number, length = 2) =>
        String(value).padStart(length, '0');

      const currentDateTime =
        `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ` +
        `${now.getHours()}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.` +
        `${pad(now.getMilliseconds(), 3)}`;

      const archiveData = {
        ...postingData,
        deletionReason,
        createdBy: userId,
        createdOn: currentDateTime,
      };

      await this.empPostingDelRepository.create(archiveData, {transaction});

      // Delete original posting using the same filter
      await this.empPostingRepository.deleteAll(
        {
          empNo,
          dk: String(dk),
        },
        {transaction},
      );

      await transaction.commit();

      return {message: 'Success!'};
    } catch (error) {
      if (transaction) {
        await transaction.rollback();
      }
      throw error;
    }
  }


  @post('/closeOrderForcefully')
  async closeOrderForcefully(
    @requestBody()
    body: {
      orderNo: string;
      empNo: string;
      issueDate: string;
      clAt: string;
      clRemarks: string;
      dateStamp: string;
    },
  ): Promise<unknown> {
    const {orderNo, empNo, issueDate, clAt, clRemarks, dateStamp} = body;


    const isValidIsoDate = (value: string): boolean => {
      const isoPattern =
        /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

      if (!isoPattern.test(value)) return false;

      const parsedDate = new Date(value);

      if (Number.isNaN(parsedDate.getTime())) return false;

      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return parsedDate.toISOString().slice(0, 10) === value;
      }

      return true;
    };

    if (
      !orderNo || !empNo || !clRemarks ||
      !issueDate || !clAt || !dateStamp ||
      !isValidIsoDate(issueDate) ||
      !isValidIsoDate(clAt) ||
      !isValidIsoDate(dateStamp)
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }


    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const orders = await this.orderMRepository.find(
        {
          where: {orderNo, empNo, issueDt: issueDate},
        },
        {transaction},
      );

      if (orders.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.response.status(400).send({
          ['message_2019']:
            'Emp no./Order no./Issue Date does not match with any record',
        });
      }

      await this.orderMRepository.updateAll(
        {
          clAt,
          clRemarks,
          clUser: userId,
          dateStamp,
          ordStatus: 'CL',
        },
        {orderNo, empNo},
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @get('/pendingJoining')
  async pendingJoining(): Promise<unknown> {
    const user = (this.request as Request & {
      user?: {
        location?: string;
        cadre?: string;
      };
    }).user;

    const lctnType = user?.location;
    const location = user?.location;
    const cadre = user?.cadre;

    if (!lctnType || !location || !cadre) {
      throw new HttpErrors.BadRequest('Invalid user location or cadre.');
    }

    return this.dataSource.execute(
      'SELECT ircms.pending_joining($1, $2, $3)',
      [lctnType, location, cadre],
    );
  }

  @get('/pendingRelievingOrder')
  async pendingRelievingOrder(): Promise<unknown> {
    const user = (this.request as Request & {
      user?: {location?: string};
    }).user;

    const location = user?.location;

    if (!location) {
      throw new HttpErrors.BadRequest('User location is required.');
    }

    const result = await this.dataSource.execute(
      'SELECT ircms.pending_relieving_order($1)',
      [location],
    );

    if (Array.isArray(result) && result.length > 0) {
      return result[0].pending_relieving_order;
    }

    return null;
  }

  @get('/employeesToBePosted')
  async employeesToBePosted(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const user = (this.request as Request & {
      user?: {
        location?: string;
        userType?: string;
        cadre?: string;
      };
    }).user;

    const lctnType = user?.location;
    const userType = user?.userType;
    const cadre = queryCadre?.trim() ? queryCadre : user?.cadre;

    if (!lctnType || !userType || !cadre) {
      throw new HttpErrors.BadRequest('Invalid user details.');
    }

    return this.dataSource.execute(
      'SELECT ircms.employees_to_be_posted($1, $2, $3)',
      [lctnType, userType, cadre],
    );
  }

  @post('/downloadImage')
  async downloadImage(
    @requestBody()
    body: {empId: string},
  ): Promise<string | Response> {
    const {empId} = body;

    if (typeof empId !== 'string' || !empId.trim()) {
      throw new HttpErrors.BadRequest('empId is required.');
    }

    const records = await this.empDpMRepository.find({
      where: {empId},
    });

    if (records.length === 0 || !records[0].photo) {
      return this.sendLegacyBadRequest(
        'message_2018',
        'Emp id does not match with any record',
      );
    }

    const b64 = Buffer.from(records[0].photo).toString('base64');

    return `<img src="data:image/png;base64,${b64}" />`;
  }
  @post('/nextPosting')
  async nextPosting(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDate: string;
      postFullDesc: string;
      orgNm: string;
      jngDayPart: string;
      empPostingCounter?: number | null;
      remarks?: string | null;
      postingStatus: string;
      location?: string | null;
      orgUnit?: string | null;
    },
  ): Promise<{message: string} | Response> {
    const {
      empNo, postCode, fromDate, postFullDesc, orgNm,
      jngDayPart, remarks, postingStatus,
    } = body;

    if (
      !empNo || !postCode || !postFullDesc || !orgNm ||
      !jngDayPart || !postingStatus ||
      !fromDate || Number.isNaN(Date.parse(fromDate)) ||
      new Date(fromDate) > new Date()
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const currentDateTime = this.formatLocalDateTime();
    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const employeePostings = await this.empPostingRepository.find(
        {
          where: {
            empNo,
            postingStatus: {inq: ['CP', 'CT', 'CL', 'DP']},
          },
        },
        {transaction},
      );

      if (employeePostings.length > 0 && postingStatus !== 'CA') {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_2080',
          `Employee(${empNo}) is already posted with status(${employeePostings[0].postingStatus})!`,
        );
      }

      const postRecords = await this.empPostingRepository.find(
        {
          where: {
            postCode,
            postingStatus: {inq: ['CP', 'CA']},
          },
        },
        {transaction},
      );

      if (postRecords.length > 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_2011',
          `Post(${postRecords[0].postFullDesc}) is not vacant. Employee(${postRecords[0].empNo}) is already posted as ${postRecords[0].postFullDesc} with status(${postRecords[0].postingStatus})!`,
        );
      }

      let location = body.location ?? '';
      let orgUnit = body.orgUnit ?? '';

      if (['CP', 'CT', 'CL', 'CA'].includes(postingStatus)) {
        const postMaster = await this.genPostMRepository.find(
          {where: {postCode}},
          {transaction},
        );

        if (postMaster.length > 0) {
          location = postMaster[0].location ?? '';
          orgUnit = postMaster[0].orgUnit ?? '';
        }
      } else if (postingStatus !== 'DP') {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_1906',
          `Invalid positing status(${postingStatus})!`,
        );
      }

      const orders = await this.orderMRepository.find(
        {where: {empNo}},
        {transaction},
      );

      if (orders.length > 0) {
        const order = orders[0];

        if (
          ['JA', 'OP'].includes(order.ordStatus ?? '') &&
          orgNm === order.trfToOrg &&
          new Date(fromDate) >= new Date(order.issueDt)
        ) {
          await this.orderMRepository.updateAll(
            {
              ordStatus: 'CL',
              userId,
              dateStamp: currentDateTime,
            },
            {empNo},
            {transaction},
          );
        }
      }

      const employeeCounters = await this.empPostingRepository.find(
        {
          where: {empNo},
          order: ['empPostingCounter DESC'],
          limit: 1,
          fields: {empPostingCounter: true},
        },
        {transaction},
      );

      const postCounters = await this.empPostingRepository.find(
        {
          where: {postCode},
          order: ['postHolderCounter DESC'],
          limit: 1,
          fields: {postHolderCounter: true},
        },
        {transaction},
      );

      await this.genEmpMRepository.updateAll(
        {crntOrg: orgNm},
        {empId: empNo},
        {transaction},
      );

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: fromDate,
          postingStatus,
          postFullDesc,
          orgNm,
          jngDayPart,
          empPostingCounter:
            (employeeCounters[0]?.empPostingCounter ?? 0) + 1,
          postHolderCounter:
            (postCounters[0]?.postHolderCounter ?? 0) + 1,
          remarks: remarks ?? undefined,
          location,
          orgUnit,
          userId,
          dateStamp: currentDateTime,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/deputationPosting')
  async deputationPosting(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDate: string;
      orgNm: string;
      orgUnit: string;
      postFullDesc: string;
      location: string;
      remarks?: string;
    },
  ): Promise<{message: string}> {
    const {
      empNo, postCode, fromDate, orgNm, orgUnit,
      postFullDesc, location, remarks,
    } = body;

    if (
      !empNo || !postCode || !orgNm || !orgUnit ||
      !postFullDesc || !location ||
      !fromDate || Number.isNaN(Date.parse(fromDate))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: fromDate,
          postingStatus: 'DP',
          orgNm,
          orgUnit,
          postFullDesc,
          location,
          remarks,
          dateStamp: new Date().toISOString(),
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/onLongLeave')
  async onLongLeave(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDate: string;
      postFullDesc: string;
      orgNm: string;
      jngDayPart: string;
      empPostingCounter: number;
      remarks?: string;
    },
  ): Promise<{message: string}> {
    const {
      empNo, postCode, fromDate, postFullDesc, orgNm,
      jngDayPart, empPostingCounter, remarks,
    } = body;

    if (
      !empNo || !postCode || !postFullDesc || !orgNm ||
      !jngDayPart ||
      !Number.isInteger(empPostingCounter) ||
      !fromDate || Number.isNaN(Date.parse(fromDate))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: fromDate,
          postingStatus: 'CL',
          postFullDesc,
          orgNm,
          jngDayPart,
          empPostingCounter,
          remarks,
          dateStamp: new Date().toISOString(),
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/onLongTraining')
  async onLongTraining(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDate: string;
      postFullDesc: string;
      orgNm: string;
      jngDayPart: string;
      empPostingCounter: number;
      remarks?: string;
    },
  ): Promise<{message: string}> {
    const {
      empNo, postCode, fromDate, postFullDesc, orgNm,
      jngDayPart, empPostingCounter, remarks,
    } = body;

    if (
      !empNo || !postCode || !postFullDesc || !orgNm ||
      !jngDayPart ||
      !Number.isInteger(empPostingCounter) ||
      !fromDate || Number.isNaN(Date.parse(fromDate))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: fromDate,
          postingStatus: 'CT',
          postFullDesc,
          orgNm,
          jngDayPart,
          empPostingCounter,
          remarks,
          dateStamp: new Date().toISOString(),
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/editEmpTrainingInfo')
  async editEmpTrainingInfo(
    @requestBody()
    body: {
      empNo: string;
      oldTrngName: string;
      newTrngName: string;
      oldFromDate: string;
      newFromDate: string;
      toDate?: string;
      instName?: string;
      country?: string;
      lctnDetail?: string;
      purpose?: string;
    },
  ): Promise<{message: string} | Response> {
    const {
      empNo, oldTrngName, newTrngName,
      oldFromDate, newFromDate,
      toDate, instName, country, lctnDetail, purpose,
    } = body;

    if (
      !empNo || !oldTrngName || !newTrngName ||
      !oldFromDate || !newFromDate ||
      Number.isNaN(Date.parse(oldFromDate)) ||
      Number.isNaN(Date.parse(newFromDate)) ||
      (toDate !== undefined && Number.isNaN(Date.parse(toDate)))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const oldDate = oldFromDate.slice(0, 10);
    const newDate = newFromDate.slice(0, 10);

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const records = await this.empTrainingInfoRepository.find(
        {
          where: {
            empRuidNo: empNo,
            trngName: oldTrngName,
            fromDt: oldDate,
          },
        },
        {transaction},
      );

      if (records.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_2017',
          'Emp no./trng name/from Date does not match with any record',
        );
      }

      const maxRows = await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_training_info
         WHERE emp_ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [empNo],
        {transaction},
      ) as Array<{slNo: number | null}>;

      const oldSlNo = maxRows[0]?.slNo;
      const slNo = oldSlNo == null ? 1 : Number(oldSlNo) + 1;

      const oldRecord = records[0];

      await this.empTrainingInfoRepository.updateAll(
        {
          trngName: newTrngName,
          fromDt: newDate,
          toDt: toDate ?? oldRecord.toDt,
          instNm: instName ?? oldRecord.instNm,
          country: country ?? oldRecord.country,
          lctnDtl: lctnDetail ?? oldRecord.lctnDtl,
          purp: purpose ?? oldRecord.purp,
          updateUser: userId,
          updateDate: this.formatLocalDateTime(false),
          slNo,
        },
        {
          empRuidNo: empNo,
          trngName: oldTrngName,
          fromDt: oldDate,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/addEmpTrainingInfo')
  async addEmpTrainingInfo(
    @requestBody()
    body: {
      empNo: string;
      trngName: string;
      fromDate: string;
      toDate: string;
      instName: string;
      country: string;
      lctnDetail: string;
      purpose: string;
    },
  ): Promise<{message: string}> {
    const {
      empNo, trngName, fromDate, toDate,
      instName, country, lctnDetail, purpose,
    } = body;

    if (
      !empNo || !trngName || !fromDate || !toDate ||
      !instName || !country || !lctnDetail || !purpose ||
      [fromDate, toDate].some(value => Number.isNaN(Date.parse(value)))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const rows = await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_training_info
         WHERE emp_ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [empNo],
        {transaction},
      ) as Array<{slNo: number | null}>;

      const slNo = Number(rows[0]?.slNo ?? 0) + 1;

      await this.empTrainingInfoRepository.create(
        {
          empRuidNo: empNo,
          trngName,
          fromDt: fromDate.slice(0, 10),
          toDt: toDate.slice(0, 10),
          instNm: instName,
          country,
          lctnDtl: lctnDetail,
          purp: purpose,
          createUser: userId,
          createDate: new Date().toISOString(),
          slNo,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/editAddFamilyConstraints')
  async editAddFamilyConstraints(
    @requestBody()
    body: {
      empCode: string;
      fcCode: string;
      dtls: string;
      action: string;
    },
  ): Promise<{message: string} | Response> {
    const {empCode, fcCode, dtls, action} = body;

    if (
      !empCode || !fcCode || !dtls ||
      !['Add', 'add', 'edit', 'Edit'].includes(action)
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const records = await this.empFmlyConstRepository.find(
        {where: {empCode, fcCode}},
        {transaction},
      );

      const timestamp = this.formatLocalDateTime(false);
      const normalizedAction = action.toUpperCase();

      if (normalizedAction === 'EDIT') {
        if (records.length === 0) {
          await transaction.rollback();
          transaction = undefined;
          return this.sendLegacyBadRequest(
            'message_2016',
            'Emp code/fc code does not match with any record',
          );
        }

        await this.empFmlyConstRepository.updateAll(
          {dtls, userId, dateStamp: timestamp},
          {empCode, fcCode},
          {transaction},
        );
      } else if (normalizedAction === 'ADD' && records.length === 0) {
        await this.empFmlyConstRepository.create(
          {empCode, fcCode, dtls, userId, dateStamp: timestamp},
          {transaction},
        );
      }

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }
  @post('/editEmpAwardDetails')
  async editEmpAwardDetails(
    @requestBody()
    body: {
      empRuidNo: string;
      oldAwdName: string;
      newAwdName: string;
      oldRcptDt: string;
      newRcptDt: string;
      achvmt?: string;
      org?: string;
      postCode?: string;
      desg?: string;
      grpFlag?: string;
    },
  ): Promise<{message: string} | Response> {
    const {
      empRuidNo, oldAwdName, newAwdName,
      oldRcptDt, newRcptDt,
      achvmt, org, postCode, desg, grpFlag,
    } = body;

    if (
      !empRuidNo || !oldAwdName || !newAwdName ||
      !oldRcptDt || !newRcptDt ||
      Number.isNaN(Date.parse(oldRcptDt)) ||
      Number.isNaN(Date.parse(newRcptDt))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const oldDate = oldRcptDt.slice(0, 10);
    const newDate = newRcptDt.slice(0, 10);

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const records = await this.empAwdDetailRepository.find(
        {
          where: {
            empRuidNo,
            awdName: oldAwdName,
            rcptDt: oldDate,
          },
        },
        {transaction},
      );

      if (records.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_2015',
          'empRuidNo /awd name/rcpt Date does not match with any record',
        );
      }

      const rows = await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_awd_detail
         WHERE emp_ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [empRuidNo],
        {transaction},
      ) as Array<{slNo: number | null}>;

      const slNo = Number(rows[0]?.slNo ?? 0) + 1;

      await this.empAwdDetailRepository.updateAll(
        {
          awdName: newAwdName,
          rcptDt: newDate,
          achvmt: achvmt ?? records[0].achvmt,
          org: org ?? records[0].org,
          postCode: postCode ?? records[0].postCode,
          desg: desg ?? records[0].desg,
          grpFlag: grpFlag ?? records[0].grpFlag,
          userId,
          dateStamp: this.formatLocalDateTime(false),
          slNo,
        },
        {
          empRuidNo,
          awdName: oldAwdName,
          rcptDt: oldDate,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/addEmpAwardDetails')
  async addEmpAwardDetails(
    @requestBody()
    body: {
      empRuidNo: string;
      awdName: string;
      rcptDt: string;
      achvmt: string;
      org: string;
      postCode: string;
      desg: string;
      grpFlag: string;
    },
  ): Promise<{message: string}> {
    const {
      empRuidNo, awdName, rcptDt,
      achvmt, org, postCode, desg, grpFlag,
    } = body;

    if (
      !empRuidNo || !awdName || !rcptDt ||
      !achvmt || !org || !postCode || !desg || !grpFlag ||
      Number.isNaN(Date.parse(rcptDt))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const rows = await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_awd_detail
         WHERE emp_ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [empRuidNo],
        {transaction},
      ) as Array<{slNo: number | null}>;

      const slNo = Number(rows[0]?.slNo ?? 0) + 1;

      await this.empAwdDetailRepository.create(
        {
          empRuidNo,
          awdName,
          rcptDt: rcptDt.slice(0, 10),
          achvmt,
          org,
          postCode,
          desg,
          grpFlag,
          userId,
          dateStamp: new Date().toISOString(),
          slNo,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/editEducationalQualificationsDetails')
  async editEducationalQualificationsDetails(
    @requestBody()
    body: {
      ruidNo: string;
      oldCourseName: string;
      newCourseName: string;
      studyArea?: string;
      frmDt?: string;
      toDt?: string;
      instNm?: string;
      instLctn?: string;
    },
  ): Promise<{message: string} | Response> {
    const {
      ruidNo, oldCourseName, newCourseName,
      studyArea, frmDt, toDt, instNm, instLctn,
    } = body;

    if (
      !ruidNo || !oldCourseName || !newCourseName ||
      (frmDt !== undefined && Number.isNaN(Date.parse(frmDt))) ||
      (toDt !== undefined && Number.isNaN(Date.parse(toDt)))
    ) {
      throw new HttpErrors.BadRequest('Invalid request parameters.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    let transaction;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const records = await this.empQualiDetailRepository.find(
        {where: {ruidNo, courseName: oldCourseName}},
        {transaction},
      );

      if (records.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_2014',
          'ruid No. /course name does not match with any record',
        );
      }

      const rows = await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_quali_detail
         WHERE ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [ruidNo],
        {transaction},
      ) as Array<{slNo: number | null}>;

      const slNo = Number(rows[0]?.slNo ?? 0) + 1;

      await this.empQualiDetailRepository.updateAll(
        {
          courseName: newCourseName,
          studyArea: studyArea ?? records[0].studyArea,
          frmDt: frmDt?.slice(0, 10) ?? records[0].frmDt,
          toDt: toDt?.slice(0, 10) ?? records[0].toDt,
          instNm: instNm ?? records[0].instNm,
          instLctn: instLctn ?? records[0].instLctn,
          updateUser: userId,
          updateDate: this.formatLocalDateTime(false),
          slNo,
        },
        {ruidNo, courseName: oldCourseName},
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }
  @post('/addEducationalQualificationsDetails')
  async addEducationalQualificationsDetails(
    @requestBody()
    body: {
      ruidNo: string;
      courseName: string;
      studyArea: string;
      frmDt: string;
      toDt: string;
      instNm: string;
      instLctn: string;
    },
  ): Promise<object> {
    const {
      ruidNo,
      courseName,
      studyArea,
      frmDt,
      toDt,
      instNm,
      instLctn,
    } = body;

    if (
      !ruidNo ||
      !courseName ||
      !studyArea ||
      !frmDt ||
      !toDt ||
      !instNm ||
      !instLctn
    ) {
      throw new HttpErrors.BadRequest('All fields are required.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const fromDate = new Date(frmDt);
    const toDate = new Date(toDt);

    if (
      Number.isNaN(fromDate.getTime()) ||
      Number.isNaN(toDate.getTime())
    ) {
      throw new HttpErrors.BadRequest('Invalid date format.');
    }

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const rows = (await this.dataSource.execute(
        `SELECT sl_no AS "slNo"
         FROM ircms.emp_quali_detail
         WHERE ruid_no = $1
         ORDER BY
           CASE WHEN sl_no IS NULL THEN 1 ELSE 0 END,
           sl_no DESC
         LIMIT 1`,
        [ruidNo],
        {transaction},
      )) as Array<{slNo: number | null}>;

      const slNo = rows.length > 0 && rows[0].slNo != null
        ? Number(rows[0].slNo) + 1
        : 1;

      await this.empQualiDetailRepository.create(
        {
          ruidNo,
          courseName,
          studyArea,
          frmDt: fromDate.toISOString().slice(0, 10),
          toDt: toDate.toISOString().slice(0, 10),
          instNm,
          instLctn,
          userId,
          dateStamp: new Date().toISOString(),
          slNo,
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/editPostingHistory')
  async editPostingHistory(
    @requestBody()
    body: {
      empNo: string;
      dk: number;
      newPostCode: string;
      newFromDt: string;
      toDt: string;
      postingStatus: string;
      postFullDesc: string;
      orgNm: string;
      orgUnit?: string | null;
      location?: string | null;
      remarks?: string | null;
      achievement?: string | null;
    },
  ): Promise<object | Response> {
    const {
      empNo,
      dk,
      newPostCode,
      newFromDt,
      toDt,
      postingStatus,
      postFullDesc,
      orgNm,
      orgUnit,
      location,
      remarks,
      achievement,
    } = body;

    if (
      !empNo ||
      dk === undefined ||
      !newPostCode ||
      !newFromDt ||
      !toDt ||
      !postingStatus ||
      !postFullDesc ||
      !orgNm
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const fromDate = new Date(newFromDt);
    const endDate = new Date(toDt);
    const now = new Date();

    if (
      Number.isNaN(fromDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      fromDate > now ||
      endDate < fromDate ||
      endDate > now
    ) {
      throw new HttpErrors.BadRequest('Invalid posting dates.');
    }

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const postingRecords = await this.empPostingRepository.find(
        {where: {empNo, dk: String(dk)}},
        {transaction},
      );

      if (postingRecords.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest('message_1908', 'Invalid record!');
      }

      const statusRecords = await this.postingStatusRepository.find(
        {where: {statusCode: postingStatus, historyFlag: 'H'}},
        {transaction},
      );

      if (statusRecords.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_1909',
          `Invalid positing status(${postingStatus})!`,
        );
      }

      const postRecords = await this.genPostMRepository.find(
        {where: {postCode: newPostCode}},
        {transaction},
      );

      if (postRecords.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_1910',
          `Invalid post Code(${newPostCode})!`,
        );
      }

      const organisationRecords = await this.genLctnMRepository.find(
        {
          where: {
            lctnSlno: orgNm,
            lctnType: {nin: ['CD', 'FD', 'DV', 'WS', 'SD']},
          },
        },
        {transaction},
      );

      if (organisationRecords.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_1911',
          `Invalid Organisation(${orgNm})!`,
        );
      }

      await this.empPostingRepository.updateAll(
        {
          fromDt: newFromDt.slice(0, 10),
          toDt: toDt.slice(0, 10),
          postingStatus,
          postFullDesc,
          orgNm,
          orgUnit: orgUnit ?? postingRecords[0].orgUnit,
          location: location ?? postingRecords[0].location,
          remarks: remarks ?? postingRecords[0].remarks,
          achievement: achievement ?? postingRecords[0].achievement,
          userId,
          dateStamp: this.formatLocalDateTime(),
        },
        {empNo, dk: String(dk)},
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/postingEntryFor_PP_PLL_PLT')
  async postingEntryForPPPLLPLT(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDt: string;
      toDt: string;
      postingStatus: string;
      postFullDesc: string;
      orgNm: string;
      postGrade?: string | null;
      remarks?: string;
      location?: string | null;
      orgUnit?: string | null;
    },
  ): Promise<object | Response> {
    const {
      empNo,
      postCode,
      fromDt,
      toDt,
      postingStatus,
      postFullDesc,
      orgNm,
      remarks,
      location,
      orgUnit,
    } = body;



    if (
      !empNo ||
      !postCode ||
      !fromDt ||
      !toDt ||
      !postingStatus ||
      !postFullDesc ||
      !orgNm
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }
    if (
      (body.postGrade !== undefined &&
        body.postGrade !== null &&
        typeof body.postGrade !== 'string') ||
      (body.remarks !== undefined &&
        typeof body.remarks !== 'string') ||
      (body.location !== undefined &&
        body.location !== null &&
        typeof body.location !== 'string') ||
      (body.orgUnit !== undefined &&
        body.orgUnit !== null &&
        typeof body.orgUnit !== 'string')
    ) {
      throw new HttpErrors.BadRequest('Invalid optional field values.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const startDate = new Date(fromDt);
    const endDate = new Date(toDt);
    const now = new Date();
    const isoDatePattern =
      /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

    if (
      !isoDatePattern.test(fromDt) ||
      !isoDatePattern.test(toDt) ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      startDate > now ||
      endDate < startDate ||
      endDate > now
    ) {
      throw new HttpErrors.BadRequest('Invalid posting dates.');
    }

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      const statusRecords = await this.postingStatusRepository.find(
        {where: {statusCode: postingStatus, historyFlag: 'H'}},
        {transaction},
      );

      if (statusRecords.length === 0) {
        await transaction.rollback();
        transaction = undefined;
        return this.sendLegacyBadRequest(
          'message_1906',
          `Invalid positing status(${postingStatus})!`,
        );
      }

      const postRecords = await this.genPostMRepository.find(
        {where: {postCode}},
        {transaction},
      );

      let finalLocation = location ?? '';
      let finalOrgUnit = orgUnit ?? '';

      if (['PP', 'PT', 'PL', 'PA'].includes(postingStatus)) {
        if (postRecords.length > 0) {
          finalLocation = postRecords[0].location ?? '';
          finalOrgUnit = postRecords[0].orgUnit ?? '';
        }
      }

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: fromDt.slice(0, 10),
          toDt: toDt.slice(0, 10),
          postingStatus,
          postFullDesc,
          orgNm,
          remarks,
          location: finalLocation,
          orgUnit: finalOrgUnit,
          userId,
          dateStamp: this.formatLocalDateTime(),
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @post('/previousDeputationPostingEntry')
  async previousDeputationPostingEntry(
    @requestBody()
    body: {
      empNo: string;
      postCode: string;
      fromDt: string;
      toDt: string;
      postFullDesc: string;
      orgNm: string;
      orgUnit: string;
      location: string;
      remarks?: string;
    },
  ): Promise<object> {
    const {
      empNo,
      postCode,
      fromDt,
      toDt,
      postFullDesc,
      orgNm,
      orgUnit,
      location,
      remarks,
    } = body;

    if (
      !empNo ||
      !postCode ||
      !fromDt ||
      !toDt ||
      !postFullDesc ||
      !orgNm ||
      !orgUnit ||
      !location
    ) {
      throw new HttpErrors.BadRequest('Required fields are missing.');
    }

    const userId = (this.request as Request & {
      user?: {userid?: string};
    }).user?.userid;

    if (!userId) {
      throw new HttpErrors.Unauthorized('User not authenticated.');
    }

    const startDate = new Date(fromDt);
    const endDate = new Date(toDt);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      throw new HttpErrors.BadRequest('Invalid date format.');
    }

    let transaction:
      Awaited<ReturnType<juggler.DataSource['beginTransaction']>> | undefined;

    try {
      transaction = await this.dataSource.beginTransaction({
        isolationLevel: IsolationLevel.READ_COMMITTED,
      });

      await this.empPostingRepository.create(
        {
          empNo,
          postCode,
          fromDt: startDate.toISOString().slice(0, 10),
          toDt: endDate.toISOString().slice(0, 10),
          postingStatus: 'PD',
          postFullDesc,
          orgNm,
          orgUnit,
          location,
          remarks,
          userId,
          dateStamp: new Date().toISOString(),
        },
        {transaction},
      );

      await transaction.commit();
      return {message: 'Success!'};
    } catch (error) {
      if (transaction) await transaction.rollback();
      throw error;
    }
  }

  @get('/getBdayListOfEmp')
  async getBdayListOfEmp(): Promise<unknown> {
    const rows = (await this.dataSource.execute(
      `SELECT ircms.get_bday_list_of_emp() AS "getbdaylistofemp"`,
      [],
    )) as Array<{getbdaylistofemp: unknown}>;

    return rows[0]?.getbdaylistofemp;
  }

  @get('/officersBatchWise')
  async officersBatchWise(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {cadre?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const cadre = user.cadre;
    const batchValue = this.request.query.batch;
    const acType = this.request.query.acType;

    if (typeof cadre !== 'string' || !cadre.trim()) {
      throw new HttpErrors.BadRequest('cadre is required.');
    }

    const batch = Number(batchValue);

    if (
      batchValue === undefined ||
      batchValue === null ||
      batchValue === '' ||
      !Number.isInteger(batch)
    ) {
      throw new HttpErrors.BadRequest(
        'batch must be an integer.',
      );
    }

    if (typeof acType !== 'string' || !acType.trim()) {
      throw new HttpErrors.BadRequest('acType is required.');
    }

    const batchStr = batch.toString();

    const rows = (await this.dataSource.execute(
      'SELECT ircms.officers_batch_wise($1, $2, $3, $4) AS officersbatchwise;', [cadre, batch, batchStr, acType],
    )) as Array<{officersbatchwise: unknown}>;

    return rows[0].officersbatchwise;
  }

  @get('/officialContactDirectory')
  async officialContactDirectory(): Promise<unknown> {
    const user = (
      this.request as Request & {
        user?: {location?: string};
      }
    ).user;

    if (!user) {
      throw new HttpErrors.Unauthorized(
        'Authenticated user not found.',
      );
    }

    const loc = user.location;

    if (typeof loc !== 'string' || !loc.trim()) {
      throw new HttpErrors.BadRequest('loc is required.');
    }

    const rows = (await this.dataSource.execute(
      'SELECT ircms.official_contact_directory($1) AS officialcontactdirectory;',
      [loc],
    )) as Array<{officialcontactdirectory: unknown}>;

    return rows[0].officialcontactdirectory;
  }

  @get('/organizationWisePostingLocationList')
  async organizationWisePostingLocationList(): Promise<unknown[][]> {
    const sql = `
      SELECT *
      FROM ircms.gen_lctn_m
      WHERE dep_flag = 'N'
        AND lctn_type NOT IN ('DV', 'SD', 'FD', 'WS', 'CD')
      ORDER BY lctn_slno ASC
    `;

    const result = await this.dataSource.execute(sql);

    return [result as unknown[]];
  }
  @get('/organizationWisePostingNew')
  async organizationWisePostingNew(): Promise<unknown> {
    const postCadre = this.request.query.postCadre;
    const location = this.request.query.location;

    if (typeof postCadre !== 'string' || !postCadre.trim()) {
      throw new HttpErrors.BadRequest('postCadre is required.');
    }

    if (typeof location !== 'string' || !location.trim()) {
      throw new HttpErrors.BadRequest('location is required.');
    }

    // 1. Employees posted and contact details
    const postedRows = (await this.dataSource.execute(
      'SELECT * FROM ircms.organization_wise_posting_new($1, $2);',
      [postCadre, location],
    )) as Array<{['organization_wise_posting_new']: unknown}>;

    const employeesPostedAndContactDetails = [
      postedRows[0]?.organization_wise_posting_new,
    ];

    // 2. Employees on leave
    const sqlLeave = `
      SELECT c.posting_status, b.emp_id, b.emp_nm, b.emp_cat,
        c.org_nm, c.emp_no, b.cadre, c.post_code,
        c.post_full_desc, c.from_dt, c.location
      FROM ircms.gen_emp_m b, ircms.emp_posting c
      WHERE c.org_nm = $1
        AND b.cadre = $2
        AND c.posting_status = 'CL'
        AND b.emp_id = c.emp_no
      ORDER BY b.doits
    `;

    const leaveRows = await this.dataSource.execute(
      sqlLeave,
      [location, postCadre],
    );

    // 3. Employees on training
    const sqlTraining = `
      SELECT c.posting_status, b.emp_id, b.emp_nm, b.emp_cat,
        c.org_nm, c.emp_no, b.cadre, c.post_code,
        c.post_full_desc, c.from_dt, c.location
      FROM ircms.gen_emp_m b, ircms.emp_posting c
      WHERE c.org_nm = $1
        AND b.cadre = $2
        AND c.posting_status = 'CT'
        AND b.emp_id = c.emp_no
      ORDER BY b.doits
    `;

    const trainingRows = await this.dataSource.execute(
      sqlTraining,
      [location, postCadre],
    );

    // 4. Employees who do not hold any post
    const sqlNoPost = `
      SELECT a.emp_id, a.emp_nm, a.sex, a.emp_cat, a.dob,
        a.doits, a.dor, a.sel_mode, a.batch, a.grade, a.crnt_org
      FROM ircms.gen_emp_m a, ircms.emp_grade_m b
      WHERE a.grade = b.grade_id
        AND emp_status = 'S'
        AND cadre = $1
        AND crnt_org = $2
        AND emp_id NOT IN (
          SELECT DISTINCT emp_no
          FROM ircms.emp_posting
          WHERE posting_status IN ('C', 'DP', 'CP', 'CL', 'CT')
        )
      ORDER BY sr_order_no, grd_lvl, 1
    `;

    const noPostRows = await this.dataSource.execute(
      sqlNoPost,
      [postCadre, location],
    );

    return {
      employeesPostedAndContactDetails,
      listOfEmployeeOnLeave: [leaveRows],
      listOfEmployeeOnTraining: [trainingRows],
      employeesWhoDoesNotHoldAnyPost: [noPostRows],
    };
  }

  @get('/postMasterList')
  async postMasterList(
    @param.query.string('cadre') cadre: string,
    @param.query.string('orgNm') orgNm: string,
  ): Promise<unknown[][]> {
    const user = (
      this.request as Request & {
        user?: {
          userType?: string;
          location?: string;
        };
      }
    ).user;

    const userType = user?.userType;
    const lctnType = user?.location;

    if (
      typeof cadre !== 'string' ||
      !cadre.trim() ||
      typeof orgNm !== 'string' ||
      !orgNm.trim() ||
      typeof userType !== 'string' ||
      !userType.trim() ||
      typeof lctnType !== 'string' ||
      !lctnType.trim()
    ) {
      throw new HttpErrors.BadRequest(
        'cadre, orgNm, userType and location are required.',
      );
    }

    let sql: string;

    if (lctnType === 'RB' && userType !== 'E') {
      sql = `
        SELECT
          a.post_code, a.post_code_disp, a.post_desig,
          a.post_full_desc, a.post_grade, a.post_cader,
          a.post_duration, a.wc_currency, a.org_type,
          a.org_unit, a.org_nm, a.stream, a.location,
          a.mob, a.phone, a.fax, a.rly_ph, a.email_id,
          a.room_no, a.remarks, a.enbl_flag
        FROM (
          SELECT *
          FROM ircms.gen_post_m a
          JOIN ircms.emp_grade_m b
            ON a.post_grade = b.grade_id
          WHERE post_cader = $1
            AND a.org_nm = $2
        ) a
        LEFT JOIN ircms.emp_posting c
          ON c.post_code = a.post_code
          AND c.posting_status IN ('C', 'CP')
        ORDER BY grd_lvl, 5, 7, 2, 3
      `;
    } else {
      sql = `
        SELECT
          a.post_code, a.post_code_disp, a.post_desig,
          a.post_full_desc, a.post_grade, a.post_cader,
          a.post_duration, a.wc_currency, a.org_type,
          a.org_unit, a.org_nm, a.stream, a.location,
          a.mob, a.phone, a.fax, a.rly_ph, a.email_id,
          a.room_no, a.remarks, a.enbl_flag
        FROM (
          SELECT *
          FROM ircms.gen_post_m a
          JOIN ircms.emp_grade_m b
            ON a.post_grade = b.grade_id
          JOIN ircms.gen_lctn_type_m c
            ON a.org_type = c.lctn_type
          WHERE post_cader = $1
            AND a.org_nm = $2
        ) a
        LEFT JOIN ircms.emp_posting c
          ON c.post_code = a.post_code
          AND c.posting_status IN ('C', 'CP')
        ORDER BY grd_lvl, 5, 7, 2, 3
      `;
    }

    const rows = await this.dataSource.execute(sql, [cadre, orgNm]);

    return [rows as unknown[]];
  }

  @post('/updateEmpPostingCustom')
  async updateEmpPostingCustom(): Promise<void> {
    const body = this.request.body as {
      empNo?: unknown;
      postCode?: unknown;
      fromDt?: unknown;
      toDt?: unknown;
      postingStatus?: unknown;
      empPostingCounter?: unknown;
      postHolderCounter?: unknown;
      postFullDesc?: unknown;
      orgNm?: unknown;
      orgUnit?: unknown;
      location?: unknown;
      remarks?: unknown;
    };

    const {
      empNo, postCode, fromDt, toDt, postingStatus,
      empPostingCounter, postHolderCounter, postFullDesc,
      orgNm, orgUnit, location, remarks,
    } = body;

    const isDate = (value: unknown): boolean =>
      typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) &&
      !Number.isNaN(Date.parse(value));

    if (
      typeof empNo !== 'string' || !empNo.trim() ||
      typeof postCode !== 'string' || !postCode.trim() ||
      !isDate(fromDt) ||
      (toDt !== undefined && !isDate(toDt)) ||
      (postingStatus !== undefined && typeof postingStatus !== 'string') ||
      (empPostingCounter !== undefined &&
        (typeof empPostingCounter !== 'number' ||
          !Number.isFinite(empPostingCounter))) ||
      (postHolderCounter !== undefined &&
        (typeof postHolderCounter !== 'number' ||
          !Number.isFinite(postHolderCounter))) ||
      (postFullDesc !== undefined && typeof postFullDesc !== 'string') ||
      (orgNm !== undefined && typeof orgNm !== 'string') ||
      (orgUnit !== undefined && typeof orgUnit !== 'string') ||
      (location !== undefined && typeof location !== 'string') ||
      (remarks !== undefined && typeof remarks !== 'string')
    ) {
      throw new HttpErrors.BadRequest(
        'Invalid employee posting update parameters.',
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

    const where = {
      empNo,
      postCode,
      fromDt: fromDt as string,
    };

    const updateData: Record<string, unknown> = {
      userId: user.userid,
      dateStamp: new Date(),
    };

    if (toDt !== undefined) updateData.toDt = toDt;
    if (postingStatus !== undefined) updateData.postingStatus = postingStatus;
    if (empPostingCounter !== undefined) {
      updateData.empPostingCounter = empPostingCounter;
    }
    if (postHolderCounter !== undefined) {
      updateData.postHolderCounter = postHolderCounter;
    }
    if (postFullDesc !== undefined) updateData.postFullDesc = postFullDesc;
    if (orgNm !== undefined) updateData.orgNm = orgNm;
    if (orgUnit !== undefined) updateData.orgUnit = orgUnit;
    if (location !== undefined) updateData.location = location;
    if (remarks !== undefined) updateData.remarks = remarks;

    const transaction = await this.dataSource.beginTransaction({
      isolationLevel: IsolationLevel.READ_COMMITTED,
    });

    try {
      const existing = await this.empPostingRepository.find(
        {where},
        {transaction},
      );

      if (existing.length === 0) {
        await transaction.rollback();

        this.sendLegacyBadRequest(
          'message_2013',
          'Emp no./trng name/from Date does not match with any record',
        );
        return;
      }

      await this.empPostingRepository.updateAll(
        updateData,
        where,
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

  @get('/getSkillCategoryWithSkills')
  async getSkillCategoryWithSkills(): Promise<unknown> {
    return this.executeFunctionScalar(
      'SELECT ircms.get_skill_category_with_skills()',
      'get_skill_category_with_skills',
    );
  }

  @get('/getIrsmeDashboard')
  async getIrsmeDashboard(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_dashboard($1)',
      'get_irsme_dashboard',
      [cadre],
    );
  }

  @get('/getIrsmeOfficerList')
  async getIrsmeOfficerList(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_officer_list($1)',
      'get_irsme_officer_list',
      [cadre],
    );
  }

  @get('/getGroupAOfficerList')
  async getGroupAOfficerList(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_group_a_officer_list($1)',
      'get_group_a_officer_list',
      [cadre],
    );
  }

  @get('/getGroupBOfficerList')
  async getGroupBOfficerList(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_group_b_officer_list($1)',
      'get_group_b_officer_list',
      [cadre],
    );
  }

  @get('/getIrsmeVacantPostDetails')
  async getIrsmeVacantPostDetails(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_vacant_post_details($1)',
      'get_irsme_vacant_post_details',
      [cadre],
    );
  }

  @get('/getIrsmeGroupASourceList')
  async getIrsmeGroupASourceList(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_group_a_source_list($1)',
      'get_irsme_group_a_source_list',
      [cadre],
    );
  }

  @get('/getIrsmeGroupASourceListByMode')
  async getIrsmeGroupASourceListByMode(
    @param.query.string('pSelMode') pSelMode: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pSelMode !== 'string' || !pSelMode.trim()) {
      throw new HttpErrors.BadRequest('pSelMode is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_group_a_source_list($1, $2)',
      'get_irsme_group_a_source_list',
      [cadre, pSelMode],
    );
  }

  @get('/getIrsmeWaitingForPosting')
  async getIrsmeWaitingForPosting(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_waiting_for_posting($1)',
      'get_irsme_waiting_for_posting',
      [cadre],
    );
  }

  @get('/getIrsmeToBeRelieved')
  async getIrsmeToBeRelieved(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_to_be_relieved($1)',
      'get_irsme_to_be_relieved',
      [cadre],
    );
  }

  @get('/getIrsmeOnDeputation')
  async getIrsmeOnDeputation(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_on_deputation($1)',
      'get_irsme_on_deputation',
      [cadre],
    );
  }

  @get('/getIrsmeVacantPosts')
  async getIrsmeVacantPosts(
    @param.query.string('cadre') queryCadre?: string,
    @param.query.string('pRailway') pRailway?: string,
    @param.query.string('pGrade') pGrade?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (
      (pRailway !== undefined && !pRailway.trim()) ||
      (pGrade !== undefined && !pGrade.trim())
    ) {
      throw new HttpErrors.BadRequest(
        'pRailway and pGrade must be non-empty strings when provided.',
      );
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_vacant_posts($1, $2, $3)',
      'get_irsme_vacant_posts',
      [cadre, pRailway ?? null, pGrade ?? null],
    );
  }

  @get('/getIrsmeRetirementDetails')
  async getIrsmeRetirementDetails(
    @param.query.string('pMonth') pMonth: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pMonth !== 'string' || !pMonth.trim()) {
      throw new HttpErrors.BadRequest('pMonth is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_retirement_details($1, $2)',
      'get_irsme_retirement_details',
      [cadre, pMonth],
    );
  }

  @get('/getIrsmeBirthdayDetails')
  async getIrsmeBirthdayDetails(
    @param.query.string('pType') pType: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pType !== 'string' || !pType.trim()) {
      throw new HttpErrors.BadRequest('pType is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_birthday_details($1, $2)',
      'get_irsme_birthday_details',
      [cadre, pType],
    );
  }

  @get('/getIrsmeNodalLoginActivity')
  async getIrsmeNodalLoginActivity(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_nodal_login_activity($1)',
      'get_irsme_nodal_login_activity',
      [cadre],
    );
  }

  @get('/getIrsmeLeaveTraining')
  async getIrsmeLeaveTraining(
    @param.query.string('pRailway') pRailway: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pRailway !== 'string' || !pRailway.trim()) {
      throw new HttpErrors.BadRequest('pRailway is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_leave_training($1, $2)',
      'get_irsme_leave_training',
      [cadre, pRailway],
    );
  }

  @get('/getIrsmeJsAsOfficers')
  async getIrsmeJsAsOfficers(
    @param.query.string('pRailway') pRailway: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pRailway !== 'string' || !pRailway.trim()) {
      throw new HttpErrors.BadRequest('pRailway is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_js_as_officers($1, $2)',
      'get_irsme_js_as_officers',
      [cadre, pRailway],
    );
  }

  @get('/getIrsmeOfficerOnDeputation')
  async getIrsmeOfficerOnDeputation(
    @param.query.string('pGrade') pGrade: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof pGrade !== 'string' || !pGrade.trim()) {
      throw new HttpErrors.BadRequest('pGrade is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_irsme_officer_on_deputation($1, $2)',
      'get_irsme_officer_on_deputation',
      [cadre, pGrade],
    );
  }

  @get('/getEmployeeSkillHomeDashboard')
  async getEmployeeSkillHomeDashboard(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    const rows = (await this.dataSource.execute(
      'SELECT * FROM ircms.get_employee_skill_home_dashboard($1)',
      [cadre],
    )) as Array<Record<string, unknown>>;

    return rows[0]
      ? rows[0].get_employee_skill_home_dashboard
      : {
          success: true,
          message: 'Employee skill home dashboard fetched successfully',
          data: {},
        };
  }

  @get('/getEmployeeSkillExperienceReport')
  async getEmployeeSkillExperienceReport(
    @param.query.string('skillId') skillId: string,
    @param.query.string('experienceLevelId') experienceLevelId?: string,
  ): Promise<unknown> {
    const rawRailways = this.request.query.railways;

    if (typeof skillId !== 'string' || !skillId.trim()) {
      throw new HttpErrors.BadRequest('skillId is required.');
    }

    const parsedSkillId = Number(skillId);
    if (!Number.isInteger(parsedSkillId)) {
      throw new HttpErrors.BadRequest('skillId must be an integer.');
    }

    let normalizedExperienceLevelId: number | null = null;
    if (
      experienceLevelId !== undefined &&
      experienceLevelId !== null &&
      experienceLevelId !== ''
    ) {
      const parsedExpLevelId = Number(experienceLevelId);
      if (!Number.isInteger(parsedExpLevelId)) {
        throw new HttpErrors.BadRequest(
          'experienceLevelId must be an integer.',
        );
      }
      normalizedExperienceLevelId = parsedExpLevelId;
    }

    let normalizedRailways: string[];
    if (
      rawRailways === undefined ||
      rawRailways === null ||
      rawRailways === ''
    ) {
      normalizedRailways = ['ANY'];
    } else if (typeof rawRailways === 'string') {
      normalizedRailways = rawRailways
        .split(',')
        .map(item => item.trim())
        .filter(item => item !== '');
    } else if (
      Array.isArray(rawRailways) &&
      rawRailways.every(item => typeof item === 'string')
    ) {
      normalizedRailways = rawRailways as string[];
    } else {
      throw new HttpErrors.BadRequest(
        'railways must be a string or an array of strings.',
      );
    }

    const rows = (await this.dataSource.execute(
      'SELECT * FROM ircms.get_employee_skill_experience_report($1, $2, $3)',
      [parsedSkillId, normalizedExperienceLevelId, normalizedRailways],
    )) as Array<Record<string, unknown>>;

    return rows[0]
      ? rows[0].get_employee_skill_experience_report
      : {
          success: true,
          message: 'Employee skill experience report fetched successfully',
          data: [],
        };
  }

  @get('/getLocationProfileDashboard')
  async getLocationProfileDashboard(
    @param.query.string('crntOrg') crntOrg: string,
  ): Promise<unknown> {
    if (typeof crntOrg !== 'string' || !crntOrg.trim()) {
      throw new HttpErrors.BadRequest('crntOrg is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_location_profile_dashboard($1)',
      'get_location_profile_dashboard',
      [crntOrg],
    );
  }

  @get('/getEmployeesBySkillExperience')
  async getEmployeesBySkillExperience(
    @param.query.string('experienceLevelId') experienceLevelId: string,
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    if (typeof experienceLevelId !== 'string' || !experienceLevelId.trim()) {
      throw new HttpErrors.BadRequest('experienceLevelId is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_employees_by_skill_experience($1, $2)',
      'get_employees_by_skill_experience',
      [experienceLevelId, cadre],
    );
  }

  @get('/getSkillWiseEmployeeList')
  async getSkillWiseEmployeeList(
    @param.query.string('cadre') queryCadre?: string,
    @param.query.string('skillId') skillId?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_skill_wise_employee_list($1, $2)',
      'get_skill_wise_employee_list',
      [cadre, skillId ?? null],
    );
  }

  @get('/getEmployeeProfilePending')
  async getEmployeeProfilePending(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_employee_profile_pending($1)',
      'get_employee_profile_pending',
      [cadre],
    );
  }

  @get('/getEmployeeProfileCompleted')
  async getEmployeeProfileCompleted(
    @param.query.string('cadre') queryCadre?: string,
  ): Promise<unknown> {
    const cadre = this.resolveCadre(queryCadre);

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_employee_profile_completed($1)',
      'get_employee_profile_completed',
      [cadre],
    );
  }

  @get('/getEmployeeSkillPosting')
  async getEmployeeSkillPosting(
    @param.query.string('empId') empId: string,
  ): Promise<unknown> {
    if (typeof empId !== 'string' || !empId.trim()) {
      throw new HttpErrors.BadRequest('empId is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_employee_skill_posting($1)',
      'get_employee_skill_posting',
      [empId],
    );
  }

  @get('/getCategoryWiseSkillEmployeeList')
  async getCategoryWiseSkillEmployeeList(
    @param.query.string('categoryId') categoryId: string,
  ): Promise<unknown> {
    if (typeof categoryId !== 'string' || !categoryId.trim()) {
      throw new HttpErrors.BadRequest('categoryId is required.');
    }

    return this.executeFunctionScalar(
      'SELECT * FROM ircms.get_category_wise_skill_employee_list($1)',
      'get_category_wise_skill_employee_list',
      [categoryId],
    );
  }

}
