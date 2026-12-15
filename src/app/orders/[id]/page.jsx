"use client"
import React from 'react'
import OrdersCommon from '../../../components/OrdersCommon'
import { useParams } from 'next/navigation';

function page() {
  const params = useParams();
  const orderId = params?.id
  return (
    <div>
      <OrdersCommon status={orderId}/>
    </div>
  )
}

export default page