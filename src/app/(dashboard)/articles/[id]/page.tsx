'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation' // 👈 [เพิ่ม] Import useParams

// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import CardHeader from '@mui/material/CardHeader'
import { toast } from 'react-toastify'


// Component Imports
import RoleGuard from '@/components/RoleGuard'
import { useAuth } from '@/contexts/AuthContext'

// 1. ✍️ [เพิ่ม] Import Markdown "Renderer" (ตัวอ่าน)
import ReactMarkdown from 'react-markdown'
import CommentSection from '@/components/articles/CommentSection';
// (ถ้าต้องการให้ Markdown สวยงามขึ้น อาจจะต้อง Import CSS ของ Markdown)
// import 'github-markdown-css' // (Optional: ถ้าติดตั้ง)

// 2. ✍️ [Type] (นี่คือ Type "Article" ที่มาจาก .NET)
type Article = {
  id: number;
  title: string;
  content: string; // (Markdown)
  createdAt: string;
  publishedAt: string | null;
  author: { // 👈 (เรา Include Author มาด้วย)
    username: string;
    role: string;
  };
}

type LikeStatus = {
  likeCount: number;
  isLikedByCurrentUser: boolean;
}

const ArticleViewPage = () => {
  // Hooks
  const router = useRouter()
  const params = useParams() // 👈 [เพิ่ม] Hook สำหรับดึง ID
  const articleId = params.id as string // 👈 (เช่น '1')
  const { isAuthenticated } = useAuth() // 👈 6. [เพิ่ม] ดึงสถานะล็อกอิน


  // States
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)

  const [likeStatus, setLikeStatus] = useState<LikeStatus>({
    likeCount: 0,
    isLikedByCurrentUser: false
  })

  const [likeLoading, setLikeLoading] = useState(false) // (กันการกดปุ่มรัว)

  // 3. ✍️ [Fetch] ดึงข้อมูลบทความเดียว (Public)
  useEffect(() => {
    if (!articleId) return

    const fetchArticleAndLikes = async () => {
      setLoading(true)
      try {
        // --- 1. ดึงบทความ ---
        const articleRes = await fetch(`/api/articles/${articleId}`)
        if (!articleRes.ok) {
          toast.error('Article not found or not published.')
          router.push('/articles')
          return
        }
        setArticle(await articleRes.json())

        // --- 2. ดึงสถานะ Like (API "ตัวกลาง" ที่เราสร้าง) ---
        const likeRes = await fetch(`/api/articles/${articleId}/like-status`)
        if (likeRes.ok) {
          setLikeStatus(await likeRes.json())
        }

      } catch (error) {
        toast.error('Network error.')
      }
      setLoading(false)
    }

    fetchArticleAndLikes()
  }, [articleId, router])

  // 9. ✍️ [เพิ่ม] Handler (ฟังก์ชันสำหรับกด Like/Unlike)
  const handleToggleLike = async () => {
    // 9.1 (เช็คว่าล็อกอินหรือยัง)
    if (!isAuthenticated) {
      toast.error('Please log in to like this article.')
      router.push('/login')
      return
    }

    setLikeLoading(true)
    try {
      // (เรียก API "ตัวกลาง" POST .../like)
      const response = await fetch(`/api/articles/${articleId}/like`, {
        method: 'POST',
      })

      if (response.ok) {
        const data: { isLiked: boolean } = await response.json()

        // 9.2 (อัปเดต UI ทันที)
        setLikeStatus(prevStatus => ({
          isLikedByCurrentUser: data.isLiked, // (ใช้ค่าจริงจาก API)
          likeCount: data.isLiked
            ? prevStatus.likeCount + 1 // (ถ้า Like -> +1)
            : prevStatus.likeCount - 1 // (ถ้า Unlike -> -1)
        }))

      } else {
        toast.error('Failed to update like status.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setLikeLoading(false)
  }

  // 4. ✍️ [Render] (แสดง Loading)
  if (loading) {
    return (
      <RoleGuard allowedRoles={['Admin', 'User']}>
        <div className='flex justify-center items-center h-full p-6'>
          <CircularProgress />
          <Typography className='ml-4'>Loading Article...</Typography>
        </div>
      </RoleGuard>
    )
  }

  // (ถ้าไม่เจอ Article)
  if (!article) {
    return (
      <RoleGuard allowedRoles={['Admin', 'User']}>
        <div className='p-6'>
          <Typography variant='h5' color='error'>Article not found.</Typography>
        </div>
      </RoleGuard>
    )
  }

  // 5. ✍️ [Render] (แสดงบทความ)
  return (
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <div className='p-6'> {/* 👈 (เพิ่ม Div หุ้ม) */}
        {loading ? (
          // --- 1. กรณี Loading ---
          <div className='flex justify-center items-center h-full'>
            <CircularProgress />
            <Typography className='ml-4'>Loading Article...</Typography>
          </div>
        ) : !article ? (
          // --- 2. กรณี ไม่เจอ Article ---
          <Typography variant='h5' color='error'>Article not found.</Typography>
        ) : (
          // --- 3. กรณี เจอ Article (TypeScript รู้ว่า "article" ไม่ใช่ null) ---
          <Grid container columns={12} spacing={6}>

            {/* --- 1. ส่วนเนื้อหา --- */}
            <Grid size={{ xs: 12, md: 9 }}>
              <Card>
                <CardContent>
                  <Typography variant='h1' component='h1' className='mb-4'>
                    {article.title} {/* 👈 (Error หาย) */}
                  </Typography>

                  <Box className='flex justify-between items-center mb-4'>
                    <Box className='flex gap-4 text-gray-500'>
                      <Typography variant="caption">
                        By: {article.author?.username || 'Admin'} {/* 👈 (Error หาย) */}
                      </Typography>
                      <Typography variant="caption">
                        Published: {new Date(article.publishedAt!).toLocaleDateString()} {/* 👈 (Error หาย) */}
                      </Typography>
                    </Box>

                    <Box className='flex items-center'>
                      <IconButton
                        onClick={handleToggleLike} // 👈 (เรียก Handler ที่เราสร้าง)
                        disabled={likeLoading}
                        color={likeStatus.isLikedByCurrentUser ? 'error' : 'default'} // 👈 (สีแดงถ้า Like)
                      >
                        {/* (ใช้ bxs-heart (ทึบ) ถ้า Like แล้ว) */}
                        <i className={likeStatus.isLikedByCurrentUser ? 'bx bxs-heart' : 'bx bx-heart'} />
                      </IconButton>
                      <Typography variant='body2'>
                        {likeStatus.likeCount} {/* 👈 (แสดงจำนวน Like) */}
                      </Typography>
                    </Box>
                  </Box>

                  <div className="prose">
                    <ReactMarkdown>
                      {article.content}
                    </ReactMarkdown>
                  </div>

                </CardContent>
              </Card>
              {/* Add Comment Section */}
              <CommentSection articleId={article.id} />
            </Grid>

            {/* --- 2. (Optional) Sidebar --- */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Card>
                <CardHeader title="About the Author" />
                <CardContent>
                  <Typography variant='h6'>{article.author?.username || 'Admin'}</Typography> {/* 👈 (Error หาย) */}
                  <Typography variant='body2'>
                    {article.author?.role || 'Admin'} {/* 👈 (Error หาย) */}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </div>
    </RoleGuard>
  )
}

export default ArticleViewPage
