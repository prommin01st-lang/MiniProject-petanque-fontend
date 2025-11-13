'use client'

// React Imports
import { useState, useEffect, FormEvent, useCallback } from 'react'


// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel' // ✍️ [เพิ่ม] Import SelectChangeEvent
import Select, { SelectChangeEvent } from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'

// Component Imports
import RoleGuard from '@/components/RoleGuard'
import { toast } from 'react-toastify'

// Type Imports (✍️ [เพิ่ม] Import SelectChangeEvent)
import type { Transaction, FinanceSummary, PaginatedTransactions, FilterState } from '@/types/financeType'
import { Box, TablePagination } from '@mui/material';

import { format, sub } from 'date-fns'; // 👈 [ต้องมี] สำหรับจัดการรูปแบบวันที่

// 1. ✍️ [Component ย่อย] (การ์ดสรุปยอด)
const SummaryCard = ({ title, amount, color = 'text.primary' }: { title: string, amount: number, color?: string }) => (
  <Card>
    <CardContent>
      <Typography variant='body2' color='text.secondary'>{title}</Typography>
      <Typography variant='h5' sx={{ color }}>
        {amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
      </Typography>
    </CardContent>
  </Card>
)

// 2. 🏛️ [Component หลัก] (หน้า Page)
const FinancePage = () => {
  // States
  const [summary, setSummary] = useState<FinanceSummary | null>(null)
  const [paginatedTransactions, setPaginatedTransactions] = useState<PaginatedTransactions>({
    items: [],
    totalCount: 0,
    pageNumber: 1,
    pageSize: 10,
  })
  const [filters, setFilters] = useState<FilterState>({
    type: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  })
  const [loading, setLoading] = useState(true)

  const [page, setPage] = useState(0) // 👈 [เพิ่ม] (MUI Pagination เริ่มที่ 0)
  const [rowsPerPage, setRowsPerPage] = useState(10) // 👈 [เพิ่ม]

  // States (สำหรับ Form)
  const [newTitle, setNewTitle] = useState("")
  const [newAmount, setNewAmount] = useState<number | string>("")
  const [newType, setNewType] = useState<'Income' | 'Expense'>("Expense")
  const [posting, setPosting] = useState(false)

  // 3. ✍️ [Fetch] (ดึงข้อมูล 2 ส่วนพร้อมกัน)
  const fetchData = useCallback(async () => { // 👈 1. [FIX] ใช้ useCallback
    setLoading(true)
    try {
      // ✍️ [NEW LOGIC] สร้าง Query String พร้อม Filters
      const query = new URLSearchParams({
        pageNumber: String(page + 1),
        pageSize: String(rowsPerPage),
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.startDate ? { startDate: filters.startDate } : {}),
        ...(filters.endDate ? { endDate: filters.endDate } : {}),
      });
      // (ดึง Summary)
      const summaryRes = await fetch('/api/finance/summary')
      if (summaryRes.ok) setSummary(await summaryRes.json())
      else toast.error('Failed to load summary.')

      // (ดึง History)
      // 2. ✍️ [FIX] ส่ง Query String ที่รวม Filter แล้ว
      const transactionsRes = await fetch(`/api/finance?${query.toString()}`);
      if (transactionsRes.ok) {
        setPaginatedTransactions(await transactionsRes.json())
      } else {
        toast.error('Failed to load transactions.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setLoading(false)
  }, [page, rowsPerPage, filters]);

  // 4. ✍️ [useEffect] (ดึงข้อมูลตอนโหลด)
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ✍️ [FIX] ปรับ Type ของ event ให้รองรับทั้ง TextField (ChangeEvent) และ Select (SelectChangeEvent)
  // โดย SelectChangeEvent จะมี property ที่จำเป็นครบถ้วน
  const handleFilterChange = (event: React.ChangeEvent<{ name?: string; value: unknown }> | SelectChangeEvent<string>) => {
    const { name, value } = event.target as { name: string; value: string };
    setFilters(prevFilters => ({
      ...prevFilters,
      [name]: value,
    }));
    // 💡 สำคัญ: รีเซ็ตหน้ากลับไปที่ 1 (index 0) เมื่อมีการเปลี่ยน Filter
    setPage(0);
  };

  // 5. ✍️ [Handler] (สร้างรายการใหม่)
  const handleAddTransaction = async (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newAmount || +newAmount <= 0) {
      toast.error('Please enter a valid title and amount.')
      return
    }

    setPosting(true)
    try {
      const response = await fetch('/api/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          amount: +newAmount, // (แปลง string เป็น number)
          type: newType
        })
      })

      if (response.ok) {
        toast.success('Transaction added!')
        // (ล้าง Form)
        setNewTitle("")
        setNewAmount("")
        // (โหลดข้อมูลใหม่ทั้งหมด)
        await fetchData()
      } else {
        toast.error('Failed to add transaction.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setPosting(false)
  }

  // 6. ✍️ [Handler] (เปลี่ยนหน้า)
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  // 7. ✍️ [Handler] (เปลี่ยนจำนวนรายการต่อหน้า)
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value) // 👈 (แปลงเป็น number)
    setPage(0) // 👈 (กลับไปหน้าแรกเมื่อเปลี่ยน rowsPerPage)
  }

  // 6. ✍️ [Render]
  return (
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <Grid container columns={12} spacing={6} className='p-6'>

        {/* --- 1. ส่วนหัว --- */}
        <Grid size={12}>
          <Typography variant='h4'>Personal Finance Tracker</Typography>
        </Grid>

        {/* --- 2. ส่วนสรุปยอด (Summary Widgets) --- */}
        {loading ? (
          <Grid size={12}><CircularProgress /></Grid>
        ) : (
          <>
            <Grid size={{ xs: 12, md: 4 }}>
              <SummaryCard
                title="Total Income"
                amount={summary?.totalIncome || 0}
                color="success.main"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <SummaryCard
                title="Total Expense"
                amount={summary?.totalExpense || 0}
                color="error.main"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <SummaryCard
                title="Balance"
                amount={summary?.balance || 0}
                color="primary.main"
              />
            </Grid>
          </>
        )}

        {/* --- 3. ส่วน Form เพิ่มรายการ --- */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardHeader title="Add New Transaction" />
            <CardContent>
              <Box component="form" onSubmit={handleAddTransaction} className='flex flex-col gap-4'>
                <TextField
                  label="Title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
                <TextField
                  label="Amount"
                  type="number"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  required
                />
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={newType}
                    label="Type"
                    onChange={(e) => setNewType(e.target.value as 'Income' | 'Expense')}
                  >
                    <MenuItem value="Expense">Expense</MenuItem>
                    <MenuItem value="Income">Income</MenuItem>
                  </Select>
                </FormControl>
                <Button type="submit" variant="contained" disabled={posting}>
                  {posting ? <CircularProgress size={24} /> : 'Add Transaction'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* --- 4. ส่วนตารางประวัติ --- */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardHeader title="Transaction History" />
            <CardContent>
              <Grid container spacing={6}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select
                      fullWidth
                      label="Type"
                      name="type"
                      value={filters.type}
                      onChange={handleFilterChange}
                    >
                      <MenuItem value=""><em>แสดงประเภททั้งหมด</em></MenuItem>
                      <MenuItem value="INCOME">รายรับ (Income)</MenuItem>
                      <MenuItem value="EXPENSE">รายจ่าย (Expense)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    label="ตั้งแต่วันที่ (Start Date)"
                    type="date"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    label="ถึงวันที่ (End Date)"
                    type="date"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleFilterChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </CardContent>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={4} align="center">Loading...</TableCell></TableRow>
                  ) : (
                    paginatedTransactions.items.map((t: Transaction) => (
                      <TableRow key={t.id} hover>
                        <TableCell>{t.title}</TableCell>
                        <TableCell>
                          <Typography color={t.type === 'Income' ? 'success.main' : 'error.main'}>
                            {t.type}
                          </Typography>
                        </TableCell>
                        <TableCell>{new Date(t.date).toLocaleDateString()}</TableCell>
                        <TableCell align="right">
                          {t.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              labelRowsPerPage="Rows per page:"
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={paginatedTransactions.totalCount} // 👈 (ใช้ TotalCount จาก API)
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Card>
        </Grid>

      </Grid>
    </RoleGuard>
  )
}

export default FinancePage
