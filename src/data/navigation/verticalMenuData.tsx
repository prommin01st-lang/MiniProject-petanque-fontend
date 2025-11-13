// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'

const verticalMenuData = (): VerticalMenuDataType[] => [
  {
    label: 'Home',
    href: '/home',
    icon: 'bx-home'
  },
  {
    label: 'Message',
    href: '/message',
    icon: 'bx-message-square-detail'
  },
  {
    label: 'Admin',
    icon: 'bx-shield-quarter', // 👈 ไอคอนรูปโล่
    roles: ['Admin'],
    children: [
      {
        label: 'Notifications Management',
        href: '/admin/notifications', // 👈 Path ที่เราเพิ่งสร้าง
        icon: 'bx-bell'
      },
      {
        label: 'User Management',
        href: '/admin/user-management', // 👈 Path ที่เราเพิ่งสร้าง
        icon: 'bx-user-pin'
      },
      {
        label: 'Articles Management',
        href: '/admin/articles', // 👈 Path ที่เราเพิ่งสร้าง
        icon: 'bx-user-pin'
      },
    ]
  },
  {
    label: 'Todos',
    href: '/todos',
    icon: 'bx-check-square'
  },
  {
    label: 'Finance',
    href: '/finance',
    icon: 'bx-dollar-circle'
  },
  {
    label: 'Articles',
    href: '/articles',
    icon: 'bx-calendar'

  },

  {
    label: 'About',
    href: '/about',
    icon: 'bx-info-circle'
  },
]

export default verticalMenuData
