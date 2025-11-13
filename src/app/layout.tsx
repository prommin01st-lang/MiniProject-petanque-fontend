// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Context Imports - Use relative path
import { AuthProvider } from '../contexts/AuthContext'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Type Imports
import type { ChildrenType, Direction } from '@core/types'

// Util Imports
import { getMode, getSettingsFromCookie, getSystemMode } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

// Component Imports
import Providers from '@components/Providers'

// Toast Container Import
import { ToastContainer } from 'react-toastify'




import 'apexcharts/dist/apexcharts.css'; // 👈 1. [เพิ่ม] CSS ของ ApexCharts ที่นี่!

export const metadata = {
  title: 'Petanque Mini Project',
  description: 'Petanque Mini Project by Sneat'
}

const RootLayout = async ({ children }: ChildrenType) => {
  // Vars
  const direction: Direction = 'ltr'
  const mode = await getMode()
  const settings = await getSettingsFromCookie()
  const systemMode = await getSystemMode()

  return (
    <html id='__next' lang='en' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <AuthProvider>
          <Providers direction={direction} settings={settings} mode={mode}>
            <main className='flex-auto'>{children}</main>
          </Providers>
        </AuthProvider>

        <ToastContainer />
      </body>
    </html>
  )
}

export default RootLayout
