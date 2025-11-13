'use client'

// React Imports
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'

// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'

// Component Imports
import RoleGuard from '@/components/RoleGuard'
import { toast } from 'react-toastify'

// 1. ✍️ [เพิ่ม] Import Markdown Editor (และ CSS)
import dynamic from 'next/dynamic'
import 'react-markdown-editor-lite/lib/index.css';
import { Typography } from '@mui/material';
import { HtmlType } from 'react-markdown-editor-lite/cjs/editor/preview';
// (เราใช้ dynamic import เพราะ Editor ทำงานฝั่ง Client เท่านั้น)
const MdEditor = dynamic(() => import('react-markdown-editor-lite'), {
  ssr: false,
});
// ✍️ (Optional: ถ้าคุณต้องการให้ Preview สวยงาม)
// import ReactMarkdown from 'react-markdown'

const CreateArticlePage = () => {
  // Hooks
  const router = useRouter()

  // States
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("") // 👈 (State สำหรับเก็บ Markdown)
  const [isPublished, setIsPublished] = useState(false)
  const [loading, setLoading] = useState(false)

  // 2. ✍️ [Logic] เมื่อเนื้อหาใน Editor เปลี่ยน
  const handleEditorChange = ({ text }: { text: string }) => {
    setContent(text);
  }

  // 3. ✍️ [Logic] เมื่อกด Submit
  const handleSubmit = async () => {
    if (!title) {
      toast.error('Title is required.')
      return
    }

    setLoading(true)
    try {
      // (เรียก API "ตัวกลาง" (Admin) ที่เราสร้างไว้)
      const response = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title,
          content: content,
          isPublished: isPublished
        })
      })

      if (response.ok) {
        toast.success('Article created successfully!')
        router.push('/admin/articles') // 👈 กลับไปหน้าตาราง
      } else {
        toast.error('Failed to create article.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setLoading(false)
  }

  // 4. ✍️ [Render]
  return (
    <RoleGuard allowedRoles={['Admin']}>
      <Grid container columns={12} spacing={6} className='p-6'>

        {/* --- 1. ส่วนหัวและปุ่ม --- */}
        <Grid size={12} className='flex justify-between items-center'>
          <Typography variant='h4'>Create New Article</Typography>
          <Button
            variant='contained'
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Saving..." : (isPublished ? "Publish Article" : "Save Draft")}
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

              {/* 5. ✍️ [เพิ่ม] Markdown Editor */}
              <MdEditor
                style={{ height: '500px' }}
                value={content}
                onChange={handleEditorChange} renderHTML={text => <ReactMarkdown>{text}</ReactMarkdown>}              // (Optional: ถ้าคุณต้องการ Preview ที่สมบูรณ์แบบ)
              // renderHTML={text => <ReactMarkdown>{text}</ReactMarkdown>}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                }
                label="Publish this article immediately"
              />

            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </RoleGuard>
  )
}

export default CreateArticlePage
