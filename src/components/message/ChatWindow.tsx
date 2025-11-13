import { Conversation, Message } from "@/types/messageTypes";
import { Box, Button, CircularProgress, TextField, Typography } from "@mui/material";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTheme } from '@mui/material/styles' // 👈 1. [เพิ่ม] Import useTheme

type ChatWindowProps = {
  conversation: Conversation;
  currentUserId: string;
}

const ChatWindow = ({ conversation, currentUserId }: ChatWindowProps) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const theme = useTheme() // 👈 2. [เพิ่ม] เรียกใช้ Hook


  // 1.1 [Fetch] ดึงข้อความในห้องนี้
  const fetchMessages = async () => {
    setLoading(true)
    try {
      // (เรียก "ตัวกลาง" GET /api/messages/[conversationId])
      const response = await fetch(`/api/message/${conversation.id}`)
      if (response.ok) {
        setMessages(await response.json())
      } else {
        toast.error('Failed to load messages.')
      }
    } catch (error) { toast.error('Network error.') }
    setLoading(false)
  }

  // 1.2 [useEffect] ดึงข้อมูลเมื่อ Conversation เปลี่ยน
  useEffect(() => {
    fetchMessages()
  }, [conversation.id])

  // 1.3 [Handler] ส่งข้อความ
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    try {
      // (เรียก "ตัวกลาง" POST /api/messages)
      const response = await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: conversation.otherUserId,
          content: newMessage
        })
      })

      if (response.ok) {
        const sentMessage: Message = await response.json()
        setMessages(prev => [...prev, sentMessage]) // 👈 อัปเดต UI ทันที
        setNewMessage("") // 👈 ล้างช่อง Input
      } else {
        toast.error('Failed to send message.')
      }
    } catch (error) {
      toast.error('Network error.')
    }
  }

  return (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: 'background.default' // 👈 (สีพื้นหลังแชทที่เข้มขึ้น)
    }}>
      {/* ส่วนหัว (ชื่อคู่สนทนา) */}
      <Box sx={{
        p: 2,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper' // 👈 (สีพื้นหลังสว่าง)
      }}>
        <Typography variant='h6'>{conversation.otherUsername}</Typography>
      </Box>

      {/* ส่วนแสดงข้อความ (Chat History) */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
        {loading && <CircularProgress />}
        {messages.map(msg => (
          <Box
            key={msg.id}
            // ✍️ [Logic] จัด ชิดซ้าย/ชิดขวา
            className={`flex mb-2 ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}
          >
            <Box
              sx={{
                p: 1.5,
                maxWidth: '70%',
                bgcolor: msg.senderId === currentUserId
                  ? 'rgba(33, 150, 243, 0.2)' // ฟ้าโปร่ง 20%
                  : (theme) => theme.palette.mode === 'light'
                    ? theme.palette.grey[200]
                    : theme.palette.grey[800],
                color: 'text.primary',
                borderRadius: '10px',
                boxShadow: 1
              }}
            >
              <Typography variant='body1'>{msg.content}</Typography>
              <Typography
                variant='caption'
                sx={{
                  opacity: 0.9,
                  display: 'block',
                  // (จัดเวลาชิดขวา/ซ้าย ตามผู้ส่ง)
                  textAlign: msg.senderId === currentUserId ? 'right' : 'left'
                }}
              >
                {new Date(msg.sentAt).toLocaleTimeString()}
              </Typography>
            </Box>
          </Box>
        ))}

      </Box>

      {/* ส่วนพิมพ์ข้อความ */}
      <Box
        component="form"
        onSubmit={handleSendMessage}
        sx={{
          p: 2,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper', // 👈 (สีพื้นหลังสว่าง)
          display: 'flex',
          gap: 2
        }}
      >
        <TextField
          fullWidth
          size='small'
          label="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <Button type="submit" variant='contained'>Send</Button>
      </Box>
    </Box>
  )
}

export default ChatWindow

