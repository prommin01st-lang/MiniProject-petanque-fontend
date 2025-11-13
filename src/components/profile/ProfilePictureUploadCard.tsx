'use client'

// React Imports
import { useState, ChangeEvent } from 'react'

// MUI Imports
import { Card, CardHeader, CardContent, Button, Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'react-toastify' // 👈 (ใช้ toastify ตามที่คุณตั้งค่าไว้)

// 1. ✍️ [Styled Component] (สำหรับซ่อน <input type="file">)
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

// 2. ✍️ [Component] (ใช้ชื่อใหม่ตามที่คุณต้องการ)
const ProfilePictureUploadCard = () => {
  // Hooks
  const { user, refreshUser } = useAuth() // 👈 ดึง User และฟังก์ชัน Refresh

  // States
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // 3. ✍️ [Logic] เมื่อเลือกไฟล์ (แสดง Preview และตรวจสอบ)
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {

    const inputElement = event.target;

    // 1. ✍️ [แก้ไข] ดึง "files" ออกมาเก็บในตัวแปร
    const files = inputElement.files;

    // 2. ✍️ [แก้ไข] เช็คจาก "ตัวแปร" (files) แทน
    if (files && files[0]) {
      const file = files[0] // 👈 (ตอนนี้ TypeScript รู้ว่า 'files' ไม่ใช่ null)

      // Client-side Validation
      if (file.size > 5 * 1024 * 1024) { // 5MB
        toast.error('File is too large. Max 5MB.')
        inputElement.value = '';
        return
      }
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast.error('Invalid file type. Only JPG, PNG, GIF.')
        inputElement.value = '';
        return
      }

      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  // 4. ✍️ [Logic] เมื่อกดยกเลิก
  const handleCancel = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    // (เคลียร์ <input> เผื่อผู้ใช้จะเลือกไฟล์เดิมซ้ำ)
    const fileInput = document.getElementById('upload-file') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  // 5. ✍️ [Logic] เมื่อกดอัปโหลด
  const handleUpload = async () => {
    if (!selectedFile) return

    setLoading(true)
    const formData = new FormData()
    formData.append('file', selectedFile) // 👈 (ชื่อ "file" ต้องตรงกับ API Route)

    try {
      // 6. ✍️ เรียก "API ตัวกลาง" (Next.js)
      const response = await fetch('/api/auth/upload-picture', {
        method: 'POST',
        body: formData, // 👈 (ส่ง FormData)
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Profile picture updated!')
        await refreshUser() // 👈 7. [สำคัญ] สั่งให้ Context ดึงข้อมูล User ใหม่
        handleCancel() // 👈 เคลียร์ state
      } else {
        toast.error(data.message || 'Upload failed.')
      }

    } catch (error) {
      toast.error('Network error during upload.')
    }
    setLoading(false)
  }

  // 8. ✍️ [Render]
  // (กำหนด URL รูปภาพ: 1. Preview, 2. รูปจาก DB, 3. รูป Default)
  const imageUrl = previewUrl
    ? previewUrl
    : user?.profileImageUrl
      ? `http://localhost:5139${user.profileImageUrl}?v=${new Date().getTime()}` // 👈 URL ของ .NET Backend
      : '/images/avatars/1.png' // 👈 รูป Default

  return (
    <Card>
      <CardHeader title='Profile Picture' />
      <CardContent className='flex flex-col items-center gap-4'>

        {/* รูป Avatar */}
        <CustomAvatar src={imageUrl} size={120} />

        {/* ปุ่ม */}
        <Box className='flex gap-4'>
          {!selectedFile ? (
            // ปุ่ม "Upload" (ที่ไปคลิก <input> ที่ซ่อนอยู่)
            <Button
              component="label" // 👈 ทำให้ปุ่มนี้ทำงานเหมือน <label>
              variant="contained"
              htmlFor="upload-file" // 👈 เชื่อมโยงกับ input
              disabled={loading}
            >
              Upload New Photo
              <VisuallyHiddenInput
                id="upload-file"
                type="file"
                accept="image/jpeg, image/png, image/gif"
                onChange={handleFileChange}
              />
            </Button>
          ) : (
            // ถ้าเลือกไฟล์แล้ว: ปุ่ม "Save" และ "Cancel"
            <>
              <Button
                variant="contained"
                color="success"
                onClick={handleUpload}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save'}
              </Button>
              <Button
                variant="tonal"
                color="secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            </>
          )}
        </Box>
        <Typography variant='caption'>Allowed JPG, GIF or PNG. Max size of 5MB</Typography>
      </CardContent>
    </Card>
  )
}

// 9. ✍️ [Export] (ใช้ชื่อใหม่ตามที่คุณต้องการ)
export default ProfilePictureUploadCard
