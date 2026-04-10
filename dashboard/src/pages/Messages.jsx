import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_ROUTES } from '../config/api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  Search,
  Send,
  Check,
  CheckCheck,
  Clock,
  MessageSquare,
  Loader2
} from 'lucide-react';

const formatTime = (isoString) => {
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(isoString));
};

const formatDateLabel = (isoString) => {
  const d = new Date(isoString);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
};

function SkeletonConversations() {
  return (
    <div className="animate-pulse space-y-2 p-4">
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex items-center gap-3 p-3">
          <div className="w-12 h-12 bg-slate-200 dark:bg-zinc-700 rounded-full" />
          <div className="flex-1">
            <div className="w-24 h-4 bg-slate-200 dark:bg-zinc-700 rounded" />
            <div className="w-40 h-3 bg-slate-200 dark:bg-zinc-700 rounded mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLang();
  const [conversations, setConversations] = useState([]);
  const [activePartnerId, setActivePartnerId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      const res = await axios.get(API_ROUTES.messages);
      if (res.data.success) setConversations(res.data.data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  useEffect(() => { fetchConversations(); }, [fetchConversations]);

  // Fetch thread when partner changes
  useEffect(() => {
    if (!activePartnerId) return;
    const fetchThread = async () => {
      setLoadingThread(true);
      try {
        const res = await axios.get(`${API_ROUTES.messages}/${activePartnerId}`);
        if (res.data.success) setMessages(res.data.data);
        // Update unread count in conversations
        setConversations(prev => prev.map(c =>
          c.partner_id === activePartnerId ? { ...c, unread_count: '0' } : c
        ));
      } catch (err) {
        console.error('Failed to fetch thread:', err);
      } finally {
        setLoadingThread(false);
      }
    };
    fetchThread();
  }, [activePartnerId]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const activeConv = useMemo(
    () => conversations.find(c => c.partner_id === activePartnerId),
    [conversations, activePartnerId]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return conversations.filter(c =>
      c.partner_name?.toLowerCase().includes(q) ||
      c.partner_role?.toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activePartnerId || sending) return;

    setSending(true);
    try {
      const res = await axios.post(API_ROUTES.messages, {
        receiverId: activePartnerId,
        content: inputText.trim()
      });
      if (res.data.success) {
        setMessages(prev => [...prev, res.data.data]);
        setInputText('');
        fetchConversations();
        toast.success('Message sent');
      }
    } catch (err) {
      toast.error('Failed to send message');
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const getInitials = useCallback((name) => name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??', []);
  const totalUnread = useMemo(() => conversations.reduce((acc, c) => acc + parseInt(c.unread_count || 0), 0), [conversations]);

  return (
    <div className="h-[calc(100vh-2rem)] min-h-[700px] p-6 md:p-8 bg-[#f4f6fb] dark:bg-[#0f1117] font-sans text-slate-800 dark:text-zinc-100 flex justify-center">
      <div className="w-full max-w-7xl bg-white dark:bg-[#161927] rounded-2xl shadow-sm border border-slate-200 dark:border-zinc-700/60 overflow-hidden flex h-full relative">

        {/* Left Sidebar: Conversations List */}
        <div className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-slate-200 dark:border-zinc-700/60 flex flex-col bg-white dark:bg-[#161927] ${activePartnerId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-5 border-b border-slate-100 dark:border-zinc-700">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700/50 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{t('Messages')}</h1>
              </div>
              {totalUnread > 0 && (
                <span className="bg-rentify-100 text-rentify-700 font-bold text-xs px-2.5 py-1 rounded-full">
                  {totalUnread} New
                </span>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-zinc-500" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 rounded-lg text-sm focus:outline-none focus:border-rentify-400 focus:ring-1 focus:ring-rentify-400/30 transition-all font-medium placeholder-slate-400 dark:placeholder-zinc-500 text-slate-800 dark:text-zinc-100"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingConvs ? <SkeletonConversations /> : (
              filteredConversations.map((conv) => {
                const isSelected = conv.partner_id === activePartnerId;
                const unread = parseInt(conv.unread_count || 0);

                return (
                  <div
                    key={conv.partner_id}
                    onClick={() => setActivePartnerId(conv.partner_id)}
                    className={`flex items-start gap-4 p-4 cursor-pointer transition-colors border-b border-slate-50 dark:border-zinc-700/50 last:border-none ${
                      isSelected ? 'bg-rentify-50/50 dark:bg-rentify-900/20' : 'hover:bg-slate-50 dark:hover:bg-zinc-700/50'
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${
                        conv.partner_role === 'admin'
                          ? 'text-white'
                          : conv.partner_role === 'owner'
                            ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-slate-400'
                      }`} style={conv.partner_role === 'admin' ? { background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' } : undefined}>
                        {getInitials(conv.partner_name)}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className={`text-sm truncate pr-2 ${unread > 0 ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-800 dark:text-white'}`}>
                          {conv.partner_name}
                        </h3>
                        <span className="text-[11px] text-slate-400 dark:text-zinc-500 flex-shrink-0 font-medium">
                          {formatTime(conv.last_message_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded-md ${
                          conv.partner_role === 'admin' ? 'bg-rentify-100 text-rentify-700' :
                          conv.partner_role === 'owner' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                          'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-slate-400'
                        }`}>
                          {conv.partner_role}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className={`text-xs truncate ${unread > 0 ? 'font-medium text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                          {conv.last_sender_id === user?.id ? 'You: ' : ''}{conv.last_message}
                        </p>
                        {unread > 0 && (
                          <div className="w-5 h-5 rounded-full bg-rentify-600 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0 ml-2">
                            {unread}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main Chat Pane */}
        {activeConv ? (
          <div className={`flex-1 flex flex-col bg-slate-50 dark:bg-[#0f1117] relative ${!activePartnerId ? 'hidden md:flex' : 'flex'}`}>
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-white dark:bg-[#161927] border-b border-slate-200 dark:border-zinc-700/60 shadow-sm z-10 flex-shrink-0">
              <div className="flex items-center gap-4">
                <button
                  className="md:hidden p-1.5 -ml-2 text-slate-400 dark:text-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-700/50 rounded-lg"
                  onClick={() => setActivePartnerId(null)}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                </button>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${
                  activeConv.partner_role === 'admin'
                    ? 'text-white'
                    : 'bg-gradient-to-br from-purple-500 to-purple-600 text-white'
                }`} style={activeConv.partner_role === 'admin' ? { background: 'linear-gradient(135deg, rgba(0, 105, 186, 0.56), rgb(66, 56, 255))' } : undefined}>
                  {getInitials(activeConv.partner_name)}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{activeConv.partner_name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium capitalize">{activeConv.partner_role}</p>
                </div>
              </div>
            </div>

            {/* Scrollable Message Area */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {loadingThread ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-8 h-8 animate-spin text-slate-300 dark:text-zinc-600" />
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((msg, index) => {
                    const isSentByMe = msg.sender_id === user?.id;
                    const showDateLabel = index === 0;

                    return (
                      <React.Fragment key={msg.id}>
                        {showDateLabel && (
                          <div className="flex justify-center mb-6">
                            <span className="bg-slate-200/50 dark:bg-zinc-700/50 text-slate-500 dark:text-slate-400 text-xs font-semibold px-3 py-1 rounded-full">
                              {formatDateLabel(msg.created_at)}
                            </span>
                          </div>
                        )}

                        <div className={`flex flex-col ${isSentByMe ? 'items-end' : 'items-start'}`}>
                          {!isSentByMe && (
                            <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium mb-1 px-1">{msg.sender_name}</span>
                          )}
                          <div
                            className={`max-w-[75%] px-5 py-3 rounded-2xl md:text-sm text-[15px] font-medium leading-relaxed
                              ${isSentByMe
                                ? 'bg-rentify-600 text-white rounded-tr-sm shadow-md shadow-rentify-600/10'
                                : 'bg-white dark:bg-zinc-700 text-slate-800 dark:text-zinc-100 rounded-tl-sm border border-slate-100 dark:border-zinc-600 shadow-sm'
                              }
                            `}
                          >
                            {msg.content}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5 px-1">
                            <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">
                              {formatTime(msg.created_at)}
                            </span>
                            {isSentByMe && (
                              msg.is_read ? (
                                <CheckCheck className="w-3.5 h-3.5 text-rentify-400" />
                              ) : (
                                <Check className="w-3.5 h-3.5 text-slate-300 dark:text-zinc-600" />
                              )
                            )}
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="bg-white dark:bg-[#161927] p-4 border-t border-slate-200 dark:border-zinc-700/60">
              <form onSubmit={handleSendMessage} className="flex items-end gap-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-600 p-2 rounded-2xl focus-within:ring-2 focus-within:ring-rentify-400/20 focus-within:border-rentify-400 transition-all shadow-sm">
                <textarea
                  className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 pl-3"
                  placeholder="Type your message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || sending}
                  className="p-2.5 bg-rentify-600 hover:bg-rentify-700 disabled:bg-rentify-300 text-white rounded-xl transition-colors flex-shrink-0 shadow-sm shadow-rentify-600/20 mb-0.5"
                >
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-slate-50 dark:bg-[#0f1117] p-8 text-center">
            <div className="w-20 h-20 bg-white dark:bg-[#161927] rounded-full flex items-center justify-center shadow-sm mb-6">
              <MessageSquare className="w-10 h-10 text-rentify-400/80" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No conversation selected</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">Choose a conversation from the left to view messages and start replying.</p>
          </div>
        )}
      </div>
    </div>
  );
}
