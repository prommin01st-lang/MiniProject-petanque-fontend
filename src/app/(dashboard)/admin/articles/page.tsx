'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation' // 👈 [เพิ่ม] Import useRouter

// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import TableContainer from '@mui/material/TableContainer'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

// Component Imports
import RoleGuard from '@/components/RoleGuard' // 👈 (ใช้ RoleGuard ป้องกัน)
import ConfirmationDialog from '@/components/Dialog/CustomConfirmDialog' // 👈 (ใช้ Dialog ที่เราสร้าง)
import { toast } from 'react-toastify'

// 1. ✍️ [Type] (นี่คือ Type "Article" ที่มาจาก .NET)
type Article = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  publishedAt: string | null; // 👈 (ถ้าเป็น null = ฉบับร่าง)
  authorUserId: string;
  author: { // 👈 (เรา Include Author มาด้วย)
    username: string;
  };
}

const ArticleManagementPage = () => {
  // Hooks
  const router = useRouter() // 👈 (สำหรับปุ่ม Create/Edit)

  // States
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  // States (สำหรับ Dialog ลบ)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)

  // 2. ✍️ [Fetch] ดึงบทความ "ทั้งหมด" (Admin)
  const fetchArticles = async () => {
    setLoading(true)
    try {
      // (เรียก API "ตัวกลาง" (Admin) ที่เราสร้างไว้)
      const response = await fetch('/api/admin/articles')
      if (response.ok) {
        setArticles(await response.json())
      } else {
        toast.error('Failed to load articles.')
      }
    } catch (error) {
      toast.error('Network error loading articles.')
    }
    setLoading(false)
  }

  // 3. ✍️ [useEffect] สั่งให้ดึงข้อมูลตอนโหลด
  useEffect(() => {
    fetchArticles()
  }, [])

  // 4. ✍️ [Handler] เปิด Dialog ลบ
  const handleDeleteClick = (article: Article) => {
    setSelectedArticle(article)
    setOpenDeleteDialog(true)
  }

  // 5. ✍️ [Handler] ยืนยันการลบ (เรียก API)
  const executeDelete = async () => {
    if (!selectedArticle) return

    try {
      const response = await fetch(`/api/admin/articles/${selectedArticle.id}`, {
        method: 'DELETE',
      })

      if (response.ok) { // (Backend ตอบ 204)
        toast.success(`Article "${selectedArticle.title}" deleted.`)
        fetchArticles() // 👈 ดึงข้อมูลใหม่
      } else {
        toast.error('Failed to delete article.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
  }

  // 6. ✍️ [Render]
  return (
    <RoleGuard allowedRoles={['Admin']}>
      <Grid container columns={12} spacing={6} className='p-6'>

        {/* --- 1. ส่วนหัวและปุ่มสร้าง --- */}
        <Grid size={12} className='flex justify-between items-center'>
          <Typography variant='h4'>Article Management</Typography>
          <Button
            variant='contained'
            onClick={() => router.push('/admin/articles/create')} // 👈 (ขั้นต่อไป)
          >
            <i className='bx bx-plus me-2' /> Create New Article
          </Button>
        </Grid>

        {/* --- 2. ตาราง --- */}
        <Grid size={12}>
          <Card>
            <CardHeader title="All Articles" />
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Author</TableCell>
                    <TableCell>Created At</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={5} align="center">Loading...</TableCell></TableRow>
                  ) : (
                    articles.map(article => (
                      <TableRow key={article.id} hover>
                        <TableCell>{article.title}</TableCell>
                        <TableCell>
                          {/* ✍️ (แสดงสถานะ) */}
                          {article.publishedAt ? (
                            <Chip label="Published" color="success" size="small" />
                          ) : (
                            <Chip label="Draft" color="warning" size="small" />
                          )}
                        </TableCell>
                        <TableCell>{article.author?.username || 'N/A'}</TableCell>
                        <TableCell>{new Date(article.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className='flex gap-2'>
                            <Button
                              size="small"
                              variant="outlined"
                              // (ขั้นต่อไป: สร้างหน้า Edit)
                              onClick={() => router.push(`/admin/articles/edit/${article.id}`)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="error"
                              onClick={() => handleDeleteClick(article)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

      </Grid>

      {/* --- 3. Dialog ยืนยันการลบ --- */}
      {selectedArticle && (
        <ConfirmationDialog
          open={openDeleteDialog}
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={executeDelete}
          title={`Delete "${selectedArticle.title}"?`}
          message="Are you sure you want to delete this article? This action cannot be undone."
          confirmText="Yes, Delete"
          iconClass='bx-trash'
          iconColor='error'
        />
      )}
    </RoleGuard>
  )
}

export default ArticleManagementPage
