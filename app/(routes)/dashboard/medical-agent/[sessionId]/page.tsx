"use client"
import axios from 'axios';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { doctorAgent } from '../../_components/DoctorsAgentsCards';
import { Circle, Loader, PhoneCall, PhoneOff } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Vapi from '@vapi-ai/web';
import { Messages } from 'openai/resources/chat/completions.mjs';

type SessionDetail={
  id:number,
  notes:string,
  sessionId:string,
  report:JSON,
  selectedDoctor:doctorAgent,
  createdOn:string
}
type message={
  role:string,
  text:string
}

function MedicalVoiceAgent() {
const {sessionId } = useParams();
const [sessionDetail,setSessionDetail] = useState<SessionDetail>();
const [callStarted,setCallStarted] = useState(false);
const [vapiInstace,setVapiInstace]=useState<any>();
const [CurrentRoll,setCurrectRoll] = useState<String|null>();
const [liveTranscript,setLiveTranscript]=useState<String>();
const [message,setMessage]=useState<message[]>([]);
const [loading,setLoading] = useState(false);

   useEffect(() => {
  if (sessionId) {
    console.log( sessionId);
    GetSessionDetails();
  }
}, [sessionId]);


   const GetSessionDetails = async () => {
  try {
    const result = await axios.get('/api/session-chat?sessionId=' + sessionId);
    console.log(result.data);
    setSessionDetail(result.data);
  } catch (error) {
    console.error("Failed to fetch session details:", error);
  }
};

   const StartCall=()=>{
    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY!);
     setVapiInstace(vapi);
     console.log("VoiceId: ", sessionDetail?.selectedDoctor?.voiceId);
     console.log("AgentPrompt: ", sessionDetail?.selectedDoctor?.agentPrompt);
    const VapiAgentConfig={
      name:'AI Medical Doctor Voice Agent',
      firstMessage:"Hi there! I'M your AI Medical Assistant. How can i help to you ",
      transcriber:{
        provider:'assembly-ai',
        language:'en'
      },
      voice:{
        provider:'playht',
        voiceId:sessionDetail?.selectedDoctor?.voiceId
      },
      model:{
        provider:'openai',
        model:'gpt-4',
        messages:[
          {
            role:'system',
            content:sessionDetail?.selectedDoctor?.agentPrompt
          }
        ]
      }
    }
     vapi.start(process.env.NEXT_PUBLIC_VAPI_VOICE_ASSISTANTS_ID);
      // Listen for events
    vapi.on('call-start', () => {console.log('Call started')
        setCallStarted(true);
   });
    vapi.on('call-end', () => {
        setCallStarted(false);
      console.log('Call ended')

    });
    vapi.on('message', (message) => {
    if (message.type === 'transcript') {
      const {role,transcriptType,transcript} = message
    // console.log(`${message.role}: ${message.transcript}`);
    if(transcriptType=='partial'){
    setLiveTranscript(transcript);
    setCurrectRoll(role);
    }else if(transcriptType=='final'){
      setMessage((prev:any)=>[...prev,{role:role,text:transcript}])
       setLiveTranscript("");
       setCurrectRoll(null);
    }
  }
});
 vapi.on('speech-start', () => {
      console.log('Assistant started speaking');
      setCurrectRoll('Assistants');
    });
    vapi.on('speech-end', () => {
      console.log('Assistant stopped speaking');
      setCurrectRoll('user');
    });


   }
    const endCall = async() => {
      setLoading(true);
    if (!vapiInstace) return;
    vapiInstace.stop();

  vapiInstace.off('call-start');
  vapiInstace.off('call-end');
  vapiInstace.off('message');

    setCallStarted(false);
    setVapiInstace(null);
    const result = await GenerateReport();
    setLoading(false);

    
  };

  const GenerateReport=async()=>{
      const result=await axios.post('/api/medical-report',{
        messages:Messages,
        sessionDetail:sessionDetail,
        sessionId:sessionId
      });
      console.log("Report Generated: ", result.data);
      return result.data;
  }

  return (
    <div className='p-5 border rounded-3xl bg-secondary'>

      <div className='flex justify-between items-center'>
        <h2 className='p-1 px-2 border rounded-md flex gap-2 items-center'> 
          <Circle className={`h-4 w-4 rounded-full ${callStarted?'bg-green-500':'bg-red-500'}`}/> {callStarted?'Connected...':'Not Connected'}  </h2>
        <h2 className='font-bold text-xl text-gray-400'>00:00</h2>
      </div>

     {sessionDetail &&<div className='flex items-center flex-col mt-10'>
         <Image src={sessionDetail?.selectedDoctor?.image} alt={sessionDetail?.selectedDoctor?.specialist??''}
              width={120}
              height={120}
              className='h-[100px] w-[100px] object-cover rounded-full'
              />
              <h2 className='mt-2 text-lg'>{sessionDetail?.selectedDoctor?.specialist}</h2>
              <p className='text-sm text-gray-400'>AI Medical Voice Agent</p>

              <div className='mt-12 overflow-y-auto flex flex-col items-center px-10 md:px-28 lg:px-52 xl:px-72'>
                {message?.slice(-4).map((msg:message,index)=>(
                  <h2 className='text-gray-400 p-2' key={index}>{msg.role}:{msg.text}</h2>
                ))}
                {liveTranscript&&liveTranscript?.length>0 && <h2 className='text-lg '>{CurrentRoll}:{liveTranscript}</h2>}
              </div>
              {!callStarted ? (<Button className='mt-20' onClick={StartCall} disabled={loading}>
               {loading ? (
                 <Loader className='animate-spin'/>
               ) : (
                 <>
                   <PhoneCall/> Start Call
                 </>
               )}
              </Button>
              ):(
              <Button  variant={'destructive'} onClick={endCall} disabled={loading} > 
     {loading? <Loader className='animate-spin'/> : <PhoneOff/>} DisConnect</Button> 
     )}

      </div>}

    </div>
  )
}

export default MedicalVoiceAgent;
 