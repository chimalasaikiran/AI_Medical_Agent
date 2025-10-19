"use client"

import React, { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ArrowRight, Loader2 } from 'lucide-react'
import axios from 'axios'
import DoctorsAgentsCards, { doctorAgent } from './DoctorsAgentsCards'
import SuggestDoctorCard from './SuggestDoctorCard'
import { useRouter } from 'next/navigation';


function AddDialog() {
    const [note, setNote] = useState<string>();
    const [loading,setLoading] = useState(false);
    const [suggestDoctors, setsuddestDocotors] = useState<doctorAgent[]>([]);
    const [SelectedDoctor,setSelectedDoctor] = useState<doctorAgent>();
    const router = useRouter();

   const OnClickNext = async () => {
    try {
        setLoading(true);
        const result = await axios.post('/api/suggest-doctors', { notes: note });

        const doctorsArray = result.data?.doctors;
        if (Array.isArray(doctorsArray)) {
            setsuddestDocotors(doctorsArray);
        } else {
            console.error("API response is not an array:", result.data);
            setsuddestDocotors([]);
        }
    } catch (error) {
        console.error("API Error:", error);
        setsuddestDocotors([]);
    } finally {
        setLoading(false);
    }
};

  const onStartConsultation=async()=>{
    //All Info save in Database
    setLoading(true);
   const result = await axios.post("/api/session-chat", {
     notes: note,
     selectedDoctor: SelectedDoctor,  // this should be a valid object
});

    console.log(result.data);
    if(result.data?.sessionId){
        console.log(result.data.sessionId);
        //Route new Conserations Screen
         router.push('/dashboard/medical-agent/'+result.data.sessionId)
    }
      setLoading(false);

  }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className=' mt-2'>+ Start Consultations</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Basic Details</DialogTitle>
                    <DialogDescription asChild>

                       {suggestDoctors.length === 0 ? <div>
                            <h2>Add Symptoms or Any Other Details</h2>
                            <Textarea
                                placeholder='Add Details here...'
                                className='h-[200px] mt-1'
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </div> : <div>
                                <h2>Select the Doctor</h2>
                        <div className='grid grid-cols-2 gap-5'>
                            {/* suggestDoctors */}
                            {suggestDoctors.map((doctor, index) => (
                               <SuggestDoctorCard 
                      doctorAgent={doctor} key={index} setSelectedDoctor={setSelectedDoctor} 
                      //@ts-ignore
                      SelectedDoctor={SelectedDoctor}
/>

                            ))}
                        </div> 
                        </div>}

                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant='outline'>Cancel</Button>
                    </DialogClose>
{suggestDoctors.length === 0 ? <Button disabled={!note || loading} onClick={() => OnClickNext()}>
    Next {loading ? <Loader2 className='animate-spin' />
        : <ArrowRight />}</Button> : <Button disabled={loading || !SelectedDoctor}  onClick={()=>onStartConsultation()}>Start Consultation
        {loading ? <Loader2 className='animate-spin' />
        : <ArrowRight />}</Button>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default AddDialog
