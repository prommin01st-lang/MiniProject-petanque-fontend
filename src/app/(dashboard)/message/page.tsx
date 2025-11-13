'use client'

// React Imports
import { useState, useEffect, FormEvent, ChangeEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext' // 👈 (เราต้องใช้ ID ของ User ปัจจุบัน)

// MUI Imports
import Grid from '@mui/material/Grid2';
import Card from '@mui/material/Card'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import Avatar from '@mui/material/Avatar'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'

// Type Imports
import type { Conversation, Message } from '@/types/messageTypes' // 👈 Import Types ใหม่
import { toast } from 'react-toastify'
import { ListItemButton } from '@mui/material';
import ChatWindow from '@/components/message/ChatWindow';
import StartNewMessage from '@/components/message/StartNewMessage';

const MessagesPage = () => {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)

  // 2.1 [Fetch] ดึง "ห้องแชท" ทั้งหมด
  const fetchConversations = async () => {
    setLoading(true)
    try {
      // (เรียก "ตัวกลาง" GET /api/messages)
      const response = await fetch('/api/message')
      if (response.ok) {
        setConversations(await response.json())
      } else {
        toast.error('Failed to load conversations.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchConversations()
  }, [])


  useEffect(() => {
    if (user) fetchConversations()
  }, [user])

  if (!user) return <CircularProgress /> // (รอ AuthContext โหลด)

  return (
    <Grid container columns={12} spacing={0} sx={{ height: 'calc(100vh - 100px)' }}>
      {/* --- คอลัมน์ซ้าย: รายชื่อห้องแชท --- */}
      <Grid size={{ xs: 12, md: 4 }} sx={{ height: '100%' }}>
        <Card sx={{ height: '100%', overflowY: 'auto', borderRight: 1, borderColor: 'divider', borderRadius: 0 }}>
          <Box sx={{
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <Typography variant='h6'>Messages</Typography>
            {/* 4. ✍️ [เรียกใช้] Component ใหม่ */}
            <StartNewMessage onMessageSent={fetchConversations} />
          </Box>
          <List>
            {loading && <CircularProgress sx={{ m: 2 }} />}
            {conversations.map(convo => (

              // 2. ✍️ [แก้ไข] ลบ Prop "button"
              <ListItem
                key={convo.id}
                disablePadding // 👈 (ต้อง disable padding เมื่อใช้ ListItemButton)
                onClick={() => setSelectedConversation(convo)}
              >
                {/* 3. ✍️ [เพิ่ม] หุ้มด้วย ListItemButton */}
                <ListItemButton selected={selectedConversation?.id === convo.id}>
                  <ListItemAvatar>
                    <Avatar
                      alt={convo.otherUsername}
                      src={convo.otherUserProfileImageUrl
                        ? `http://localhost:5139${convo.otherUserProfileImageUrl}`
                        : '/images/avatars/1.png'}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={convo.otherUsername}
                    secondary={convo.lastMessage}

                    // 4. ✍️ [แก้ไข] เปลี่ยน convo.senderId -> convo.lastMessageSenderId
                    primaryTypographyProps={{
                      fontWeight: !convo.isLastMessageRead && convo.lastMessageSenderId !== user.id ? 'bold' : 'normal',
                      fontStyle: 'revert',
                      color: 'text.primary',
                      fontSize: '1rem', // 👈 (ตัวอย่าง: เพิ่มขนาด)
                      component: 'span' // 👈 (ป้องกัน Error ซ้อน <p>)
                    }}

                    // 2. ✍️ [เพิ่ม] ปรับแต่ง "ข้อความล่าสุด" (Secondary)
                    secondaryTypographyProps={{
                      color: 'text.secondary',
                      noWrap: true, // 👈 (ถ้าข้อความยาว ให้ตัด ... )
                      component: 'span' // 👈 (ป้องกัน Error ซ้อน <p>)
                    }}
                  />
                </ListItemButton>
              </ListItem>

            ))}
          </List>
        </Card>
      </Grid>

      {/* --- คอลัมน์ขวา: หน้าต่างแชท --- */}
      <Grid size={{ xs: 12, md: 8 }} sx={{ height: '100%' }}>
        {selectedConversation ? (
          <ChatWindow
            conversation={selectedConversation}
            currentUserId={user.id}
          />
        ) : (
          <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant='h6' color='text.secondary'>
              Select a conversation to start chatting
            </Typography>
          </Box>
        )}
      </Grid>

    </Grid>
  )
}

export default MessagesPage
