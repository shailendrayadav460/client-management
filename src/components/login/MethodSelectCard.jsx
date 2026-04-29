import React from 'react';
import { Mic, Keyboard, ShieldCheck, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

const MethodSelectCard = ({ onSelectMethod }) => {
  return (
    <Card className="w-full max-w-sm p-10 space-y-8 animate-in fade-in zoom-in duration-700 shadow-[0_25px_70px_-15px_rgba(249,115,22,0.2)] border-0 ring-1 ring-white/50 bg-white/80 backdrop-blur-2xl relative overflow-hidden rounded-[2.5rem]">

      {/* Decorative Background Elements */}
      <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-400 via-rose-500 to-purple-500 shadow-[0_2px_10px_rgba(249,115,22,0.3)]" />
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-orange-400/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-rose-400/10 rounded-full blur-3xl animate-pulse delay-700" />

      <div className="text-center space-y-7 relative z-10">
        {/* Logo Section */}
        <div className="relative inline-block group">
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-400/30 to-rose-400/30 rounded-[2.2rem] blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60 group-hover:opacity-100" />
          <div className="w-32 h-32 bg-white rounded-[2.2rem] flex items-center justify-center mx-auto shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] border border-white/80 p-6 relative transform hover:scale-[1.03] hover:-translate-y-1 transition-all duration-500 ease-out">
            <img
              src="https://life.avertisystems.com/favicons/averti-favicon.png"
              alt="Logo"
              className="w-full h-full object-contain filter drop-shadow-sm group-hover:drop-shadow-md transition-all duration-500"
              onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<span class="text-4xl">✨</span>'; }}
            />
          </div>
          <div className="absolute -top-2 -right-2 bg-white rounded-full p-1.5 shadow-lg border border-orange-100 animate-in zoom-in duration-500 delay-300">
            <Sparkles className="w-4 h-4 text-orange-400 fill-orange-400" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-[2.5rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-gray-900 to-gray-700 tracking-tighter leading-none">
            Welcome Back
          </h1>
          <p className="text-gray-500 leading-relaxed text-[0.95rem] font-medium max-w-[80%] mx-auto">
            Your personal life navigator is ready.
          </p>
        </div>
      </div>

      <div className="space-y-5 pt-2">
        {/* Manual Login - Primary Option */}
        <Button
          variant="primary"
          onClick={() => onSelectMethod('manual')}
          className="h-24 w-full flex-col gap-2 items-start pl-8 pr-6 shadow-[0_8px_30px_-4px_rgba(249,115,22,0.4)] hover:shadow-[0_15px_35px_-5px_rgba(249,115,22,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border border-orange-400/30 bg-gradient-to-br from-orange-500 via-orange-600 to-rose-600 relative overflow-hidden group rounded-3xl"
        >
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
            <Keyboard size={80} />
          </div>

          <div className="flex flex-col items-start relative z-10 w-full">
            <div className="flex items-center justify-between w-full">
              <span className="font-bold tracking-tight text-xl text-white">Manual Login</span>
              <div className="bg-white/20 rounded-full p-1 group-hover:bg-white/30 transition-colors">
                <Keyboard className="w-5 h-5 text-white" />
              </div>
            </div>
            <span className="text-[13px] font-medium text-orange-100/90 mt-0.5">Email, Phone or Username</span>
          </div>
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200/60 dashed" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-widest">
            <span className="bg-white/50 px-4 text-gray-400 font-bold backdrop-blur-sm rounded-full">or</span>
          </div>
        </div>

        {/* Voice Login - Secondary Option */}
        <Button
          variant="secondary"
          onClick={() => onSelectMethod('voice_assist')}
          className="h-[4.5rem] w-full text-left justify-start pl-2 pr-4 group border-transparent hover:border-orange-200/50 bg-gray-50/80 hover:bg-orange-50/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 rounded-2xl overflow-visible"
        >
          <div className="p-3.5 bg-white rounded-xl text-orange-500 shadow-md shadow-orange-500/10 mr-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 group-hover:text-orange-600 ring-1 ring-orange-50">
            <Mic size={22} className="fill-current" />
          </div>
          <div className="flex flex-col items-start flex-1">
            <span className="font-bold text-gray-700 group-hover:text-orange-900 transition-colors text-base">Login with Voice</span>
            <span className="text-[11px] text-gray-400 font-medium group-hover:text-orange-600/70">Fast & Secure Authentication</span>
          </div>
        </Button>
      </div>

      <p className="text-center text-[10px] text-gray-400 pt-2 flex items-center justify-center gap-1.5 font-bold tracking-widest opacity-70 group cursor-default">
        <ShieldCheck size={12} className="text-green-500 group-hover:scale-110 transition-transform" /> BANK-GRADE SECURITY
      </p>
    </Card>
  );
};

export { MethodSelectCard };
export default MethodSelectCard;
