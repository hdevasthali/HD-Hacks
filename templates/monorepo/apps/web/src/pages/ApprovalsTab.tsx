import {
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Effect, Option } from 'effect';
import { useState } from 'react';

import type { EntitySlug } from '@opengov/bedrock';
import { Result } from '@opengov/components-result';
import {
  ApprovalLevel,
  ApprovalStatus,
  type ApprovalId,
  type BudgetId,
} from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { approvalKeys } from '../hooks/approval/approval.keys';

interface ApprovalsTabProps {
  budgetId: BudgetId;
  entitySlug: EntitySlug;
}

type ChipColor = 'default' | 'warning' | 'info' | 'success' | 'error' | 'primary' | 'secondary';

const APPROVAL_STATUS_COLOR: Record<string, ChipColor> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error',
  Returned: 'info',
};

const APPROVAL_LEVELS = [
  ApprovalLevel.Department,
  ApprovalLevel.Finance,
  ApprovalLevel.Executive,
] as const;

export function ApprovalsTab({ budgetId, entitySlug }: ApprovalsTabProps) {
  const queryClient = useQueryClient();
  const [rejectComments, setRejectComments] = useState('');

  const {
    data: approvals,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: approvalKeys.byBudget(budgetId),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.approval.findByBudgetId({
        path: { entitySlug, budgetId },
      });
    }),
  });

  const approveMutation = useEffectMutation({
    mutationKey: approvalKeys.approve,
    fn: (id: ApprovalId) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.approval.approve({ path: { entitySlug, id } });
      }),
  });

  const rejectMutation = useEffectMutation({
    mutationKey: approvalKeys.reject,
    fn: (params: { id: ApprovalId; comments: string | undefined }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.approval.reject({
          path: { entitySlug, id: params.id },
          payload: { comments: Option.fromNullable(params.comments) },
        });
      }),
  });

  const handleApprove = (id: ApprovalId) => {
    approveMutation.mutate(id, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: approvalKeys.byBudget(budgetId) });
      },
    });
  };

  const handleReject = (id: ApprovalId) => {
    rejectMutation.mutate(
      { id, comments: rejectComments || undefined },
      {
        onSuccess: () => {
          setRejectComments('');
          void queryClient.invalidateQueries({ queryKey: approvalKeys.byBudget(budgetId) });
        },
      },
    );
  };

  // Determine the status of each approval level based on actual records
  const getLevelStatus = (level: string): 'completed' | 'active' | 'pending' => {
    const levelApprovals = approvals?.filter((a) => a.level === level) ?? [];
    if (levelApprovals.some((a) => a.status === ApprovalStatus.Approved)) return 'completed';
    if (levelApprovals.some((a) => a.status === ApprovalStatus.Pending)) return 'active';
    return 'pending';
  };

  const getActiveStepIndex = (): number => {
    for (let i = 0; i < APPROVAL_LEVELS.length; i++) {
      const level = APPROVAL_LEVELS[i]!;
      const status = getLevelStatus(level);
      if (status === 'active') return i;
      if (status === 'pending') return i;
    }
    return APPROVAL_LEVELS.length;
  };

  const pendingApprovals = approvals?.filter((a) => a.status === ApprovalStatus.Pending) ?? [];
  const hasPendingActions = pendingApprovals.length > 0;

  if (error) {
    return (
      <Card sx={{ py: 4, px: 2 }}>
        <Result status="error" title="Error" subTitle="Failed to load approvals." />
      </Card>
    );
  }

  if (isLoading) {
    return <Typography color="text.secondary">Loading...</Typography>;
  }

  return (
    <Box>
      {/* Approval Chain Stepper */}
      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Approval Chain
        </Typography>
        <Stepper activeStep={getActiveStepIndex()} orientation="vertical">
          {APPROVAL_LEVELS.map((level) => {
            const status = getLevelStatus(level);
            return (
              <Step key={level} completed={status === 'completed'}>
                <StepLabel
                  error={
                    approvals?.some(
                      (a) => a.level === level && a.status === ApprovalStatus.Rejected,
                    ) ?? false
                  }
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body1">{level} Review</Typography>
                    {status === 'completed' && (
                      <Chip label="Approved" color="success" size="small" />
                    )}
                    {status === 'active' && (
                      <Chip label="Pending" color="warning" size="small" />
                    )}
                    {approvals?.some(
                      (a) => a.level === level && a.status === ApprovalStatus.Rejected,
                    ) && <Chip label="Rejected" color="error" size="small" />}
                  </Box>
                </StepLabel>
              </Step>
            );
          })}
        </Stepper>
      </Card>

      {/* Approval Records Table */}
      <Typography variant="h6" sx={{ mb: 2 }}>
        Approval Records
      </Typography>

      {!approvals?.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No approvals"
            subTitle="No approval records found for this budget."
          />
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Level</TableCell>
                <TableCell>Approver</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Comments</TableCell>
                <TableCell>Decided At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {approvals.map((approval) => (
                <TableRow key={approval.id}>
                  <TableCell>{approval.level}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{approval.approverId}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={approval.status}
                      color={APPROVAL_STATUS_COLOR[approval.status] ?? 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{approval.comments ?? '-'}</TableCell>
                  <TableCell>
                    {approval.decidedAt
                      ? new Date(approval.decidedAt as unknown as string).toLocaleString()
                      : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Action Buttons for Pending Approvals */}
      {hasPendingActions && (
        <Card sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Pending Actions
          </Typography>
          {pendingApprovals.map((approval) => (
            <Box key={approval.id} sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {approval.level} Review - Awaiting Decision
              </Typography>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <TextField
                  label="Rejection comments (optional)"
                  value={rejectComments}
                  onChange={(e) => setRejectComments(e.target.value)}
                  size="small"
                  multiline
                  rows={2}
                  sx={{ flex: 1 }}
                />
                <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => handleApprove(approval.id)}
                    disabled={approveMutation.isPending}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => handleReject(approval.id)}
                    disabled={rejectMutation.isPending}
                  >
                    Reject
                  </Button>
                </Stack>
              </Stack>
            </Box>
          ))}
        </Card>
      )}
    </Box>
  );
}
