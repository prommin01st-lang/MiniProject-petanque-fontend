// Type Imports
import type { HorizontalMenuDataType } from '@/types/menuTypes'

const horizontalMenuData = (): HorizontalMenuDataType[] => [
  {
    label: 'Home',
    href: '/home',
    icon: 'bx-home'
  },
  {
    label: 'About',
    href: '/about',
    icon: 'bx-info-circle'
  },
  // {
  //   label: 'Admin',
  //   icon: 'bx-shield-quarter', // 👈 ไอคอนรูปโล่
  //   children: [
  //     {
  //       label: 'Notifications',
  //       href: '/admin/notifications', // 👈 Path ที่เราเพิ่งสร้าง
  //       icon: 'bx-bell'
  //     }
  //     // (ถ้าอนาคตมีหน้า "User Management" ก็มาเพิ่มต่อตรงนี้)
  //     // {
  //     //   label: 'User Management',
  //     //   href: '/admin/users',
  //     //   icon: 'bx-user'
  //     // }
  //   ]
  // }
]

export default horizontalMenuData
