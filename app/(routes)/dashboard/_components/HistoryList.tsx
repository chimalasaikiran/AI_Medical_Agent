"use client"
import React, { useState } from 'react'
import Image from 'next/image';
import AddDialog from './AddDialog';

function HistoryList() {
    const[historyList,setHistory] = useState([]);
  return (
    <div className='mt-5'>
      {historyList.length == 0?
      <div className='flex flex-col justify-center items-center p-7 border border-dashed rounded-2xl border-2'>
        <Image src={'/medical-assistance.png'} alt='Empty' width={150} height={150} />
        <h2 className='font-bold text-xl mt-2'>No Recent Consultations</h2>
        <p>It's Looks like you haven't consulted with any Doctors Yet.</p>
        <AddDialog/>
      </div>
      :
      <div>List</div>
}
    </div>
  )
}

export default HistoryList
