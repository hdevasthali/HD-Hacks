import { PermissionSchema } from '@opengov/bedrock';

// We use the PLATFORM domain as an example, because most engineers trying this
// example project will have these permissions.
// See https://github.com/OpenGov/ace-service/blob/main/policies/claims/platform-user.yaml
export const PLATFORM_CLAIM_DOMAIN = 'PLATFORM';
export const makePlatformPermission = (key: string) =>
  PermissionSchema.make(`${PLATFORM_CLAIM_DOMAIN}_${key}`);

export const BudgetPermissions = {
  Read: makePlatformPermission('BUDGET_READ'),
  Create: makePlatformPermission('BUDGET_CREATE'),
  Update: makePlatformPermission('BUDGET_UPDATE'),
  Delete: makePlatformPermission('BUDGET_DELETE'),
  Submit: makePlatformPermission('BUDGET_SUBMIT'),
};

export const LineItemPermissions = {
  Read: makePlatformPermission('LINE_ITEM_READ'),
  Create: makePlatformPermission('LINE_ITEM_CREATE'),
  Update: makePlatformPermission('LINE_ITEM_UPDATE'),
  Delete: makePlatformPermission('LINE_ITEM_DELETE'),
  Submit: makePlatformPermission('LINE_ITEM_SUBMIT'),
};

export const ApprovalPermissions = {
  Read: makePlatformPermission('APPROVAL_READ'),
  Create: makePlatformPermission('APPROVAL_CREATE'),
  Update: makePlatformPermission('APPROVAL_UPDATE'),
  Approve: makePlatformPermission('APPROVAL_APPROVE'),
  Reject: makePlatformPermission('APPROVAL_REJECT'),
};

export const PositionPermissions = {
  Read: makePlatformPermission('POSITION_READ'),
  Create: makePlatformPermission('POSITION_CREATE'),
  Update: makePlatformPermission('POSITION_UPDATE'),
  Delete: makePlatformPermission('POSITION_DELETE'),
};
