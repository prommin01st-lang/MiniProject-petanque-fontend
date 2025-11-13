'use client'

// React Imports
import { useState, ReactNode } from 'react' // 👈 [แก้ไข] Import ReactNode

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import IconButton from '@mui/material/IconButton'
import CardContent from '@mui/material/CardContent'
import Collapse from '@mui/material/Collapse'

// Third-party Imports
import classnames from 'classnames'

// 1. ✍️ [แก้ไข] สร้าง Type สำหรับ Props
type CollapsibleCardProps = {
  title: string;
  children: ReactNode;
  defaultCollapsed?: boolean; // 👈 (Optional) ตั้งค่าว่าให้ย่อไว้ก่อนหรือไม่
}

const CollapsibleCard = ({ title, children, defaultCollapsed = false }: CollapsibleCardProps) => {
  // States
  // 2. ✍️ [แก้ไข] เปลี่ยนชื่อ State ให้อ่านง่าย
  // (isCollapsed = true หมายถึง "กำลังย่ออยู่")
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)

  return (
    <Card>
      <CardHeader
        title={title} // 👈 3. [แก้ไข] ใช้ "title" จาก props
        action={
          <IconButton size='small' aria-label='collapse' onClick={() => setIsCollapsed(!isCollapsed)}>
            {/* 4. ✍️ [แก้ไข] Logic ไอคอน:
              - ถ้ากำลังย่อ (isCollapsed = true) -> แสดง 'bx-chevron-down' (ลูกศรชี้ลง เพื่อให้กด "ขยาย")
              - ถ้ากำลังขยาย (isCollapsed = false) -> แสดง 'bx-chevron-up' (ลูกศรชี้ขึ้น เพื่อให้กด "ย่อ")
            */}
            <i className={classnames(isCollapsed ? 'bx-chevron-down' : 'bx-chevron-up', 'text-xl')} />
          </IconButton>
        }
      />
      {/* 5. ✍️ [แก้ไข] Logic การแสดงเนื้อหา:
          - "in" = true หมายถึง "แสดงเนื้อหา" (คือ in={!isCollapsed})
      */}
      <Collapse in={!isCollapsed}>
        <CardContent>
          {children} {/* 👈 6. [แก้ไข] แสดง "children" (เนื้อหา) ที่ส่งเข้ามา */}
        </CardContent>
      </Collapse>
    </Card>
  )
}

export default CollapsibleCard
