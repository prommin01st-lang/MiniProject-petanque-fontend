'use client'

import { useState } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'
import RoleGuard from '@/components/RoleGuard' // ใช้ RoleGuard ที่เราสร้าง
import { useAuth } from '@/contexts/AuthContext'

const UserProfilePage = () => {
  const { user, loading } = useAuth()

  const imageUrl = user?.profileImageUrl
    ? `http://localhost:5139${user.profileImageUrl}?v=${new Date().getTime()}`
    : '/images/avatars/1.png'

  if (loading) return <Typography>Loading profile...</Typography>

  // ดึงข้อมูลหลัก (ปลอดภัยเพราะ RoleGuard จะป้องกัน Guest อยู่แล้ว)
  const username = user?.username || 'N/A'
  // ดึง Role แรก (จาก Array)
  const role = (user?.role && user.role) || 'User'

  return (
    // 📌 ใช้ RoleGuard หุ้มทั้งหน้า (อนุญาตให้ทุกคนที่ล็อกอินเข้าได้)
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <Grid container spacing={6} className='p-6'> {/* เพิ่ม padding ให้สวยงาม */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title='My Profile' />
            <CardContent className='flex flex-col items-center gap-6'>

              {/* 1. ส่วน Avatar */}
              <CustomAvatar
                alt={username}
                src={imageUrl}
                size={96}
              />

              {/* 2. ส่วนชื่อและ Role */}
              <div className='flex flex-col items-center'>
                <Typography variant='h5' className='capitalize'>
                  {username}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {role}
                </Typography>
              </div>

              {/* 3. รายละเอียดข้อมูล (ดึงจาก Context) */}
              <Grid container spacing={4} className='is-full' maxWidth={600}>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='font-medium'>Full Name:</Typography>
                  <Typography variant='body1'>
                    {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'Not Set'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='font-medium'>Email:</Typography>
                  <Typography variant='body1'>
                    {user?.email || 'Not Set'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='font-medium'>Member Since:</Typography>
                  <Typography variant='body1'>
                    {user?.createAt ? new Date(user.createAt).toLocaleDateString() : 'N/A'}
                  </Typography>
                </Grid>

              </Grid>

            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </RoleGuard>
  )
}

export default UserProfilePage
