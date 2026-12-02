import {posix as posixPath} from 'path';

const RAILWAY_BOARD_ONLY = [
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
];

const RAILWAY_BOARD_AND_HQ = [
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
];

/**
 * Expand legacy `/api/<Model>/<method>` rules so they also match the root-mounted
 * LB4 controller paths without changing any frontend-facing URLs.
 */
function buildMatchedPathSet(legacyPaths: readonly string[]): Set<string> {
  const expanded = new Set<string>();

  for (const rawPath of legacyPaths) {
    const normalized = rawPath.toLowerCase();
    expanded.add(normalized);

    if (normalized.startsWith('/api/')) {
      const withoutApi = normalized.slice(4);
      expanded.add(withoutApi);

      if (
        withoutApi.startsWith('/reportprocesses/') ||
        withoutApi.startsWith('/functionalityprocesses/')
      ) {
        const leaf = `/${withoutApi.split('/').pop() ?? ''}`;
        expanded.add(leaf);
        expanded.add(`/api${leaf}`);
      }
    }
  }

  return expanded;
}

const RAILWAY_BOARD_ONLY_PATHS = buildMatchedPathSet(RAILWAY_BOARD_ONLY);
const RAILWAY_BOARD_AND_HQ_PATHS = buildMatchedPathSet(RAILWAY_BOARD_AND_HQ);

function normalizeRequestPath(requestPath: string): string {
  const withoutQuery = requestPath.split('?')[0];
  let decoded = withoutQuery;

  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    // Keep raw path when percent-encoding is malformed; fall through to normalization.
  }

  const collapsed = decoded.replace(/\\/g, '/').replace(/\/+/g, '/');
  const resolved = posixPath.normalize(collapsed.startsWith('/') ? collapsed : `/${collapsed}`);
  const trimmed = resolved.replace(/\/+$/, '') || '/';

  return trimmed.toLowerCase();
}

export interface AuthorizationPayload {
  userType: string;
  location: string;
}

export function checkUrlAccess(
  requestPath: string,
  token: AuthorizationPayload,
): boolean {
  const normalizedPath = normalizeRequestPath(requestPath);

  // Apply the second rule first because it overrides the first
  // for endpoints that appear in both legacy lists.
  if (RAILWAY_BOARD_AND_HQ_PATHS.has(normalizedPath)) {
    return (
      token.userType === 'E' ||
      token.userType === 'U' ||
      (['A', 'S'].includes(token.userType) && token.location === 'RB')
    );
  }

  if (RAILWAY_BOARD_ONLY_PATHS.has(normalizedPath)) {
    return ['A', 'S', 'E'].includes(token.userType) && token.location === 'RB';
  }

  // Preserve the legacy helper's default for paths outside these lists.
  return true;
}
