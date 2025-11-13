// Type Imports
import type { ChildrenType } from '@core/types'

// Component Imports
import Providers from '@components/Providers'
import BlankLayout from '@layouts/BlankLayout'

// Util Imports
import { getMode, getSettingsFromCookie, getSystemMode } from '@core/utils/serverHelpers'

// Toast Container Import
import { ToastContainer } from 'react-toastify'

type Props = ChildrenType

const Layout = async (props: Props) => {
  const { children } = props

  // Vars
  const direction = 'ltr' // Or get from settings
  const mode = await getMode()
  const settings = await getSettingsFromCookie()
  const systemMode = await getSystemMode()

  return (
    <div>
      <Providers direction={direction} settings={settings} mode={mode}>
        <BlankLayout systemMode={systemMode}>{children}</BlankLayout>
      </Providers>
      <ToastContainer />
    </div>
  )
}

export default Layout
