'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation' // 👈 [เพิ่ม] Import useParams

// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress' // 👈 [เพิ่ม]
import Typography from '@mui/material/Typography'

// Component Imports
import RoleGuard from '@/components/RoleGuard'
import { toast } from 'react-toastify'

// 1. ✍️ [เพิ่ม] Import Markdown Editor (และ CSS)
import dynamic from 'next/dynamic'
import 'react-markdown-editor-lite/lib/index.css';
const MdEditor = dynamic(() => import('react-markdown-editor-lite'), {
  ssr: false,
});
import ReactMarkdown from 'react-markdown'

// 2. ✍️ [เพิ่ม] Import Type (ถ้าคุณย้ายไปไฟล์แยก)
type Article = {
  id: number;
  title: string;
  content: string;
  publishedAt: string | null;
  author: {
    username: string;
  };
}

const EditArticlePage = () => {
  // Hooks
  const router = useRouter()
  const params = useParams() // 👈 [เพิ่ม] Hook สำหรับดึง ID
  const articleId = params.id as string // 👈 (เช่น '2')

  // States
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true) // 👈 State สำหรับ "โหลดหน้า"

  // 3. ✍️ [Fetch] ดึงข้อมูลบทความเดิม (GET)
  useEffect(() => {
    if (!articleId) return // (ป้องกันการรันตอน build)

    const fetchArticle = async () => {
      setPageLoading(true)
      try {
        // (เรียก API "ตัวกลาง" (Public) ที่เราสร้างไว้)
        const response = await fetch(`/api/articles/${articleId}`)
        if (response.ok) {
          const data: Article = await response.json()
          // 4. ✍️ [Set Data] เติมข้อมูลลงใน Form
          setTitle(data.title)
          setContent(data.content)
          setIsPublished(!!data.publishedAt) // (ถ้ามีวันที่ = true)
        } else {
          toast.error('Failed to load article data.')
          router.push('/admin/articles') // (ถ้าหาไม่เจอ ให้เด้งกลับ)
        }
      } catch (error) {
        toast.error('Network error.')
      }
      setPageLoading(false)
    }

    fetchArticle()
  }, [articleId, router]) // 👈 ทำงานเมื่อ ID เปลี่ยน

  // 5. ✍️ [Logic] เมื่อเนื้อหาใน Editor เปลี่ยน
  const handleEditorChange = ({ text }: { text: string }) => {
    setContent(text);
  }

  // 6. ✍️ [Logic] เมื่อกด Submit (อัปเดต)
  const handleSubmit = async () => {
    if (!title) {
      toast.error('Title is required.')
      return
    }

    setLoading(true)
    try {
      // (เรียก API "ตัวกลาง" (Admin) - ใช้ PUT)
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        method: 'PUT', // 👈 [แก้ไข]
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title,
          content: content,
          isPublished: isPublished
        })
      })

      if (response.ok) {
        toast.success('Article updated successfully!')
        router.push('/admin/articles') // 👈 กลับไปหน้าตาราง
      } else {
        toast.error('Failed to update article.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setLoading(false)
  }

  // 7. ✍️ [Render] (แสดง Loading)
  if (pageLoading) {
    return (
      <RoleGuard allowedRoles={['Admin']}>
        <div className='flex justify-center items-center h-full'>
          <CircularProgress />
          <Typography className='ml-4'>Loading Article...</Typography>
        </div>
      </RoleGuard>
    )
  }

  return (
    <RoleGuard allowedRoles={['Admin']}>
      <Grid container columns={12} spacing={6} className='p-6'>

        {/* --- 1. ส่วนหัวและปุ่ม --- */}
        <Grid size={12} className='flex justify-between items-center'>
          <Typography variant='h4'>Edit Article</Typography>
          <Button
            variant='contained'
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Saving..." : (isPublished ? "Update & Publish" : "Update Draft")}
          </Button>
        </Grid>

        {/* --- 2. ส่วนกรอกข้อมูล --- */}
        <Grid size={12}>
          <Card>
            <CardContent className='flex flex-col gap-4'>
              <TextField
                fullWidth
                label="Article Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <MdEditor
                style={{ height: '500px' }}
                value={content}
                onChange={handleEditorChange}
                renderHTML={text => <ReactMarkdown>{text}</ReactMarkdown>}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                }
                label="Publish this article"
              />

            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </RoleGuard>
  )
}

export default EditArticlePage
