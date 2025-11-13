'use client'

import { useState, useEffect, FormEvent } from 'react'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'react-toastify'
import RoleGuard from '@/components/RoleGuard' // ใช้ RoleGuard ที่เราสร้าง
import ProfilePictureUploadCard from '@/components/profile/ProfilePictureUploadCard'

// 1. สร้าง Type สำหรับ Form Data
type ProfileData = {
  newUsername: string;
  email: string;
  firstName: string;
  lastName: string;
}

const AccountSettingsPage = () => {
  const { user, loading, refreshUser } = useAuth() // *สมมติว่าคุณมี refreshUser ใน AuthContext

  // States สำหรับ Form Profile
  const [profileData, setProfileData] = useState<ProfileData>({
    newUsername: '',
    email: '',
    firstName: '',
    lastName: '',
  })

  // States สำหรับ Form Password
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
  })

  // 2. เติมข้อมูลเริ่มต้นเมื่อ user โหลดเสร็จ
  useEffect(() => {
    if (user) {
      setProfileData({
        newUsername: user.username || '',
        email: user.email || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
      })
    }
  }, [user])


  // 3. Logic: อัปเดต Profile
  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })
      const data = await response.json()

      if (response.ok) {
        toast.success(data.message)
        // 🚨 สำคัญ: ต้องรีเฟรช Context เพื่อให้ Navbar อัปเดตชื่อทันที
        refreshUser()
      } else {
        toast.error(data.message || 'Profile update failed.')
      }
    } catch (error) {
      toast.error('Network error during profile update.')
    }
  }

  // 4. Logic: เปลี่ยนรหัสผ่าน
  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault()

    // 1. ตรวจสอบความถูกต้องเบื้องต้น
    if (passwordData.newPassword.length < 6) {
      return toast.error("New password must be at least 6 characters.")
    }

    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordData),
      })

      // 2. 🚨 จัดการ Response ที่ไม่ใช่ JSON (เช่น HTML 404)
      //    เราจะตรวจสอบ Headers ก่อนเพื่อหลีกเลี่ยง SyntaxError
      const contentType = response.headers.get("content-type");
      const isJson = contentType && contentType.includes("application/json");

      if (!response.ok) {
        // 3. ถ้าสถานะไม่ใช่ 2xx (เช่น 400 Bad Request, 401 Unauthorized)
        if (isJson) {
          // ถ้าเป็น JSON (แสดงว่า Backend ส่ง error message มา)
          const errorData = await response.json()
          toast.error(errorData.message || 'Password change failed.')
        } else {
          // ถ้าไม่ใช่ JSON (เช่น HTML 404/500 จาก Next.js Route ล่ม)
          console.error("Non-JSON Response Status:", response.status, response.statusText);
          toast.error(`Error ${response.status}: Failed to communicate with the server. (Check console)`)
        }
      } else {
        // 4. ถ้าสำเร็จ (Status 200 OK)
        if (isJson) {
          const data = await response.json()
          toast.success(data.message)
        } else {
          // ถ้า Backend ส่ง 200 OK แต่ไม่มี Body (เกิดขึ้นน้อย)
          toast.success('Password changed successfully.')
        }

        // 5. ล้างฟอร์มและจัดการ Redirect
        setPasswordData({ oldPassword: '', newPassword: '' })

        // 💡 ถ้าคุณอยากบังคับ User ล็อกอินใหม่:
        // if (data.message.includes("log in again")) {
        //     router.push('/login');
        // }

      }
    } catch (error) {
      // 6. จัดการ Network Error ที่แท้จริง (เช่น Server .NET ปิด)
      toast.error('Network service is currently unavailable. Please try again.')
      console.error('FETCH CATCH ERROR:', error)
    }
  }

  if (loading) return <Typography>Loading account data...</Typography>

  return (
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <Typography variant='h1'>
        Account Settings
      </Typography>
      <Grid container columns={12} spacing={6} className='p-6'>


        <Grid size={{ xs: 12, md: 4 }}>
          <ProfilePictureUploadCard />
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardHeader title='Profile Information' />
            <CardContent>
              <form onSubmit={handleProfileSubmit}>
                {/* 4. ✍️ [Container ภายใน] (ถูกต้อง) */}
                <Grid container spacing={5}>

                  {/* 5. ✍️ [แก้ไข] Grid ภายในทั้งหมดต้องใช้ "size" prop */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='Username'
                      placeholder='Enter your username'
                      value={profileData.newUsername}
                      onChange={e => setProfileData({ ...profileData, newUsername: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='Email'
                      placeholder='Enter your email'
                      type='email'
                      value={profileData.email}
                      onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='First Name'
                      placeholder='Enter your first name'
                      value={profileData.firstName}
                      onChange={e => setProfileData({ ...profileData, firstName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='Last Name'
                      placeholder='Enter your last name'
                      value={profileData.lastName}
                      onChange={e => setProfileData({ ...profileData, lastName: e.target.value })}
                    />
                  </Grid>
                  <Grid size={12}>
                    <Button variant='contained' type='submit'>Save Changes</Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* --- แถวที่ 2: Change Password --- */}
        {/* 6. ✍️ [แก้ไข] ใช้ "size" prop */}
        <Grid size={12}>
          <Card>
            <CardHeader title='Change Password' />
            <CardContent>
              <form onSubmit={handlePasswordSubmit}>
                <Grid container spacing={5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='Current Password'
                      placeholder='Enter your current password'
                      type='password'
                      value={passwordData.oldPassword}
                      onChange={e => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CustomTextField
                      fullWidth
                      label='New Password'
                      placeholder='Enter new password (min 6 characters)'
                      type='password'
                      value={passwordData.newPassword}
                      onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid size={12}>
                    <Button variant='contained' color='error' type='submit'>Change Password</Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </RoleGuard>
  )

}

export default AccountSettingsPage
