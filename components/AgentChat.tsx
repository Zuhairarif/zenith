
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { processNaturalLanguageCommand, speakResponse, processAudioCommand } from '../geminiService';
import { Task } from '../types';

interface AgentChatProps {
  tasks: Task[];
}

const AgentChat: React.FC<AgentChatProps> = ({ tasks }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'agent', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          setIsLoading(true);
          const responseText = await processAudioCommand(base64, 'audio/webm');
          setMessages(prev => [...prev, { role: 'agent', content: responseText }]);
          const audioBuffer = await speakResponse(responseText);
          playAudio(audioBuffer);
          setIsLoading(false);
        };
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) { console.error("Mic access denied"); }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);
    try {
      const responseText = await processNaturalLanguageCommand(userMsg, tasks);
      setMessages(prev => [...prev, { role: 'agent', content: responseText }]);
      setIsSpeaking(true);
      const audioBuffer = await speakResponse(responseText.substring(0, 400));
      playAudio(audioBuffer);
    } finally { setIsLoading(false); }
  };

  const playAudio = (buffer: AudioBuffer) => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => setIsSpeaking(false);
    source.start(0);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] p-6 max-w-4xl mx-auto py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black uppercase">Vocal Core Interface</h1>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">Agent Status: {isSpeaking ? 'TRANSMITTING' : 'IDLE'}</p>
        </div>
        <div className="flex gap-4">
          <button 
            onMouseDown={startRecording} 
            onMouseUp={stopRecording}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 scale-125' : 'bg-zinc-800'}`}
          >
            {isRecording ? '⏹️' : '🎙️'}
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-8 mb-8 pr-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-6 rounded-2xl text-[13px] leading-relaxed ${m.role === 'user' ? 'bg-white text-black font-bold' : 'bg-zinc-900 text-zinc-100 border border-zinc-800'}`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {isLoading && <div className="text-[10px] font-black uppercase animate-pulse text-zinc-600">Cognitive Load Increasing...</div>}
      </div>

      <div className="flex gap-3 bg-zinc-950 p-2 rounded-2xl border border-zinc-800 shadow-2xl">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="TYPE COMMAND OR HOLD MIC TO SPEAK..."
          className="flex-1 h-12 bg-transparent px-6 text-[10px] font-black uppercase tracking-widest outline-none"
        />
        <button onClick={handleSend} className="px-8 h-12 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl">Execute</button>
      </div>
    </div>
  );
};

export default AgentChat;
