// Next Imports
import type { Metadata } from 'next'

// Component Imports
import Login from '@views/Login'
import NoSsrWrapper from '@/components/NoSsrWrapper'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = () => {
  return (
    <NoSsrWrapper>
      <Login />
    </NoSsrWrapper>

  )
}

export default LoginPage
