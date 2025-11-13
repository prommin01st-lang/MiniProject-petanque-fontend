'use client'

// React Imports
import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext' // 👈 ต้องมี
import { toast } from 'react-toastify' // 👈 ต้องมี

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField' // ใช้ TextField ธรรมดาสำหรับ Autocomplete



// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// 1. ✍️ สร้าง Type สำหรับ User (ที่เราจะดึงมา)
type UserOption = {
  id: string
  username: string
}

const CreateNotificationPage = () => {
  // Hooks
  const router = useRouter()
  const { user, loading } = useAuth() // 👈 ดึง user และ loading จาก Context

  // 2. ✍️ States สำหรับ Form
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [avatarType, setAvatarType] = useState('icon') // 'icon', 'image', 'text'
  const [avatarValue, setAvatarValue] = useState('bx-bell') // ค่า Default

  // 3. ✍️ States สำหรับ Autocomplete (เลือก User)
  const [allUsers, setAllUsers] = useState<UserOption[]>([]) // เก็บ User ทั้งหมด
  const [targetUsers, setTargetUsers] = useState<UserOption[]>([]) // เก็บ User ที่เลือก

  // 4. ✍️ (สำคัญ) เราต้องดึง "User ทั้งหมด" มาเพื่อใช้ใน Dropdown
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        const response = await fetch('/api/auth/users')
        if (response.ok) {
          const data = await response.json()
          setAllUsers(data)
        }
      } catch (error) {
        console.error('Failed to fetch users:', error)
      }
    }
    fetchAllUsers()
  }, [])
  useEffect(() => {
    // ต้องรอให้ AuthContext โหลดเสร็จก่อน
    if (!loading && user) {
      // ตรวจสอบว่า User ที่ล็อกอินมี Role 'Admin' หรือไม่
      const isAdmin = user.role?.includes('Admin')

      if (!isAdmin) {
        // ถ้าไม่ใช่ Admin ให้แจ้งเตือนและเด้งออกไป
        toast.error("You don't have permission to access this page.")
        router.push('/')
      }
    }
  }, [user, loading, router])

  if (loading || (user && !user.role?.includes('Admin'))) {
    return (
      <p>
        {loading ? 'Checking permissions...' : 'Access Denied. Redirecting...'}
      </p> // หรือ Loading Spinner ของ Theme
    )
  }

  // 5. ✍️ Logic การ Submit Form
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // แปลง User ที่เลือก (Object) ให้เป็น Array ของ ID (string)
    const targetUserIds = targetUsers.map(user => user.id)

    if (targetUserIds.length === 0) {
      toast.error('Please select at least one user to send.')
      return
    }

    try {
      // 6. ✍️ เรียก API "ตัวกลาง" (Next.js) ที่เราสร้างไว้
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          avatarType,
          avatarValue,
          targetUserIds // 👈 ส่ง Array ID
        })
      })

      if (response.ok) {
        toast.success('Notification sent successfully!')
        router.push('/home') // 👈 กลับไปหน้า Home (หรือหน้า Dashboard)
      } else {
        const errorData = await response.json()
        toast.error(`Failed to send: ${errorData.message || 'Unknown error'}`)
      }
    } catch (error) {
      toast.error('Failed to connect to the server.')
    }
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Create New Notification' />
          <CardContent>
            <form onSubmit={handleSubmit} className='flex flex-col gap-5'>
              {/* --- Title --- */}
              <CustomTextField
                fullWidth
                label='Title'
                placeholder='e.g., New Update!'
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />

              {/* --- Subtitle --- */}
              <CustomTextField
                fullWidth
                multiline
                rows={3}
                label='Subtitle / Message'
                placeholder='e.g., The system will be down for maintenance...'
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                required
              />

              {/* --- Avatar Inputs (เลือก Type + กรอก Value) --- */}
              <Grid container spacing={5}>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel id='avatar-type-select-label'>Avatar Type</InputLabel>
                    <Select
                      labelId='avatar-type-select-label'
                      label='Avatar Type'
                      value={avatarType}
                      onChange={e => setAvatarType(e.target.value)}
                    >
                      <MenuItem value='icon'>Icon</MenuItem>
                      <MenuItem value='image'>Image URL</MenuItem>
                      <MenuItem value='text'>Text (Initials)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={8}>
                  <CustomTextField
                    fullWidth
                    label='Avatar Value'
                    placeholder={
                      avatarType === 'icon' ? 'e.g., bx-bell' :
                        avatarType === 'image' ? 'e.g., /images/avatars/1.png' :
                          'e.g., MG'
                    }
                    value={avatarValue}
                    onChange={e => setAvatarValue(e.target.value)}
                    required
                  />
                </Grid>
              </Grid>

              {/* --- 7. ✍️ (สำคัญ) Autocomplete สำหรับเลือก User --- */}
              <Autocomplete
                multiple // 👈 อนุญาตให้เลือกหลายคน
                options={allUsers} // 👈 รายชื่อ User ทั้งหมดที่ดึงมา
                getOptionLabel={(option) => option.username} // 👈 แสดง "username" ใน List
                value={targetUsers}
                onChange={(event, newValue) => {
                  setTargetUsers(newValue) // 👈 อัปเดต User ที่เลือก
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label='Target Users'
                    placeholder='Search and select users...'
                  />
                )}
              />

              {/* --- Submit Button --- */}
              <div className='flex justify-end'>
                <Button variant='contained' type='submit'>
                  Send Notification
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default CreateNotificationPage
