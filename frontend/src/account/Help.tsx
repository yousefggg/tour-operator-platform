import { apiFetch } from '../client';
import React, { useState, useEffect, useRef } from 'react';
import styles from './Help.module.css';

interface Message {
  ID: string;
  ConversationID: string;
  SenderID: string;
  SenderRole: string;
  Text: string;
  CreatedAt: string;
}

const Help = ({ compact = false }: { compact?: boolean }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null); //конец
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  const emojis = [
    '😊',
    '😂',
    '👍',
    '🔥',
    '🏔️',
    '⛺',
    '🎒',
    '🗺️',
    '🙌',
    '😎',
    '😮',
    '❤️',
  ];

  const faqData = [
    {
      q: 'Когда появится билет?',
      a: 'Билет будет доступен в профиле после подтверждения бронирования.',
    },
    {
      q: 'Как изменить дату?',
      a: 'Укажите в чате номер заявки и желаемую дату.',
    },
    {
      q: 'Что входит в стоимость?',
      a: 'Состав услуг указан в карточке конкретного тура.',
    },
  ];

  useEffect(() => {
    const box = messagesEndRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    let active: WebSocket | undefined;
    async function connect() {
      try {
        const me = await apiFetch('/api/v1/auth/me');
        if (disposed || !me.ok) return;
      } catch {
        if (!disposed) timer = setTimeout(connect, 4000);
        return;
      }
      const socket = (active = new WebSocket(
        (window.location.protocol === 'https:' ? 'wss://' : 'ws://') +
          window.location.host +
          '/api/v1/chat/ws',
      ));

      socket.onopen = () => {
        socket.send(JSON.stringify({ token: localStorage.getItem('token') }));
      };
      socket.onclose = () => {
        if (!disposed) timer = setTimeout(connect, 3000);
      };
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (Array.isArray(data)) {
            setMessages(data);
          } else {
            setMessages((prev) => [...prev, data]);
          }
        } catch (err) {
          console.error('Ошибка парсинга сообщения вебсокета:', err);
        }
      };

      setWs(socket);
    }
    void connect();
    const reconnect = () => active?.close();
    window.addEventListener('session-renewed', reconnect);
    return () => {
      disposed = true;
      clearTimeout(timer);
      window.removeEventListener('session-renewed', reconnect);
      active?.close();
    };
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || ws?.readyState !== WebSocket.OPEN) return;

    const payload = {
      conversation_id: '',
      text: inputText.trim(),
    };

    ws.send(JSON.stringify(payload));
    setInputText('');
  };

  const handleEmojiClick = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '14:00';
    const date = new Date(timeStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={compact ? 'compact' : 'wrap page'}>
      {!compact && (
        <div className={styles.headerSection}>
          <h1 className={styles.mainTitle}>Помощь и поддержка</h1>
          <p className={styles.mainSubtitle}>
            Наши консультанты готовы ответить на любые вопросы о турах и
            бронированиях
          </p>
        </div>
      )}

      <div className={styles.contentContainer}>
        <div className={styles.chatSection}>
          <div className={styles.chatHeader}>
            <div className={styles.avatar}></div>
            <div className={styles.operatorInfo}>
              <span className={styles.operatorName}>Команда EverRidge</span>
            </div>
          </div>

          <div className={styles.messagesBox}>
            {messages.map((msg) => {
              const isMe = msg.SenderRole !== 'admin';
              return (
                <div
                  key={msg.ID}
                  className={`${styles.messageRow} ${isMe ? styles.myRow : styles.opRow}`}
                >
                  {!isMe && <div className={styles.msgAvatar}></div>}
                  <div className={styles.messageBubbleContainer}>
                    <div
                      className={`${styles.bubble} ${isMe ? styles.myBubble : styles.opBubble}`}
                    >
                      {msg.Text}
                    </div>
                    <span className={styles.msgTime}>
                      {formatTime(msg.CreatedAt)}
                    </span>
                  </div>
                  {isMe && <div className={styles.userIconPlaceholder}></div>}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className={styles.chatFooter}>
            <div className={styles.emojiWrapper} ref={emojiPickerRef}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              >
                😊
              </button>
              {showEmojiPicker && (
                <div className={styles.emojiPicker}>
                  {emojis.map((emoji, idx) => (
                    <span
                      key={idx}
                      className={styles.emojiItem}
                      onClick={() => handleEmojiClick(emoji)}
                    >
                      {emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <input
              type="text"
              className={styles.chatInput}
              placeholder="Сообщение…"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button
              type="submit"
              aria-label="Отправить"
              className={styles.sendBtn}
            >
              ➔
            </button>
          </form>
        </div>

        {!compact && (
          <div className={styles.faqSection}>
            <h2 className={styles.faqTitle}>Частые вопросы</h2>
            <div className={styles.accordion}>
              {faqData.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={index} className={styles.accordionItem}>
                    <div
                      className={styles.accordionHeader}
                      onClick={() => toggleFaq(index)}
                    >
                      <span>{item.q}</span>
                      <span
                        className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ''}`}
                      >
                        ▼
                      </span>
                    </div>
                    {isOpen && (
                      <div className={styles.accordionBody}>{item.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Help;
