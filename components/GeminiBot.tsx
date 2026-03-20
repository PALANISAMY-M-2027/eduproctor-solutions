
import React, { useState, useRef, useEffect } from 'react';
import { chatWithSystem } from '../services/geminiService';

interface GeminiBotProps {
  systemData: any;
}

const GeminiBot: React.FC<GeminiBotProps> = ({ systemData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: 'Hello! I am your Record Assistant. Ask me anything about student performance, attendance patterns, or specific proctoring data.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const response = await chatWithSystem(userMsg, systemData);
    setMessages(prev => [...prev, { role: 'bot', text: response || "I'm sorry, I couldn't process that query." }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="w-80 md:w-96 bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-slideUp">
          <header className="bg-indigo-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <i className="fa-solid fa-robot"></i>
              </div>
              <span className="font-bold">EduProctor AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-500 rounded-full p-1 transition-colors">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </header>

          <div ref={scrollRef} className="h-96 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-700 shadow-sm rounded-tl-none border border-slate-100'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-slate-500 shadow-sm rounded-2xl rounded-tl-none border border-slate-100 px-4 py-2 text-sm flex gap-1">
                   <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                   <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                   <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about records..."
                className="w-full px-4 py-2 bg-slate-100 rounded-full pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
              <button onClick={handleSend} className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-600 hover:text-indigo-800">
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all flex items-center justify-center text-2xl"
        >
          <i className="fa-solid fa-robot"></i>
        </button>
      )}
    </div>
  );
};

export default GeminiBot;
