'use client'

// React Imports
import { useState, useEffect, FormEvent } from 'react'

// MUI Imports
import {
  Box, Typography, TextField, Button, List, ListItem,
  ListItemAvatar, Avatar, ListItemText, IconButton, CircularProgress,
  Card,
  CardHeader,
  CardContent,
  Divider
} from '@mui/material'

// Component Imports
import { useAuth } from '@/contexts/AuthContext' // 👈 (สำหรับเช็คว่าใครล็อกอิน)
import { toast } from 'react-toastify'
import type { CommentDto } from '@/types/commentTypes' // 👈 1. [Import] Type
import Link from 'next/link'
import ConfirmationDialog from '../Dialog/CustomConfirmDialog'

// 2. ✍️ [Props] (รับ Article ID จากหน้าแม่)
type CommentSectionProps = {
  articleId: number;
}

const CommentSection = ({ articleId }: CommentSectionProps) => {
  // Hooks
  const { user, isAuthenticated } = useAuth() // 👈 (ดึง User ปัจจุบัน)

  // States
  const [comments, setComments] = useState<CommentDto[]>([])
  const [newComment, setNewComment] = useState("")
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)

  // for delete diaglog
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<CommentDto | null>(null)

  // 3. ✍️ [Fetch] (ดึง Comment ทั้งหมดของบทความนี้)
  const fetchComments = async () => {
    setLoading(true)
    try {
      // (เรียก "ตัวกลาง" GET /api/comments?articleId=...)
      const response = await fetch(`/api/comments?articleId=${articleId}`)
      if (response.ok) {
        setComments(await response.json())
      } else {
        toast.error('Failed to load comments.')
      }
    } catch (error) {
      toast.error('Network error loading comments.')
    }
    setLoading(false)
  }

  // 4. ✍️ [useEffect] (สั่งดึงข้อมูลตอนโหลด)
  useEffect(() => {
    if (articleId) {
      fetchComments()
    }
  }, [articleId])

  // 5. ✍️ [Handler] (สร้าง Comment ใหม่)
  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !isAuthenticated) {
      toast.error('Please write a comment and ensure you are logged in.')
      return
    }

    setPosting(true)
    try {
      // (เรียก "ตัวกลาง" POST /api/comments)
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newComment,
          articleId: articleId
        })
      })

      if (response.ok) {
        const createdComment: CommentDto = await response.json()
        // ✍️ [อัปเดต UI ทันที] (เพิ่ม Comment ใหม่เข้าไปใน List)
        setComments(prevComments => [...prevComments, createdComment])
        setNewComment("") // 👈 ล้างช่อง Input
        toast.success('Comment posted!')
      } else {
        toast.error('Failed to post comment.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setPosting(false)
  }

  const executeDelete = async () => {
    if (!commentToDelete) return; // (เช็คว่ามี Comment ที่จะลบ)

    try {
      // (เรียก "ตัวกลาง" DELETE /api/comments/[commentId])
      const response = await fetch(`/api/comments/${commentToDelete.id}`, {
        method: 'DELETE',
      })

      if (response.ok) { // (Backend ตอบ 204)
        toast.success('Comment deleted.')
        // ✍️ [อัปเดต UI ทันที] (ลบออกจาก List)
        setComments(prevComments => prevComments.filter(c => c.id !== commentToDelete.id))
      } else {
        toast.error('Failed to delete comment. (Not authorized?)')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    // ( setLoading(false) ถ้าคุณต้องการให้ปุ่ม Delete disable )
  }

  // 6. ✍️ [Handler] (ลบ Comment)
  const handleDeleteClick = (comment: CommentDto) => {
    setCommentToDelete(comment);
    setOpenDeleteDialog(true);
  };

  // 7. ✍️ [Render]
  return (
    <Card sx={{ mt: 6 }}>
      <CardHeader title={`Comments (${comments.length})`} />

      <CardContent>


        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <List>
            {comments.map(comment => (
              <ListItem key={comment.id} divider alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar
                    alt={comment.username}
                    src={comment.profileImageUrl
                      ? `http://localhost:5139${comment.profileImageUrl}?v=${new Date().getTime()}`
                      : '/images/avatars/1.png'}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={comment.username}

                  // 👇 1. ✍️ [เพิ่ม] Prop นี้เพื่อปรับสไตล์ชื่อ
                  primaryTypographyProps={{
                    variant: 'body1', // (ใช้ body1 จะใหญ่กว่า body2 ที่เป็นเนื้อหา)
                    sx: { fontWeight: 600 } // (600 = Semi-bold)
                  }}

                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary">
                        {comment.content}
                      </Typography>
                      <br />
                      <Typography variant="caption" color="text.disabled">
                        {new Date(comment.createdAt).toLocaleString()}
                      </Typography>
                    </>
                  }
                />
                {/* ✍️ (แสดงปุ่มลบ ถ้าเป็นเจ้าของ หรือ Admin) */}
                {(isAuthenticated && (user?.role?.includes('Admin') || user?.id === comment.userId)) && (
                  <IconButton edge="end" onClick={() => handleDeleteClick(comment)}>
                    <i className='bx bx-trash text-error' />
                  </IconButton>
                )}
              </ListItem>
            ))}
          </List>
        )}

        <Divider sx={{ my: 4 }} />
        {/* --- 2. ช่องพิมพ์ Comment (ถ้าล็อกอิน) --- */}
        {isAuthenticated && (
          <Box component="form" onSubmit={handleSubmitComment} sx={{ mt: 4 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              variant="outlined"
            />
            <Button
              type="submit"
              variant="contained"
              sx={{ mt: 2 }}
              disabled={posting}
            >
              {posting ? <CircularProgress size={24} /> : 'Post Comment'}
            </Button>
          </Box>
        )}
        {!isAuthenticated && (
          <Typography sx={{ mt: 4 }}>
            Please <Link href="/login">log in</Link> to post a comment.
          </Typography>
        )}
      </CardContent>
      {commentToDelete && (
        <ConfirmationDialog
          open={openDeleteDialog}
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={executeDelete} // 👈 เรียก Logic ลบ
          title={`Delete this comment?`}
          message={
            <Typography>
              Are you sure you want to delete the comment by **{commentToDelete.username}**?
            </Typography>
          }
          confirmText="Yes, Delete Comment"
          iconClass='bx-trash'
          iconColor='error'
        />
      )}

    </Card>
  )
}

export default CommentSection
