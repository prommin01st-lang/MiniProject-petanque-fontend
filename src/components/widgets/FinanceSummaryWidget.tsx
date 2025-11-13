'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import { Card, CardContent, Typography, CircularProgress, Alert } from '@mui/material'
import Grid from '@mui/material/Grid2' // 👈 ใช้ Grid2
import Box from '@mui/material/Box'

// Component & Hook Imports
import RoleGuard from '@/components/RoleGuard'
import { toast } from 'react-toastify'

// Type Imports
import type { FinanceSummary } from '@/types/financeType' // 👈 ต้องมั่นใจว่า Type นี้ถูก Import

// 1. ✍️ [Component ย่อย] (การ์ดสรุปผลรายตัว)
const SummaryStatCard = ({ title, amount, color = 'text.primary' }: { title: string, amount: number, color?: string }) => (
  <Card sx={{ height: '100%' }}> {/* 👈 บังคับความสูง 100% เพื่อให้ UI สวยงาม */}
    <CardContent>
      <Typography variant='body2' color='text.secondary'>{title}</Typography>
      <Typography variant='h5' sx={{ color }}>
        {amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
      </Typography>
    </CardContent>
  </Card>
)

const FinanceSummaryWidgetContent = () => {
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // 2. ✍️ [Fetch Logic] ดึงข้อมูลสรุปยอด
  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/finance/summary'); // 👈 เรียก Next.js API Route
        if (response.ok) {
          setSummary(await response.json());
        } else {
          toast.error('Failed to load finance summary.');
        }
      } catch (error) {
        toast.error('Network error loading summary.');
      }
      setLoading(false);
    };
    fetchSummary();
  }, []);

  if (loading) {
    return <Typography>Loading finance summary...</Typography>;
  }

  if (!summary) {
    return <Alert severity="warning">Could not load finance data.</Alert>;
  }

  // 3. ✍️ [Render]
  return (
    <Grid container columns={12} spacing={6}>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryStatCard
          title="Total Income"
          amount={summary.totalIncome}
          color="success.main"
        />
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryStatCard
          title="Total Expense"
          amount={summary.totalExpense}
          color="error.main"
        />
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryStatCard
          title="Balance"
          amount={summary.balance}
          color="primary.main"
        />
      </Grid>
    </Grid>
  );
}

// 4. ✍️ [Export] หุ้มด้วย RoleGuard
const ProtectedFinanceSummary = () => (
  <RoleGuard allowedRoles={['Admin', 'User']}>
    <FinanceSummaryWidgetContent />
  </RoleGuard>
)

export default ProtectedFinanceSummary
