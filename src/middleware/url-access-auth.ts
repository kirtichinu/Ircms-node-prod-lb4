const RAILWAY_BOARD_ONLY = new Set([
  '/api/ReportProcesses/addEmpAwardDetails',
  '/api/ReportProcesses/editAddFamilyConstraints',
  '/api/ReportProcesses/addEducationalQualificationsDetails',
  '/api/ReportProcesses/editEducationalQualificationsDetails',
  '/api/ReportProcesses/addEmpTrainingInfo',
  '/api/functionalityProcesses/createNewUser',
  '/api/GenLctnMs/dashboardData',
  '/api/ReportProcesses/editEmpAwardDetails',
  '/api/functionalityProcesses/createAndUpdateEmpPrefM',
  '/api/ReportProcesses/employeeList',
  '/api/ReportProcesses/employeeLocPrefList',
  '/api/ReportProcesses/employeeGradeJoiningList',
  '/api/ReportProcesses/postContactDetails',
  '/api/ReportProcesses/irPostingOrder',
  '/api/ReportProcesses/intraPostingOrder',
  '/api/ReportProcesses/empJoiningRecent',
  '/api/ReportProcesses/empRelievingRecent',
  '/api/ReportProcesses/postGroup',
  '/api/ReportProcesses/employeeWorkingForYears',
  '/api/ReportProcesses/exPostedEmployee',
  '/api/ReportProcesses/cancelationOrder',
  '/api/ReportProcesses/relievingOrder',
  '/api/ReportProcesses/employeeListIr',
  '/api/ReportProcesses/editPostingHistory',
  '/api/ReportProcesses/postingEntryFor_PP_PLL_PLT',
  '/api/ReportProcesses/previousDeputationPostingEntry',
  '/api/ReportProcesses/nextPosting',
  '/api/ReportProcesses/onLongLeave',
  '/api/ReportProcesses/onLongTraining',
  '/api/ReportProcesses/getBdayListOfEmp',
  '/api/ReportProcesses/officialContactDirectory',
  '/api/ReportProcesses/officersBatchWise',
  '/api/ReportProcesses/employeeSeniorityList',
  '/api/functionalityProcesses/genEmpMasterUpdate',
  '/api/functionalityProcesses/updateGenPostMForPostMaster',
  '/api/ReportProcesses/empPostingInRlyCumm',
  '/api/ReportProcesses/empPostingOnLocationCumm',
  '/api/functionalityProcesses/employeesToBePostedEndOfService',
  '/api/functionalityProcesses/createNewPost',
  '/api/ReportProcesses/organizationWisePostingLocationList',
  '/api/ReportProcesses/employeesToBePosted',
  '/api/ReportProcesses/organizationWisePostingNew',
  '/api/functionalityProcesses/pendingRelievingAndCancelationOrder',
]);

const RAILWAY_BOARD_AND_HQ = new Set([
  '/api/ReportProcesses/employeePromotionList',
  '/api/functionalityProcesses/employeesToBePostedEndOfService',
  '/api/ReportProcesses/nextPosting',
  '/api/ReportProcesses/relievingOrder',
  '/api/ReportProcesses/exCadreOfficers',
  '/api/ReportProcesses/organizationWisePosting',
  '/api/ReportProcesses/cadrePosition',
  '/api/ReportProcesses/cadreSummary',
  '/api/ReportProcesses/employeeAwaitedPostingList',
  '/api/ReportProcesses/vacantPostList',
  '/api/ReportProcesses/employeeDepLeaveTrngList',
  '/api/ReportProcesses/employeeWorkingOnLocation',
  '/api/ReportProcesses/employeeRetiredList',
  '/api/ReportProcesses/employeeListCrntOrg',
  '/api/ReportProcesses/pendingJoining',
  '/api/ReportProcesses/pendingRelievingOrder',
  '/api/ReportProcesses/employeesToBePosted',
  '/api/ReportProcesses/organizationWisePostingNew',
  '/api/ReportProcesses/employeeList',
  '/api/ReportProcesses/organizationWisePostingLocationList',
  '/api/ReportProcesses/postMasterList',
]);

export interface AuthorizationPayload {
  userType: string;
  location: string;
}

export function checkUrlAccess(
  requestPath: string,
  token: AuthorizationPayload,
): boolean {
  // Ignore query parameters when matching the legacy URL rules.
  const path = requestPath.split('?')[0].replace(/\/+$/, '') || '/';

  // LB3 used /api/... paths. LB4 controller paths may omit /api.
  const legacyPath = path.startsWith('/api/')
    ? path
    : `/api${path === '/' ? '' : path}`;

  // Apply the second rule first because it overrides the first
  // for endpoints that appear in both legacy lists.
  if (RAILWAY_BOARD_AND_HQ.has(legacyPath)) {
    return (
      token.userType === 'E' ||
      token.userType === 'U' ||
      (['A', 'S'].includes(token.userType) && token.location === 'RB')
    );
  }

  if (RAILWAY_BOARD_ONLY.has(legacyPath)) {
    return ['A', 'S', 'E'].includes(token.userType) && token.location === 'RB';
  }

  // Preserve the legacy helper's default for paths outside these lists.
  return true;
}
