'use client'

// 1. [เพิ่ม] Imports
import { useState, useEffect } from 'react'
import {
  Card, CardHeader, TableContainer, Paper, Table, TableHead,
  TableRow, TableCell, TableBody, TablePagination
} from '@mui/material' // 👈 [เพิ่ม] TablePagination

import type { NotificationHistoryItem } from '@/types/NotificarionHistorytype'
import CollapsibleCard from './CollapesibleCard'

// 2. [Type] (อัปเดต) Type นี้ต้องตรงกับ PaginatedResultDto
type PaginatedHistory = {
  items: NotificationHistoryItem[]
  totalCount: number
  pageNumber: number
  pageSize: number
}

const NotificationHistory = () => {
  // 3. [แก้ไข] State
  const [data, setData] = useState<PaginatedHistory | null>(null) // 👈 เก็บข้อมูล Paginated
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0) // 👈 State หน้า (MUI เริ่มที่ 0)
  const [rowsPerPage, setRowsPerPage] = useState(5) // 👈 State จำนวนต่อหน้า

  // 4. [แก้ไข] Fetch Logic
  const fetchHistory = async (currentPage: number, currentSize: number) => {
    setLoading(true)
    try {
      // 5. ✍️ ส่ง pageNumber (DB เริ่มที่ 1) และ pageSize
      const response = await fetch(`/api/notifications/all?pageNumber=${currentPage + 1}&pageSize=${currentSize}`)

      if (response.ok) {
        setData(await response.json())
      }
    } catch (error) {
      console.error(error)
      setData(null) // (เคลียร์ข้อมูลถ้า Error)
    }
    setLoading(false)
  }

  // 6. [แก้ไข] useEffect (ให้ดึงข้อมูลเมื่อ page หรือ rowsPerPage เปลี่ยน)
  useEffect(() => {
    fetchHistory(page, rowsPerPage)
  }, [page, rowsPerPage]) // 👈 ทำงานใหม่เมื่อเปลี่ยนหน้า

  // 7. [เพิ่ม] Handlers สำหรับ Pagination
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage); // (MUI จะส่ง 0, 1, 2...)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // กลับไปหน้าแรก
  }

  // 8. [แก้ไข] Render
  return (
    <CollapsibleCard title="Notification History (All sent)">
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            {/* ... (TableRow/TableCell หัวตาราง - โค้ดเดิม) ... */}
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={3} align="center">Loading history...</TableCell></TableRow>
            ) : (
              data && data.items.map(item => ( // 👈 [แก้ไข] อ่านจาก data.items
                <TableRow key={item.id}>
                  <TableCell>{item.title}</TableCell>
                  <TableCell>{item.subtitle}</TableCell>
                  <TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 9. ✍️ [เพิ่ม] Pagination Component */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]} // 👈 ตัวเลือกจำนวนต่อหน้า
        component="div"
        count={data?.totalCount || 0} // 👈 จำนวนทั้งหมด (จาก API)
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

    </CollapsibleCard>
  )
}

export default NotificationHistory
