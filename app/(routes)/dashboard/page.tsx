import React from 'react'
import HistoryList from './_components/HistoryList';
import { Button } from '@/components/ui/button';
import DoctorsAgentList from './_components/DoctorsAgentList';
import AddDialog from './_components/AddDialog';

function Dashboard() {
  return (
    <div>
        <div className='flex items-center justify-between'>
            <h2 className='font-bold text-2xl'>my Dashboard</h2>
            <AddDialog/>
        </div>
        <HistoryList/>
        <DoctorsAgentList/>
    </div>
  )
}

export default Dashboard;
