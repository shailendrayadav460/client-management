import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Send, Mic, MicOff, Settings, Trash2, Copy,
  Volume2, VolumeX, Calendar, CheckSquare, Mail,
  Clock, X, Eye, EyeOff, ChevronDown, Zap, Plus, AlertCircle, CheckCircle
} from 'lucide-react';

const cn = (...cls) => cls.filter(Boolean).join(' ');

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const hasTTS = 'speechSynthesis' in window;

// ─── Animated JARVIS Logo ────────────────────────────────────────────────────
function JarvisLogo({ size = 28, pulse = false }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: pulse ? 'spin 3s linear infinite' : 'none',
      boxShadow: '0 4px 16px rgba(255,107,53,0.45)',
      flexShrink: 0,
    }}>
      <div style={{
        width: size - 6, height: size - 6,
        borderRadius: '50%',
        background: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.38, fontWeight: 800,
        color: '#FF6B35',
        letterSpacing: '-1px',
        fontFamily: "'Poppins', sans-serif",
      }}>J</div>
    </div>
  );
}

// ─── Typing Dots ─────────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '12px 0' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#FF6B35',
          display: 'inline-block',
          animation: `bounce 1.2s ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

// ─── Credentials Modal ────────────────────────────────────────────────────────
function CredentialsModal({ open, onClose, credentials, onSave }) {
  const [creds, setCreds] = useState(credentials);
  const [showPass, setShowPass] = useState(false);
  const [activeTab, setActiveTab] = useState('services');

  const [n8nUsers, setN8nUsers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jarvis_n8n_users')) || [
        { id: 1, email: '', credName: '', credId: '', scope: 'Full', role: 'Agent user' }
      ];
    } catch {
      return [{ id: 1, email: '', credName: '', credId: '', scope: 'Full', role: 'Agent user' }];
    }
  });

  useEffect(() => { setCreds(credentials); }, [credentials]);

  const gmailOk = creds.gmail?.email && creds.gmail?.password;
  const calOk = creds.calendar?.email;

  const getDupIds = () => {
    const ids = n8nUsers.map(u => u.credId).filter(Boolean);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  };

  const userStatus = (u) => {
    const dups = getDupIds();
    if (!u.email || !u.credId) return { color: '#F59E0B', label: 'Incomplete', icon: '⚠' };
    if (dups.includes(u.credId)) return { color: '#EF4444', label: 'Shared cred!', icon: '✕' };
    return { color: '#FF6B35', label: 'Dynamic', icon: '✓' };
  };

  const set = (svc, key, val) =>
    setCreds(p => ({ ...p, [svc]: { ...p[svc], [key]: val } }));

  const setUser = (id, key, val) =>
    setN8nUsers(prev => prev.map(u => u.id === id ? { ...u, [key]: val } : u));

  const addUser = () =>
    setN8nUsers(prev => [...prev, {
      id: Date.now(), email: '', credName: '', credId: '', scope: 'Full', role: 'Agent user'
    }]);

  const removeUser = (id) =>
    setN8nUsers(prev => prev.filter(u => u.id !== id));

  const handleSave = () => {
    localStorage.setItem('jarvis_n8n_users', JSON.stringify(n8nUsers));
    onSave(creds, n8nUsers);
  };

  const allDynamic = n8nUsers.every(u => u.email && u.credId && !getDupIds().includes(u.credId));
  const issues = getDupIds().length > 0;

  if (!open) return null;

  const tabStyle = (t) => ({
    padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'Poppins', sans-serif", transition: 'all 0.2s',
    border: 'none',
    background: activeTab === t
      ? 'linear-gradient(135deg, #FF6B35, #FF3366)'
      : 'rgba(255,107,53,0.08)',
    color: activeTab === t ? '#fff' : '#999',
    boxShadow: activeTab === t ? '0 4px 12px rgba(255,107,53,0.3)' : 'none',
  });

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20, backdropFilter: 'blur(8px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#fff', borderRadius: 24, width: '100%', maxWidth: 560,
        maxHeight: '92vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(255,107,53,0.2), 0 8px 24px rgba(0,0,0,0.1)',
        animation: 'slideUp 0.25s ease',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
          padding: '20px 24px 16px',
          borderRadius: '24px 24px 0 0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px', fontFamily: "'Poppins', sans-serif" }}>
              API Credentials
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>Connect your services to JARVIS</div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            width: 34, height: 34, cursor: 'pointer', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>×</button>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 8, padding: '16px 24px',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <button style={tabStyle('services')} onClick={() => setActiveTab('services')}>
            🔑 Services
          </button>
          {/* <button style={tabStyle('n8n')} onClick={() => setActiveTab('n8n')}>
            ⚙ n8n Multi-User
            {issues && (
              <span style={{
                marginLeft: 6, background: 'rgba(239,68,68,0.2)', color: '#ef4444',
                borderRadius: 10, fontSize: 10, padding: '1px 6px',
              }}>!</span>
            )}
            {!issues && allDynamic && n8nUsers[0]?.credId && (
              <span style={{
                marginLeft: 6, background: 'rgba(255,255,255,0.3)', color: '#fff',
                borderRadius: 10, fontSize: 10, padding: '1px 6px',
              }}>✓</span>
            )}
          </button> */}
        </div>

        <div style={{ padding: '20px 24px' }}>
          {/* ── Tab: Services ── */}
          {activeTab === 'services' && (
            <>
              {[
                {
                  key: 'gmail', icon: '📧', label: 'Gmail', color: '#EA4335',
                  ok: gmailOk,
                  fields: [
                    { k: 'email', label: 'Gmail Address', type: 'email', ph: 'you@gmail.com' },
                    { k: 'password', label: 'App Password', type: showPass ? 'text' : 'password', ph: 'xxxx xxxx xxxx xxxx', toggle: true },
                  ]
                },
                {
                  key: 'calendar', icon: '📅', label: 'Google Calendar', color: '#4285F4',
                  ok: calOk,
                  fields: [
                    { k: 'email', label: 'Calendar Email', type: 'email', ph: 'you@gmail.com' },
                    { k: 'apiKey', label: 'API Key (optional)', type: 'password', ph: 'AIza...' },
                  ]
                }
              ].map(svc => (
                <div key={svc.key} style={{
                  background: svc.ok ? 'rgba(255,107,53,0.04)' : '#fafafa',
                  border: `1.5px solid ${svc.ok ? 'rgba(255,107,53,0.3)' : '#f0f0f0'}`,
                  borderRadius: 16, padding: 18, marginBottom: 14,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 10, background: svc.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                        boxShadow: `0 4px 10px ${svc.color}44`,
                      }}>{svc.icon}</div>
                      <span style={{ fontWeight: 600, color: '#1a1a2e', fontSize: 14, fontFamily: "'Poppins', sans-serif" }}>{svc.label}</span>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 20,
                      background: svc.ok ? 'rgba(255,107,53,0.12)' : 'rgba(245,158,11,0.1)',
                      color: svc.ok ? '#FF6B35' : '#F59E0B',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                      {svc.ok ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>

                  {svc.fields.map(f => (
                    <div key={f.k} style={{ marginBottom: 12 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#888', marginBottom: 6 }}>
                        {f.label}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={f.type}
                          value={creds[svc.key]?.[f.k] || ''}
                          onChange={e => set(svc.key, f.k, e.target.value)}
                          placeholder={f.ph}
                          style={{
                            width: '100%', background: '#fff',
                            border: '1.5px solid #e8e8e8',
                            borderRadius: 10, padding: f.toggle ? '9px 40px 9px 12px' : '9px 12px',
                            color: '#1a1a2e', fontSize: 13, fontFamily: "'Poppins', sans-serif",
                            outline: 'none', boxSizing: 'border-box',
                          }}
                        />
                        {f.toggle && (
                          <button onClick={() => setShowPass(p => !p)} style={{
                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                            background: 'none', border: 'none', cursor: 'pointer', color: '#aaa',
                            display: 'flex', alignItems: 'center',
                          }}>
                            {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}

          {/* ── Tab: n8n Multi-User ── */}
          {activeTab === 'n8n' && (
            <>
              <div style={{
                background: 'rgba(255,107,53,0.06)',
                border: '1.5px solid rgba(255,107,53,0.2)',
                borderRadius: 12, padding: '10px 14px', marginBottom: 16,
                fontSize: 12, color: '#FF6B35', lineHeight: 1.7,
              }}>
                Each user needs a <strong>unique Gmail OAuth2 credential</strong> in n8n.
                Pass <code style={{ background: 'rgba(255,107,53,0.1)', padding: '1px 5px', borderRadius: 4 }}>credentialId</code> in{' '}
                <code style={{ background: 'rgba(255,107,53,0.1)', padding: '1px 5px', borderRadius: 4 }}>$json</code> from the parent workflow.
              </div>

              {issues && (
                <div style={{
                  background: 'rgba(239,68,68,0.06)',
                  border: '1.5px solid rgba(239,68,68,0.25)',
                  borderRadius: 10, padding: '8px 14px', marginBottom: 14,
                  fontSize: 12, color: '#EF4444', display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <span style={{ fontSize: 14 }}>⚠</span>
                  Duplicate credential IDs detected — users will share the same Gmail account.
                </div>
              )}

              {n8nUsers.map((u, idx) => {
                const st = userStatus(u);
                return (
                  <div key={u.id} style={{
                    background: '#fafafa',
                    border: `1.5px solid ${st.label === 'Dynamic' ? 'rgba(255,107,53,0.25)' : st.label === 'Shared cred!' ? 'rgba(239,68,68,0.3)' : '#f0f0f0'}`,
                    borderRadius: 14, padding: 16, marginBottom: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%',
                          background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700, color: 'white',
                          boxShadow: '0 4px 10px rgba(255,107,53,0.35)',
                        }}>
                          {u.email ? u.email[0].toUpperCase() : (idx + 1)}
                        </div>
                        <span style={{ fontSize: 13, color: '#666', fontWeight: 500 }}>User {idx + 1}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                          background: st.label === 'Dynamic' ? 'rgba(255,107,53,0.12)' : st.label === 'Shared cred!' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                          color: st.color, display: 'flex', alignItems: 'center', gap: 4,
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                          {st.label}
                        </span>
                        {n8nUsers.length > 1 && (
                          <button onClick={() => removeUser(u.id)} style={{
                            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                            borderRadius: 6, width: 24, height: 24, cursor: 'pointer',
                            color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                          }}>×</button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      {[
                        { k: 'email', label: 'User Email', ph: 'user@example.com', type: 'email' },
                        { k: 'credName', label: 'n8n Credential Name', ph: 'Gmail account 3', type: 'text' },
                        { k: 'credId', label: 'n8n Credential ID', ph: 'wTe02zExd8egNHCW', type: 'text' },
                        { k: 'scope', label: 'Gmail Scope', ph: '', type: 'select', options: ['Full', 'Send only', 'Read only', 'Draft only'] },
                      ].map(f => (
                        <div key={f.k}>
                          <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#888', marginBottom: 5 }}>{f.label}</label>
                          {f.type === 'select' ? (
                            <select value={u[f.k] || ''} onChange={e => setUser(u.id, f.k, e.target.value)} style={{
                              width: '100%', background: '#fff', border: '1.5px solid #e8e8e8',
                              borderRadius: 8, padding: '7px 10px', color: '#1a1a2e', fontSize: 12, fontFamily: "'Poppins', sans-serif", outline: 'none',
                            }}>
                              {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          ) : (
                            <input type={f.type} value={u[f.k] || ''} onChange={e => setUser(u.id, f.k, e.target.value)} placeholder={f.ph} style={{
                              width: '100%', background: '#fff',
                              border: `1.5px solid ${f.k === 'credId' && getDupIds().includes(u.credId) ? 'rgba(239,68,68,0.5)' : '#e8e8e8'}`,
                              borderRadius: 8, padding: '7px 10px', color: '#1a1a2e', fontSize: 12, fontFamily: "'Poppins', sans-serif", outline: 'none', boxSizing: 'border-box',
                            }} />
                          )}
                        </div>
                      ))}
                    </div>

                    {u.credId && !getDupIds().includes(u.credId) && (
                      <div style={{ marginTop: 8, fontSize: 10, color: '#FF6B35', opacity: 0.8 }}>
                        ✓ Unique credential — this user will send from their own Gmail account
                      </div>
                    )}
                    {u.credId && getDupIds().includes(u.credId) && (
                      <div style={{ marginTop: 8, fontSize: 10, color: '#ef4444' }}>
                        ✕ This credential ID is shared with another user — emails will conflict
                      </div>
                    )}
                  </div>
                );
              })}

              <button onClick={addUser} style={{
                width: '100%', padding: '10px', borderRadius: 12,
                border: '1.5px dashed rgba(255,107,53,0.35)',
                background: 'transparent', color: '#FF6B35',
                fontSize: 13, cursor: 'pointer', fontFamily: "'Poppins', sans-serif",
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                transition: 'all 0.2s', marginBottom: 4,
              }}>
                <Plus size={14} /> Add another user
              </button>

              {n8nUsers.some(u => u.credId) && (
                <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                  {[
                    { label: 'Users', val: n8nUsers.length, color: '#1a1a2e' },
                    { label: 'Unique creds', val: new Set(n8nUsers.map(u => u.credId).filter(Boolean)).size, color: '#FF6B35' },
                    { label: 'Conflicts', val: n8nUsers.filter(u => getDupIds().includes(u.credId)).length, color: getDupIds().length > 0 ? '#ef4444' : '#FF6B35' },
                  ].map(m => (
                    <div key={m.label} style={{
                      background: '#fafafa', border: '1.5px solid #f0f0f0',
                      borderRadius: 12, padding: '10px 12px', textAlign: 'center',
                    }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: m.color, fontFamily: "'Poppins', sans-serif" }}>{m.val}</div>
                      <div style={{ fontSize: 10, color: '#aaa', marginTop: 2 }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px 20px',
          borderTop: '1px solid #f0f0f0',
          display: 'flex', gap: 10, justifyContent: 'flex-end',
        }}>
          <button onClick={onClose} style={{
            padding: '9px 18px', borderRadius: 20,
            border: '1.5px solid #e8e8e8',
            background: 'transparent', color: '#888', cursor: 'pointer', fontSize: 13, fontFamily: "'Poppins', sans-serif",
          }}>Cancel</button>
          <button onClick={handleSave} style={{
            padding: '9px 24px', borderRadius: 20,
            background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
            border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13,
            fontFamily: "'Poppins', sans-serif",
            boxShadow: '0 4px 14px rgba(255,107,53,0.4)',
          }}>Save Credentials</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function Assistant() {
  const navigate = useNavigate();

  const [messages, setMessages] = useState([{
    id: 1, role: 'assistant',
    text: "Systems online. I'm JARVIS — your AI assistant. How can I help you today?",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showCredentials, setShowCredentials] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('https://n8n.avertisystems.com/webhook/voice-crm');
  const [userName, setUserName] = useState('User');
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [n8nUsers, setN8nUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jarvis_n8n_users')) || []; }
    catch { return []; }
  });
  const [credentials, setCredentials] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jarvis_credentials')) || {
        gmail: { email: '', password: '' }, calendar: { email: '', apiKey: '' },
      };
    } catch { return { gmail: { email: '', password: '' }, calendar: { email: '', apiKey: '' } }; }
  });

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const recRef = useRef(null);
  const userIdRef = useRef('u_' + Math.random().toString(36).substr(2, 8));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false; rec.interimResults = false; rec.lang = 'en-US';
    rec.onresult = e => {
      const t = e.results[0][0].transcript;
      setInput(t); setIsListening(false);
      setTimeout(() => handleSendText(t), 100);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recRef.current = rec;
  }, []);

  const stopSpeech = useCallback(() => {
    if (hasTTS) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id, text) => {
    if (!hasTTS) return;
    stopSpeech(); setSpeakingId(id);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.93;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(x => x.lang.startsWith('en'));
    if (v) u.voice = v;
    u.onend = u.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(u);
  }, [stopSpeech]);

  const toggleSpeak = useCallback((id, text) => {
    if (speakingId === id) { stopSpeech(); return; }
    speak(id, text);
  }, [speakingId, speak, stopSpeech]);

  const toggleMic = () => {
    if (!SR) { alert('Voice recognition is only available in Chrome.'); return; }
    if (isListening) {
      try { recRef.current?.stop(); } catch {}
      setIsListening(false);
    } else {
      stopSpeech();
      try { recRef.current?.start(); setIsListening(true); } catch {}
    }
  };

  const getActiveN8nCred = () => {
    if (!n8nUsers.length) return null;
    const match = n8nUsers.find(u =>
      u.email?.toLowerCase().includes(userName.toLowerCase()) ||
      u.email === credentials.gmail?.email
    );
    return match || n8nUsers[0];
  };

  const handleSendText = async (text) => {
    if (!text?.trim()) return;
    const newMsg = {
      id: Date.now(), role: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setInput(''); setIsTyping(true); stopSpeech();

    try {
      const url = webhookUrl.trim();
      if (!url || url.includes('your-webhook')) throw new Error('Please set your webhook URL in settings ⚙️');
      const activeCred = getActiveN8nCred();

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userIdRef.current, user_name: userName || 'User',
          role: 'user', text: text.trim(), timestamp: new Date().toISOString(),
          credentials,
          credentialId: activeCred?.credId || '',
          credentialName: activeCred?.credName || '',
          userEmail: activeCred?.email || credentials.gmail?.email || '',
          gmailScope: activeCred?.scope || 'Full',
          n8nUsers: n8nUsers.map(u => ({
            email: u.email, credentialId: u.credId,
            credentialName: u.credName, scope: u.scope, role: u.role,
          })),
        }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      const reply = data.response_text || data.output || data.text || 'No response received.';
      const mid = Date.now() + 1;
      setMessages(prev => [...prev, {
        id: mid, role: 'assistant', text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
      setIsTyping(false);
      if (autoPlay) setTimeout(() => speak(mid, reply), 300);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'assistant',
        text: '⚠️ ' + err.message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
      setIsTyping(false);
    }
  };

  const handleSend = () => handleSendText(input);
  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleSaveCredentials = (creds, users) => {
    setCredentials(creds); setN8nUsers(users);
    localStorage.setItem('jarvis_credentials', JSON.stringify(creds));
    localStorage.setItem('jarvis_n8n_users', JSON.stringify(users));
    setShowCredentials(false);

    const uniqueIds = new Set(users.map(u => u.credId).filter(Boolean)).size;
    const total = users.filter(u => u.credId).length;
    const allDynamic = total > 0 && uniqueIds === total;

    const mid = Date.now();
    setMessages(prev => [...prev, {
      id: mid, role: 'assistant',
      text: allDynamic
        ? `✅ Credentials saved! Gmail + Calendar connected. ${total} user(s) have unique n8n credentials — multi-user email routing is fully dynamic.`
        : `✅ Credentials saved! ${total > 0 ? `${uniqueIds}/${total} n8n credentials are unique — check for conflicts.` : ''}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  const quickActions = [
    { label: 'Check Inbox', icon: Mail, prompt: 'Check my Gmail inbox and summarize unread emails' },
    { label: 'Send Email', icon: Send, prompt: 'Help me send an email' },
    { label: 'Schedule Meeting', icon: Calendar, prompt: 'Schedule a meeting on my Google Calendar' },
    { label: 'Create Task', icon: CheckSquare, prompt: 'Create a task for today' },
    { label: 'Reschedule', icon: Clock, prompt: 'Help me reschedule a meeting' },
  ];

  const credentialsOk = credentials.gmail?.email && credentials.gmail?.password;
  const n8nOk = n8nUsers.length > 0 && n8nUsers.some(u => u.credId);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bounce {
          0%,100%{transform:translateY(0);opacity:.5}
          50%{transform:translateY(-5px);opacity:1}
        }
        @keyframes slideUp {
          from{opacity:0;transform:translateY(20px)}
          to{opacity:1;transform:translateY(0)}
        }
        @keyframes fadeIn {
          from{opacity:0;transform:translateY(8px)}
          to{opacity:1;transform:translateY(0)}
        }
        @keyframes glowPulse {
          0%,100%{box-shadow:0 4px 16px rgba(255,107,53,0.3)}
          50%{box-shadow:0 4px 28px rgba(255,107,53,0.6)}
        }
        .msg-anim { animation: fadeIn 0.25s ease; }
        .quick-btn:hover {
          background: linear-gradient(135deg, rgba(255,107,53,0.12), rgba(255,51,102,0.08)) !important;
          border-color: rgba(255,107,53,0.35) !important;
          color: #FF6B35 !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(255,107,53,0.15) !important;
        }
        .quick-btn:active { transform: scale(0.96); }
        .action-btn { opacity:0; }
        .msg-row:hover .action-btn { opacity:1 !important; }
        textarea::-webkit-scrollbar { width:4px; }
        textarea::-webkit-scrollbar-thumb { background:rgba(255,107,53,0.2); border-radius:2px; }
        .messages-scroll::-webkit-scrollbar { width:4px; }
        .messages-scroll::-webkit-scrollbar-thumb { background:rgba(255,107,53,0.2); border-radius:2px; }
        input:focus, textarea:focus, select:focus {
          border-color: rgba(255,107,53,0.5) !important;
          box-shadow: 0 0 0 3px rgba(255,107,53,0.08) !important;
          outline: none;
        }
        .send-btn-main { transition: all 0.2s; }
        .send-btn-main:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 6px 20px rgba(255,107,53,0.45);
        }
        .send-btn-main:active:not(:disabled) { transform: scale(0.95); }
        .header-btn:hover {
          background: rgba(255,255,255,0.25) !important;
          transform: translateY(-1px);
        }
      `}</style>

      <div style={{
        display: 'flex', flexDirection: 'column', height: '100vh',
        background: '#f7f7fb',
        fontFamily: "'Poppins', sans-serif",
        color: '#1a1a2e', overflow: 'hidden',
      }}>

        {/* ── Header ── */}
        <div style={{
          background: 'linear-gradient(135deg, #FF6B35 0%, #FF3366 100%)',
          padding: '14px 18px',
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
          position: 'relative', zIndex: 10,
          boxShadow: '0 4px 20px rgba(255,107,53,0.35)',
        }}>
          <JarvisLogo size={36} pulse={isTyping} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: '#fff', letterSpacing: 2 }}>JARVIS</span>
              <span style={{
                fontSize: 9, fontWeight: 700, color: '#FF6B35',
                background: '#fff',
                padding: '2px 7px', borderRadius: 6, letterSpacing: 1,
              }}>AI</span>
              <span style={{
                fontSize: 10, color: 'rgba(255,255,255,0.85)',
                display: 'flex', alignItems: 'center', gap: 3,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%', background: '#7FFFD4',
                  display: 'inline-block', boxShadow: '0 0 6px #7FFFD4',
                  animation: 'glowPulse 2s infinite',
                }} />
                ACTIVE
              </span>
            </div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 1 }}>Personal AI Assistant</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button className="header-btn"
              onClick={() => setShowUrlBar(p => !p)}
              style={{
                background: showUrlBar ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)',
                border: 'none', borderRadius: 10, padding: '7px 12px',
                color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: "'Poppins', sans-serif",
                display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
                fontWeight: 500,
              }}
            >
              <Settings size={13} /> Config
            </button>

            <button className="header-btn"
              onClick={() => setShowCredentials(true)}
              style={{
                background: credentialsOk ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)',
                border: 'none', borderRadius: 10, padding: '7px 12px',
                color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: "'Poppins', sans-serif",
                display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
                fontWeight: 500,
              }}
            >
              🔑 Creds
              {n8nOk && (
                <span style={{
                  fontSize: 9, background: 'rgba(255,255,255,0.3)', color: '#fff',
                  borderRadius: 8, padding: '1px 5px', marginLeft: 2,
                }}>
                  {n8nUsers.filter(u => u.credId).length}u
                </span>
              )}
            </button>

            <button className="header-btn"
              onClick={() => { stopSpeech(); setMessages([]); }}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none', borderRadius: 10, padding: '7px 12px', color: '#fff',
                fontSize: 12, cursor: 'pointer', fontFamily: "'Poppins', sans-serif",
                display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
                fontWeight: 500,
              }}
            >
              <Trash2 size={13} /> New
            </button>
          </div>
        </div>

        {/* ── Config Bar ── */}
        {showUrlBar && (
          <div style={{
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
            padding: '12px 18px',
            display: 'flex', gap: 8, alignItems: 'center',
            animation: 'fadeIn 0.2s ease',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          }}>
            <input
              value={webhookUrl}
              onChange={e => setWebhookUrl(e.target.value)}
              placeholder="Webhook URL"
              style={{
                flex: 1, background: '#f7f7fb', border: '1.5px solid #e8e8e8',
                borderRadius: 10, padding: '8px 14px',
                color: '#1a1a2e', fontSize: 12, fontFamily: "'Poppins', sans-serif",
              }}
            />
            <input
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder="Your name"
              style={{
                width: 110, background: '#f7f7fb', border: '1.5px solid #e8e8e8',
                borderRadius: 10, padding: '8px 14px',
                color: '#1a1a2e', fontSize: 12, fontFamily: "'Poppins', sans-serif",
              }}
            />
          </div>
        )}

        {/* ── Messages ── */}
        <div className="messages-scroll" style={{
          flex: 1, overflowY: 'auto', padding: '20px 14px',
          scrollBehavior: 'smooth',
        }}>

          {messages.length === 0 && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', height: '100%', gap: 20, textAlign: 'center',
            }}>
              {/* Hero card */}
              <div style={{
                background: 'linear-gradient(135deg, #FF6B35 0%, #FF3366 100%)',
                borderRadius: 32, padding: '32px 40px',
                boxShadow: '0 12px 40px rgba(255,107,53,0.35)',
              }}>
                <JarvisLogo size={72} />
                <div style={{ fontSize: 36, fontWeight: 800, color: '#fff', letterSpacing: 4, marginTop: 12 }}>JARVIS</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>Your AI assistant. Ask anything.</div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 380 }}>
                {quickActions.map((a, i) => (
                  <button key={i} className="quick-btn" onClick={() => handleSendText(a.prompt)} style={{
                    padding: '8px 16px', border: '1.5px solid #e8e8e8',
                    borderRadius: 20, background: '#fff', color: '#888',
                    fontSize: 12, cursor: 'pointer', fontFamily: "'Poppins', sans-serif",
                    display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s',
                    fontWeight: 500, boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  }}>
                    <a.icon size={12} /> {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.length > 0 && (
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <span style={{
                fontSize: 10, color: '#bbb', background: '#fff',
                padding: '4px 14px', borderRadius: 12, letterSpacing: 1,
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}>
                TODAY {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className="msg-row msg-anim" style={{
              maxWidth: 680, margin: '0 auto 8px',
              padding: '2px 6px',
              display: 'flex', gap: 10, alignItems: 'flex-start',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}>
              {msg.role === 'assistant' && <JarvisLogo size={30} />}
              {msg.role === 'user' && (
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(255,107,53,0.35)',
                }}>
                  {(userName[0] || 'U').toUpperCase()}
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    display: 'inline-block', maxWidth: '88%',
                    fontSize: 14, lineHeight: 1.7,
                    whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                    ...(msg.role === 'user' ? {
                      background: 'linear-gradient(135deg, #FF6B35, #FF3366)',
                      color: '#fff',
                      padding: '10px 16px', borderRadius: '18px 18px 4px 18px',
                      boxShadow: '0 4px 16px rgba(255,107,53,0.3)',
                    } : {
                      background: '#fff', color: '#333',
                      padding: '12px 16px', borderRadius: '18px 18px 18px 4px',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                      border: '1px solid #f0f0f0',
                    })
                  }}>
                    {msg.text}
                  </div>
                </div>

                {msg.role === 'assistant' && (
                  <div className="action-btn" style={{ display: 'flex', gap: 4, marginTop: 6, transition: 'opacity 0.2s', paddingLeft: 4 }}>
                    <button
                      onClick={() => toggleSpeak(msg.id, msg.text)}
                      style={{
                        background: speakingId === msg.id ? 'rgba(255,107,53,0.1)' : '#fff',
                        border: `1.5px solid ${speakingId === msg.id ? 'rgba(255,107,53,0.3)' : '#e8e8e8'}`,
                        borderRadius: 8, width: 28, height: 28,
                        cursor: 'pointer', color: speakingId === msg.id ? '#FF6B35' : '#bbb',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                      }}
                    >
                      {speakingId === msg.id ? <VolumeX size={11} /> : <Volume2 size={11} />}
                    </button>
                    <button
                      onClick={() => navigator.clipboard.writeText(msg.text)}
                      style={{
                        background: '#fff', border: '1.5px solid #e8e8e8',
                        borderRadius: 8, width: 28, height: 28,
                        cursor: 'pointer', color: '#bbb',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                      }}
                    >
                      <Copy size={11} />
                    </button>
                    <span style={{ fontSize: 10, color: '#ccc', alignSelf: 'center', marginLeft: 4 }}>
                      {msg.time}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{
              maxWidth: 680, margin: '0 auto',
              padding: '2px 6px',
              display: 'flex', gap: 10, alignItems: 'center',
            }}>
              <JarvisLogo size={30} pulse />
              <div style={{
                background: '#fff',
                border: '1px solid #f0f0f0',
                padding: '8px 16px', borderRadius: '18px 18px 18px 4px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              }}>
                <TypingDots />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ── Input Area ── */}
        <div style={{
          padding: '10px 14px 18px',
          background: '#fff',
          borderTop: '1px solid #f0f0f0',
          flexShrink: 0,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.05)',
        }}>
          {/* Quick actions strip */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, scrollbarWidth: 'none' }}>
            {quickActions.map((a, i) => (
              <button key={i} className="quick-btn"
                onClick={() => { setInput(a.prompt); textareaRef.current?.focus(); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '5px 12px', borderRadius: 16, flexShrink: 0,
                  border: '1.5px solid #e8e8e8', background: '#f7f7fb',
                  color: '#aaa', cursor: 'pointer',
                  fontSize: 11, fontFamily: "'Poppins', sans-serif", transition: 'all 0.2s',
                  fontWeight: 500,
                }}
              >
                <a.icon size={10} /> {a.label}
              </button>
            ))}
          </div>

          {/* Textarea box */}
          <div style={{
            background: '#f7f7fb',
            border: `1.5px solid ${isListening ? 'rgba(255,51,102,0.5)' : input.trim() ? 'rgba(255,107,53,0.4)' : '#e8e8e8'}`,
            borderRadius: 16, display: 'flex', alignItems: 'flex-end', gap: 4,
            padding: '10px 10px 10px 16px', transition: 'all 0.2s',
            boxShadow: isListening
              ? '0 0 0 3px rgba(255,51,102,0.1)'
              : input.trim()
                ? '0 0 0 3px rgba(255,107,53,0.1)'
                : 'none',
          }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
              }}
              onKeyDown={handleKey}
              placeholder={isListening ? '🔴 Listening...' : 'Message JARVIS...'}
              rows={1}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: isListening ? '#FF3366' : '#1a1a2e',
                fontSize: 14, fontFamily: "'Poppins', sans-serif", resize: 'none',
                maxHeight: 150, lineHeight: 1.6, padding: '2px 0',
              }}
            />
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <button
                onClick={() => setAutoPlay(p => !p)}
                title={autoPlay ? 'Auto-play ON' : 'Auto-play OFF'}
                style={{
                  background: autoPlay ? 'rgba(255,107,53,0.1)' : 'transparent',
                  border: 'none', borderRadius: 8, width: 32, height: 32,
                  cursor: 'pointer', color: autoPlay ? '#FF6B35' : '#ccc',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
              >
                {autoPlay ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>

              <button
                onClick={toggleMic}
                style={{
                  background: isListening ? 'rgba(255,51,102,0.12)' : 'transparent',
                  border: 'none', borderRadius: 8, width: 32, height: 32,
                  cursor: 'pointer', color: isListening ? '#FF3366' : '#ccc',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  animation: isListening ? 'glowPulse 1s infinite' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {isListening ? <MicOff size={14} /> : <Mic size={14} />}
              </button>

              <button
                className="send-btn-main"
                onClick={handleSend}
                disabled={!input.trim()}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: 'none',
                  background: input.trim()
                    ? 'linear-gradient(135deg, #FF6B35, #FF3366)'
                    : '#e8e8e8',
                  color: input.trim() ? '#fff' : '#bbb',
                  cursor: input.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700,
                  boxShadow: input.trim() ? '0 4px 14px rgba(255,107,53,0.4)' : 'none',
                }}
              >
                <Send size={14} />
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: 10, color: '#ccc', marginTop: 8 }}>
            JARVIS may make mistakes. Verify important info.
          </div>
        </div>
      </div>

      <CredentialsModal
        open={showCredentials}
        onClose={() => setShowCredentials(false)}
        credentials={credentials}
        onSave={handleSaveCredentials}
      />
    </>
  );
}