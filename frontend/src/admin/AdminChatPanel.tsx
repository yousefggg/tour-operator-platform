import { apiFetch } from '../client';
import React, { useState, useEffect, useRef } from 'react';
import styles from './AdminChatPanel.module.css';

interface Conversation {
  ID: string;
  UserID: string;
  Login?: string;
  AdminID: string;
  Status: string;
  UpdatedAt: string;
}

interface Message {
  ID: string;
  ConversationID: string;
  SenderID: string;
  SenderRole: string;
  Text: string;
  CreatedAt: string;
}

const GATEWAY_URL = '/api/v1';

const AdminChatPanel: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const room = useRef<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const loadConversations = async () => {
    const token = localStorage.getItem('token');
    try {
      setLoading(true);
      const res = await apiFetch(`${GATEWAY_URL}/chat/admin/conversations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error('Ошибка от сервера:', res.status, errorText);
        return;
      }

      const data = await res.json();
      if (Array.isArray(data)) {
        setConversations(data);
      } else {
        console.error('Ответ не массив:', data);
      }
    } catch (err) {
      console.error('Ошибка загрузки диалогов:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
    const interval = setInterval(loadConversations, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    let active: WebSocket | undefined;
    async function connect(){
    try {
      const me = await apiFetch('/api/v1/auth/me');
      if(disposed || !me.ok) return;
    } catch {
      if(!disposed) timer=setTimeout(connect,4000);
      return;
    }
    const socket = active = new WebSocket((window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host + '/api/v1/chat/ws');

    

    socket.onopen = () => {
      socket.send(JSON.stringify({token:localStorage.getItem('token')}));
      if (room.current) socket.send(JSON.stringify({action:'join',conversation_id:room.current}));
    };
    socket.onclose = () => {if(!disposed) timer=setTimeout(connect,3000);};
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'system') {

          return;
        }
        if (Array.isArray(data)) {
          setMessages(data);
        } else {
          setMessages(prev => [...prev, data]);
        }
      } catch (err) {
        console.error('WebSocket parse error:', err);
      }
    };

    socket.onerror = (e) => console.error('Admin WebSocket error:', e);

    wsRef.current = socket;

    };
    void connect();
    const reconnect = () => active?.close();
    window.addEventListener('session-renewed', reconnect);
    return () => {
      disposed=true;
      clearTimeout(timer);
      window.removeEventListener('session-renewed', reconnect);
      active?.close();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectConversation = (convId: string) => {
    room.current = convId;
    setSelectedConvId(convId);
    setMessages([]);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: 'join', conversation_id: convId }));
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || wsRef.current?.readyState !== WebSocket.OPEN || !selectedConvId) return;
    wsRef.current.send(JSON.stringify({ conversation_id: selectedConvId, text: inputText.trim() }));
    setInputText('');
  };

  const getStatusText = (status: string) => status === 'open' ? 'Открыт' : 'Закрыт';

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    return new Date(timeStr).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={styles.panel}>
      <div className={styles.sidebar}>
        <h3>Обращения</h3>
        <div className={styles.convList}>
          {loading && <div className={styles.loading}>Загрузка...</div>}
          {!loading && conversations.length === 0 && (
            <div className={styles.loading}>Нет обращений</div>
          )}
          {conversations.map(conv => (
            <div
              key={conv.ID}
              className={`${styles.convItem} ${selectedConvId === conv.ID ? styles.active : ''}`}
              onClick={() => handleSelectConversation(conv.ID)}
            >
              <div className={styles.convTop}>
                <span className={styles.userId}>{conv.Login || conv.UserID?.slice(0,8)}</span>
                <span className={`${styles.status} ${conv.Status === 'open' ? styles.open : styles.closed}`}>
                  {getStatusText(conv.Status)}
                </span>
              </div>
              <div className={styles.convTime}>{conv.UpdatedAt}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.chat}>
        {!selectedConvId ? (
          <div className={styles.placeholder}>Выберите обращение слева</div>
        ) : (
          <>
            <div className={styles.chatHeader}>
              Диалог {selectedConvId.slice(0, 8)}
              {conversations.some(c=>c.ID===selectedConvId && c.Status==='open') &&
                <button onClick={async()=>{
                  const res=await apiFetch(GATEWAY_URL+'/chat/admin/conversations/'+selectedConvId+'/close',{method:'POST'});
                  if(res.ok){room.current=null;setSelectedConvId(null);setMessages([]);await loadConversations();}
                }}>Закрыть диалог</button>}
            </div>
            <div className={styles.messages}>
              {messages.map(msg => {
                const isAdmin = msg.SenderRole === 'admin';
                return (
                  <div key={msg.ID} className={`${styles.msgRow} ${isAdmin ? styles.adminRow : styles.userRow}`}>
                    <div className={`${styles.bubble} ${isAdmin ? styles.adminBubble : styles.userBubble}`}>
                      <div className={styles.sender}>{isAdmin ? 'Вы' : 'Пользователь'}</div>
                      <div className={styles.text}>{msg.Text}</div>
                      <div className={styles.time}>{formatTime(msg.CreatedAt)}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className={styles.inputArea}>
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder="Ответить..."
                className={styles.input}
              />
              <button type="submit" className={styles.sendBtn}>➤</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminChatPanel;