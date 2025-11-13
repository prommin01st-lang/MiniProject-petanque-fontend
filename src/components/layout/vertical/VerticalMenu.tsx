// MUI Imports
import { useTheme } from '@mui/material/styles'

// Third-party Imports
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'
import type { VerticalMenuDataType } from '@/types/menuTypes'

// Component Imports
import { Menu, MenuItem } from '@menu/vertical-menu'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'


// Styled Component Imports
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'
import { GenerateVerticalMenu } from '@/components/GenerateMenu'
import verticalMenuData from '@/data/navigation/verticalMenuData'
import { useAuth } from '@/contexts/AuthContext'
import { useMemo } from 'react'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

type Props = {
  scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
}


const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='bx-chevron-right' />
  </StyledVerticalNavExpandIcon>
)

const VerticalMenu = ({ scrollMenu }: Props) => {
  // Hooks
  const theme = useTheme()
  const verticalNavOptions = useVerticalNav()
  const { user } = useAuth() // 👈 4. [เพิ่ม] ดึง User (ที่มี Role) ออกมา

  // Vars
  const { transitionDuration, isBreakpointReached } = verticalNavOptions

  const filteredMenuData = useMemo(() => {
    const userRoles = user?.role || [] // 👈 ดึง Role ของ User
    // ฟังก์ชันสำหรับกรองเมนู
    const filterData = (data: VerticalMenuDataType[]): VerticalMenuDataType[] => {
      return data.reduce((acc: VerticalMenuDataType[], item) => {

        // 1. ✍️ ตรวจสอบสิทธิ์ (Roles) ก่อน
        // (เช็คว่ามี 'roles' และ User มีสิทธิ์หรือไม่)
        if (item.roles && !item.roles.some((role: string) => userRoles.includes(role))) {
          return acc // 👈 ถ้า "ไม่มีสิทธิ์" ให้ "ตัดทิ้ง" (ข้ามไป)
        }

        // 2. ✍️ ตรวจสอบว่าเป็น Section หรือ SubMenu (ที่มี children)
        if ('children' in item && item.children) {

          // 3. กรองเมนูย่อยข้างใน
          const filteredChildren = filterData(item.children)

          // 4. ถ้ากรองแล้ว "เมนูย่อย" ไม่เหลือเลย ก็ไม่ต้องแสดง Dropdown/Section
          if (filteredChildren.length > 0) {
            acc.push({ ...item, children: filteredChildren })
          }
        }
        // 5. ✍️ ถ้าเป็นเมนูเดี่ยว (เช่น Home, About)
        else if ('href' in item) {
          // (เราเช็คสิทธิ์ไปแล้วในข้อ 1)
          acc.push(item)
        }

        return acc
      }, [])
    }

    return filterData(verticalMenuData()) // 👈 กรองข้อมูลจริง

  }, [user]) // 👈 กรองใหม่ทุกครั้งที่ User เปลี่ยน

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  return (
    // eslint-disable-next-line lines-around-comment
    /* Custom scrollbar instead of browser scroll, remove if you want browser scroll only */
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
          className: 'bs-full overflow-y-auto overflow-x-hidden',
          onScroll: (container: any) => scrollMenu(container, false)
        }
        : {
          options: { wheelPropagation: false, suppressScrollX: true },
          onScrollY: (container: any) => scrollMenu(container, true)
        })}
    >
      {/* Incase you also want to scroll NavHeader to scroll with Vertical Menu, remove NavHeader from above and paste it below this comment */}
      {/* Vertical Menu */}
      <Menu
        popoutMenuOffset={{ mainAxis: 27 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='bx-bxs-circle' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >

        <GenerateVerticalMenu menuData={filteredMenuData} />

      </Menu>

    </ScrollWrapper>
  )
}

export default VerticalMenu
