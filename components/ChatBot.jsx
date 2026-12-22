'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { useStateContext } from '../context/StateContext'; 
import { urlFor } from '../lib/client'; 

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const scrollRef = useRef(null);

  const { onAdd } = useStateContext();
  const { messages, sendMessage, status, error } = useChat();
  console.log('MESSAGES:', messages);

  const isLoading = status === 'submitted' || status === 'streaming';

  const lastMessage = messages[messages.length - 1];
  const isWaitingForText =
    status === 'submitted' ||
    (status === 'streaming' &&
        lastMessage?.role === 'assistant' &&
        !lastMessage.parts.some((p) => p.type === 'text' && p.text.trim()));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status, error]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;

    sendMessage({ text: text.trim() });
    setText('');
  };

  const getErrorMessage = (err) => {
    if (!err?.message) return 'Hups, yhteys pätkii.';
    if (err.message.includes('liian pitkä') || err.message.includes('Liikaa pyyntöjä')) {
      return err.message.replace(/"/g, '');
    }
    return 'Hups, yhteys pätkii.';
  };

  // Tyylit
  const styles = {
    container: {
      fontFamily: 'inherit',
    },
    button: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      transform: isHovered ? 'scale(1.06)' : 'scale(1)',
      transition: 'transform 0.2s',
    },
    window: {
      backgroundColor: 'white',
    },
    header: {
      padding: '20px',
      backgroundColor: '#0e7490',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    messageList: {
      flex: 1,
      overflowY: 'auto',
      padding: '20px',
      backgroundColor: '#F8FAFC',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px',
    },
    messageGroup: (role) => ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: role === 'user' ? 'flex-end' : 'flex-start',
      gap: '8px',
      width: '100%',
    }),
    messageBubble: (role) => ({
      padding: '12px 16px',
      borderRadius: '16px',
      maxWidth: '85%',
      fontSize: '14px',
      lineHeight: '1.5',
      whiteSpace: 'pre-wrap',
      backgroundColor: role === 'user' ? '#0e7490' : 'white',
      color: role === 'user' ? 'white' : '#333',
      border: role === 'user' ? 'none' : '1px solid #e5e7eb',
      borderTopRightRadius: role === 'user' ? '0' : '16px',
      borderTopLeftRadius: role === 'user' ? '16px' : '0',
    }),
    productCard: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 12px',
      backgroundColor: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '14px',
      maxWidth: '90%',
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
    },
    productImage: {
      width: '54px',
      height: '54px',
      objectFit: 'cover',
      borderRadius: '10px',
      backgroundColor: '#f3f4f6',
      flexShrink: 0,
    },
    productInfo: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
    },
    productName: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#111827',
      lineHeight: '1.3',
    },
    productPrice: {
      fontSize: '13px',
      fontWeight: '700',
      color: '#0e7490',
    },
    addToCartButton: {
      backgroundColor: '#0e7490',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      padding: '8px 12px',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      flexShrink: 0,
    },
    form: {
      padding: '15px',
      borderTop: '1px solid #e5e7eb',
      backgroundColor: 'white',
      display: 'flex',
      gap: '10px',
    },
    input: {
      flex: 1,
      padding: '12px',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      backgroundColor: '#f3f4f6',
      outline: 'none',
      fontSize: '14px',
      color: '#000',
    },
    sendButton: {
      backgroundColor: '#0e7490',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      padding: '0 20px',
      fontWeight: 'bold',
      cursor: 'pointer',
    },
  };

  return (
    <div className="chat-root" style={styles.container}>
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="chat-fab"
          style={styles.button}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          💬
        </button>
      ) : (
        <div className="chat-window" style={styles.window}>
          <div style={styles.header}>
            <div>
              <h3 style={{ margin: 0, fontWeight: 'bold', fontSize: '18px' }}>
                AquaFuel AI Asiakaspalvelija
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '11px',
                  opacity: 0.9,
                  textTransform: 'uppercase',
                  marginTop: '4px',
                }}
              >
                Online
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: '20px',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} style={styles.messageList}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: '40px', color: '#9ca3af' }}>
                <p style={{ fontStyle: 'italic', fontSize: '14px' }}>Hei! Miten voin auttaa?</p>
              </div>
            )}

            {messages.map((m, msgIndex) => {
                const textParts = m.parts.filter((p) => p.type === 'text' && p.text.trim());
                const productParts = m.parts.filter((p) => p.type === 'tool-showProductCard');
                const isLastMessage = msgIndex === messages.length - 1;
                const showCards = !isLastMessage || !isLoading;

                if (textParts.length === 0 && (!showCards || productParts.length === 0)) {
                    return null;
                }

                return (
                    <div key={m.id} style={styles.messageGroup(m.role)}>
                    {textParts.map((part, idx) => (
                        <div key={`text-${idx}`} style={styles.messageBubble(m.role)}>
                        {part.text}
                        </div>
                    ))}

                    {showCards &&
                        productParts.map((part) => {
                        if (part.state === 'output-available' && part.output?.found) {
                            const product = part.output.product;
                            const imageUrl = product.image?.[0]
                            ? urlFor(product.image[0]).width(120).url()
                            : null;

                            return (
                            <div key={part.toolCallId} style={styles.productCard}>
                                {imageUrl && (
                                <img
                                    src={imageUrl}
                                    alt={product.name}
                                    style={styles.productImage}
                                />
                                )}
                                <div style={styles.productInfo}>
                                <span style={styles.productName}>{product.name}</span>
                                <span style={styles.productPrice}>{product.price} €</span>
                                </div>
                                <button
                                type="button"
                                style={styles.addToCartButton}
                                onClick={() => onAdd(product, 1)}
                                >
                                Lisää koriin
                                </button>
                            </div>
                            );
                        }

                        return null;
                        })}
                    </div>
                );
                })}

                {isWaitingForText && (
                <div style={{ alignSelf: 'flex-start', marginLeft: '10px', fontSize: '12px', color: '#0e7490' }}>
                    AquaFuel kirjoittaa...
                </div>
                )}

            {error && (
              <div style={styles.messageGroup('assistant')}>
                <div style={styles.messageBubble('assistant')}>
                  {getErrorMessage(error)}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} style={styles.form}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Kirjoita viesti..."
              style={styles.input}
            />
            <button
              type="submit"
              disabled={isLoading || !text.trim()}
              style={{ ...styles.sendButton, opacity: isLoading || !text.trim() ? 0.5 : 1 }}
            >
              Lähetä
            </button>
          </form>
        </div>
      )}
    </div>
  );
}