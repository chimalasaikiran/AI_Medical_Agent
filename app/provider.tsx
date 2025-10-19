"use client"

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useUser } from '@clerk/nextjs'
import { UserDetailContext } from '@/context/UserDetailContext'

export type UserDetail = {
  name: string
  email: string
  credits: number
}

const Provider = ({
  children,
}: Readonly<{
  children: React.ReactNode
}>) => {
  const { user, isSignedIn } = useUser()
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null)

  useEffect(() => {
    const createNewUser = async () => {
      try {
        const result = await axios.post('/api/users')
        console.log('User fetched:', result.data)
        setUserDetail(result.data)
      } catch (err) {
        console.error('Error creating user:', err)
      }
    }

    if (isSignedIn && !userDetail) {
      createNewUser()
    }
  }, [isSignedIn]) // Run once when user signs in

  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
      {children}
    </UserDetailContext.Provider>
  )
}

export default Provider
