'use client'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import type { ApexOptions } from 'apexcharts'

// MUI Imports
import { Card, CardContent, Typography } from "@mui/material"

// Component & Hook Imports
import RoleGuard from '@/components/RoleGuard'

// 📌 [FIX] Import AppReactApexCharts (ต้องกำหนด ssr: false เสมอ)
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

// 1. Type สำหรับข้อมูลที่ดึงมาจาก Backend
type StatsData = {
  totalUsers: number;
  totalAdmins: number;
  newUsersThisMonth: number;
}

const AdminStatsCardContent = () => {
  // States
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  // 2. Fetch Logic
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true)
      // 📌 เรียก Next.js API Route ตัวกลาง (ซึ่งจะยิงไป .NET)
      const response = await fetch('/api/auth/stats')

      if (response.ok) {
        const data: StatsData = await response.json()
        setStats(data)
      } else {
        console.error('Failed to load admin stats. Code:', response.status);
      }
      setLoading(false)
    }
    fetchStats()
  }, [])

  // 3. Data Transformation and Chart Options
  const totalUsers = stats?.totalUsers || 0;
  const totalAdmins = stats?.totalAdmins || 0;
  const newUsersThisMonth = stats?.newUsersThisMonth || 0;

  // 📌 Chart Series: [Normal Users, Admins]
  const series = [totalUsers - totalAdmins, totalAdmins]

  const options: ApexOptions = {
    chart: {
      type: 'donut',
      // 🎯 [Layout Fix] ใช้ 100% เพื่อให้ Chart ขยายตาม Container
      width: '100%',
      height: '100%',
      fontFamily: 'Roboto, Arial, sans-serif',
      background: 'transparent'
    },
    // 1. Labels ที่แสดงใน Legend
    labels: ['Normal Users', 'Admins'],

    // ซ่อน % บนชิ้นส่วน donut
    dataLabels: { enabled: false },

    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            // 2. [Total Label] แสดงข้อความ Total Users ตรงกลางด้านล่าง
            total: {
              show: true,
              label: 'Total Users',
              fontSize: '14px',
              fontWeight: 600,
              // 🎯 แสดง Total Users ทั้งหมด
              formatter: () => `${totalUsers.toLocaleString()}`
            },
            // 3. [Value] แสดงเปอร์เซ็นต์ของชิ้นส่วน (เพื่อให้ดูคล้าย Template)
            value: {
              fontSize: '20px',
              fontWeight: 700,
              // 🎯 Logic การแสดงเปอร์เซ็นต์ของชิ้นส่วนนั้นๆ
              formatter: function (val: string) {
                // คำนวณเปอร์เซ็นต์ของชิ้นส่วนนั้นเทียบกับทั้งหมด
                const percent = (parseFloat(val) / totalUsers) * 100;
                return `${percent.toFixed(1)}%`;
              }
            }
          }
        }
      }
    },
    // 4. ตั้งค่าสี (Optional: ใช้สีเขียว/ขาว เพื่อให้เข้ากับ Theme)
    colors: ['#42A5F5', '#66BB6A', '#FFA726', '#AB47BC'],

    // 5. Responsive Settings
    responsive: [{
      breakpoint: 480,
      options: {
        legend: { position: 'bottom' }
      }
    }]
  };

  if (loading) {
    return <Card><CardContent><Typography>Loading Admin Statistics...</Typography></CardContent></Card>
  }

  return (
    <Card className='overflow-visible'>
      <CardContent className='flex justify-between gap-4'>
        {/* ... (Left Side Metrics - โค้ดเดิม) ... */}

        {/* 👇 1. [FIX] กำหนดขนาดของ Chart ผ่าน Props โดยตรง */}
        {totalUsers > 0 && (
          <div className='flex-none w-auto h-auto'>
            <AppReactApexCharts
              type='donut'
              series={series}
              options={options}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 3. Component ที่ Export (หุ้มด้วย RoleGuard)
const ProtectedAdminStats = () => (
  <RoleGuard allowedRoles={['Admin']}>
    <AdminStatsCardContent />
  </RoleGuard>
)

export default ProtectedAdminStats
