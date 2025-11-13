'use client'

import { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

import RoleGuard from '@/components/RoleGuard' // 👈 ใช้ RoleGuard ที่สร้าง
import { useAuth } from '@/contexts/AuthContext' // 👈 ใช้ useAuth สำหรับเช็ค Admin

import { toast } from 'react-toastify'
import ConfirmationDialog from '@/components/Dialog/CustomConfirmDialog'


// 📌 Type ที่ตรงกับ UserListDto จาก Backend
type UserData = {
  id: string;
  username: string;
  role: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

// 📌 Component สำหรับ Row ที่สามารถ Edit ได้
const EditableUserRow = ({ user: initialUser, onUpdateSuccess }: { user: UserData, onUpdateSuccess: () => void }) => {
  const { user: currentUser } = useAuth(); // ดึง User ที่ล็อกอินอยู่
  const [isEditing, setIsEditing] = useState(false)
  const [user, setUser] = useState(initialUser)
  const [loading, setLoading] = useState(false)

  // Dialog สำหรับ Confirm
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  // ตรวจสอบว่าเป็น Admin ที่กำลังแก้ไขตัวเองหรือไม่
  const isSelf = currentUser?.id === initialUser.id;

  // Admin Check
  const isTargetAdmin = initialUser.role === 'Admin';
  const canEdit = !isTargetAdmin; // บล็อกถ้าเป็น Admin

  const handleSave = async () => {
    setLoading(true)

    // สร้าง Payload สำหรับ PUT (ส่งเฉพาะสิ่งที่แก้ไขได้)
    const payload = {
      firstName: user.firstName,
      lastName: user.lastName,
      // อนุญาตให้แก้ไข Role ยกเว้นกรณีแก้ไขตัวเอง
      role: isSelf ? currentUser?.role[0] : user.role,
    }

    // 📌 เรียก Next.js API Route (ตัวกลาง)
    const response = await fetch(`/api/auth/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (response.ok) {
      toast.success('User updated successfully!')
      setIsEditing(false)
      onUpdateSuccess() // 💡 สั่งให้ Fetch ข้อมูลใหม่
    } else {
      const errorData = await response.json();
      toast.error(`Failed to update user: ${errorData.message || 'Unknown Error'}`)
    }
    setLoading(false)
  }

  const handleCancel = () => {
    setUser(initialUser); // รีเซ็ตค่าฟอร์มกลับไปเป็นค่าเดิม
    setIsEditing(false); // ออกจากโหมดแก้ไข
  }

  const executeDelete = async () => {
    setLoading(true)

    // 3. [Logic API] เรียก API DELETE
    const response = await fetch(`/api/auth/users/${initialUser.id}`, {
      method: 'DELETE',
    })

    if (response.status === 204) {
      toast.success('User deleted successfully!') // 👈 เปลี่ยน alert เป็น toast
      onUpdateSuccess()
    } else {
      const errorData = await response.json().catch(() => ({ message: 'Deletion failed.' }));
      toast.error(`Failed to delete: ${errorData.message || 'Unknown Error'}`) // 👈 เปลี่ยน alert เป็น toast
    }
    setLoading(false)
  }; // 👈 สิ้นสุด executeDelete

  // 4. [เพิ่ม] Handler สำหรับเปิด Dialog
  const handleDeleteClick = () => {
    setOpenDeleteDialog(true);
  }

  return (
    <TableRow hover>
      <TableCell>{user.username}</TableCell>
      <TableCell>{user.email || 'N/A'}</TableCell>
      <TableCell>
        {isEditing && canEdit ? ( // 📌 ปิด Field ถ้าเป็น Admin
          <TextField
            select
            size='small'
            value={user.role || ''} // แก้ warning
            onChange={(e) => setUser({ ...user, role: e.target.value })}
            disabled={loading || isSelf}
          >
            <MenuItem value={'Admin'}>Admin</MenuItem>
            <MenuItem value={'User'}>User</MenuItem>
          </TextField>
        ) : (
          user.role
        )}
      </TableCell>
      <TableCell>
        {isEditing && (canEdit || isSelf) ? ( // 📌 อนุญาตให้ Admin แก้ไข First Name/Last Name ของตัวเองได้
          <TextField
            size='small'
            value={user.firstName || ''} // แก้ warning
            onChange={(e) => setUser({ ...user, firstName: e.target.value })}
            disabled={loading}
          />
        ) : (
          user.firstName || 'N/A'
        )}
      </TableCell>
      <TableCell>
        {isEditing && (canEdit || isSelf) ? ( // 📌 อนุญาตให้ Admin แก้ไข First Name/Last Name ของตัวเองได้
          <TextField
            size='small'
            value={user.lastName || ''} // แก้ warning
            onChange={(e) => setUser({ ...user, lastName: e.target.value })}
            disabled={loading}
          />
        ) : (
          user.lastName || 'N/A'
        )}
      </TableCell>
      <TableCell>
        {/* 🎯 [เปลี่ยนเงื่อนไข] ซ่อนปุ่ม Edit ถ้าเป็น Admin ที่ไม่ใช่ตัวเอง */}
        {(!isTargetAdmin || isSelf) ? (
          isEditing ? (
            <div className='flex gap-2'>
              <Button
                onClick={handleSave}
                disabled={loading}
              // ...
              >
                {loading ? 'Saving...' : 'Save'}
              </Button>
              <Button
                onClick={handleCancel} // 👈 เรียก handleCancel
                size='small'
                variant='tonal' // ใช้ tonal สำหรับปุ่มรอง
                color='secondary'
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className='flex gap-2'> {/* 👈 2. [แก้ไข] หุ้มปุ่มด้วย div เพื่อจัด Layout */}
              <Button
                onClick={() => setIsEditing(true)}
                size='small'
                variant='outlined'
              >
                Edit
              </Button>

              {/* 3. ✍️ [เพิ่ม] ปุ่ม Delete */}
              <Button
                onClick={handleDeleteClick}
                // 🎯 ห้ามลบตัวเอง/Admin คนอื่น
                disabled={loading || isSelf || isTargetAdmin}
                size='small'
                variant='contained'
                color='error'
              >
                Delete
              </Button>
            </div>
          )
        ) : (
          <Typography variant='caption'>Locked</Typography>
        )}
      </TableCell>
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={executeDelete} // 👈 🎯 ส่งฟังก์ชัน API ไปที่ Dialog
        title={`Confirm Deletion of ${initialUser.username}?`}
        message={`This will permanently remove the user and all associated data. This action cannot be undone.`}
        confirmText='Yes, Delete Permanently'
        iconClass='bx-trash'
        iconColor='error'
      />
    </TableRow >
  )
}


const UserManagementPage = () => {
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      // 📌 เรียก Next.js API Route ตัวกลาง
      const response = await fetch('/api/auth/users')
      if (response.ok) {
        const data: UserData[] = await response.json()
        setUsers(data)
      } else {
        console.error('Failed to fetch users:', response.status)
        // ถ้าไม่ใช่ Admin จะถูก RoleGuard ดักไว้ก่อน
      }
    } catch (error) {
      console.error('Network or system error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  return (
    // 📌 ใช้ RoleGuard หุ้มทั้งหน้า
    <RoleGuard allowedRoles={['Admin']}>
      <Grid container spacing={6} className='p-6'>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title='User Management'
              subheader={`Total Users: ${users.length} ${loading ? '(Loading...)' : ''}`}
            />
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Username</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>First Name</TableCell>
                    <TableCell>Last Name</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <EditableUserRow
                      key={user.id}
                      user={user}
                      onUpdateSuccess={fetchUsers} // ส่ง callback ไปดึงข้อมูลใหม่
                    />
                  ))}
                  {!loading && users.length === 0 && (
                    <TableRow><TableCell colSpan={6} align='center'>No users found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>
    </RoleGuard>
  )
}

export default UserManagementPage
