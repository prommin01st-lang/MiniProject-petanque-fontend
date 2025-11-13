'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// MUI Imports
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions' // 👈 [เพิ่ม]
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// Component Imports
import RoleGuard from '@/components/RoleGuard'
import { useAuth } from '@/contexts/AuthContext' // 👈 (เผื่อใช้ดึง Author)

// 1. ✍️ [Type] (นี่คือ Type "Article" ที่มาจาก .NET)
type Article = {
  id: number;
  title: string;
  content: string; // (Markdown)
  createdAt: string;
  publishedAt: string | null;
  author: { // 👈 (เรา Include Author มาด้วย)
    username: string;
  };
}

const ArticleListPage = () => {
  // Hooks
  const router = useRouter()
  const { user } = useAuth()

  // States
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  // 2. ✍️ [Fetch] ดึงบทความ "Public"
  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true)
      try {
        // (เรียก API "ตัวกลาง" (Public) ที่เราสร้างไว้)
        const response = await fetch('/api/articles')
        if (response.ok) {
          setArticles(await response.json())
        } else {
          console.error('Failed to load articles.')
        }
      } catch (error) {
        console.error('Network error loading articles.')
      }
      setLoading(false)
    }

    fetchArticles()
  }, [])

  // 3. ✍️ [Render]
  return (
    // (อนุญาตให้ User ทุกคนที่ล็อกอินเข้าได้)
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <Grid container columns={12} spacing={6} className='p-6'>

        {/* --- 1. ส่วนหัว --- */}
        <Grid size={12}>
          <Typography variant='h4'>Articles & News</Typography>
        </Grid>

        {/* --- 2. ตาราง (Grid) แสดง Card --- */}
        {loading ? (
          <Grid size={12}><Typography>Loading articles...</Typography></Grid>
        ) : (
          articles.map(article => (
            <Grid key={article.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardHeader title={article.title} />
                <CardContent>
                  <Typography variant="body2" color="text.secondary">
                    {/* (แสดงตัวอย่างเนื้อหา 100 ตัวอักษร) */}
                    {article.content.substring(0, 100)}...
                  </Typography>
                </CardContent>
                <CardActions className='justify-between'>
                  <Typography variant="caption" color="text.disabled">
                    By: {article.author?.username || 'Admin'}
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => router.push(`/articles/${article.id}`)} // 👈 (ขั้นต่อไป)
                  >
                    Read More
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))
        )}

      </Grid>
    </RoleGuard>
  )
}

export default ArticleListPage
