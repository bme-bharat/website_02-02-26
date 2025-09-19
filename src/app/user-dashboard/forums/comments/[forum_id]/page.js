import React from 'react'
import UserComments from './UserComments'

const page = async ({params}) => {
  const {forum_id} = await params
  return (
    <UserComments
      forum_id = {forum_id}
    />
  )
}

export default page