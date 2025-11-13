'use client'

// React Imports
import { useState, FormEvent } from 'react'

// MUI Imports
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
  TextField,
  CircularProgress,
  Box
} from '@mui/material'
import { toast } from 'react-toastify'

// 1. ✍️ [Type] (Type User ที่เราจะค้นหา)
type UserOption = {
  id: string; // (Guid)
  username: string;
}

// 2. ✍️ [Props] (รับ "ฟังก์ชัน Refresh" จากแม่)
type StartNewMessageProps = {
  onMessageSent: () => void; // 👈 (ฟังก์ชันสำหรับ Refresh ห้องแชท)
}

const StartNewMessage = ({ onMessageSent }: StartNewMessageProps) => {
  // --- States (ย้าย Logic ทั้งหมดมาที่นี่) ---
  const [open, setOpen] = useState(false);
  const [chatUsers, setChatUsers] = useState<UserOption[]>([]);
  const [loadingChatUsers, setLoadingChatUsers] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<UserOption | null>(null);
  const [firstMessage, setFirstMessage] = useState("");
  const [sending, setSending] = useState(false);

  // 3. ✍️ [Handler] (เปิด Dialog และ "ค้นหาเพื่อน")
  const handleOpen = async () => {
    setOpen(true);
    setLoadingChatUsers(true);
    try {
      // (เรียก "ตัวกลาง" /api/auth/chat-users)
      const response = await fetch('/api/auth/chat-users');
      if (response.ok) {
        setChatUsers(await response.json());
      } else {
        toast.error('Failed to load user list.');
      }
    } catch (error) {
      toast.error('Network error fetching users.');
    }
    setLoadingChatUsers(false);
    // (รีเซ็ตค่า)
    setSelectedRecipient(null);
    setFirstMessage("");
  };

  const handleClose = () => setOpen(false);

  // 4. ✍️ [Handler] (ส่งข้อความ "แรก")
  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRecipient || !firstMessage.trim()) {
      toast.error("Please select a user and write a message.");
      return;
    }

    setSending(true);
    try {
      // (เรียก "ตัวกลาง" POST /api/message)
      const response = await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: selectedRecipient.id,
          content: firstMessage
        })
      });

      if (response.ok) {
        toast.success('Message sent!');
        handleClose();
        onMessageSent(); // 👈 5. [สำคัญ] สั่งให้ "แม่" (MessagesPage) Refresh!
      } else {
        toast.error('Failed to send message.');
      }
    } catch (error) {
      toast.error('Network error.');
    }
    setSending(false);
  };

  return (
    <>
      {/* --- 6. ✍️ [Render] ปุ่ม "+" --- */}
      <IconButton onClick={handleOpen}>
        <i className='bx bx-plus' />
      </IconButton>

      {/* --- 7. ✍️ [Render] Dialog (Popup) --- */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={handleSend}>
          <DialogTitle>Start a New Conversation</DialogTitle>
          <DialogContent>

            {/* ช่องค้นหา User */}
            <Autocomplete
              options={chatUsers}
              getOptionLabel={(option) => option.username}
              loading={loadingChatUsers}
              value={selectedRecipient}
              onChange={(event, newValue) => {
                setSelectedRecipient(newValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="To:"
                  placeholder="Search for a user..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        {loadingChatUsers ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
              sx={{ mt: 2, mb: 2 }}
            />

            {/* ช่องพิมพ์ข้อความแรก */}
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Your first message..."
              value={firstMessage}
              onChange={(e) => setFirstMessage(e.target.value)}
            />

          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={sending}>
              {sending ? <CircularProgress size={24} /> : "Send"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  )
}

export default StartNewMessage
