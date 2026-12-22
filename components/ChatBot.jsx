'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { useStateContext } from '../context/StateContext'; 
import { urlFor } from '../lib/client'; 
import styles from './ChatBot.module.css';


export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  const { onAdd } = useStateContext();
  const { messages, sendMessage, status, error } = useChat();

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

  return (
    <div className={`chat-root ${styles.container}`}>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`chat-fab ${styles.fab}`}
          aria-label="Avaa chat"
        >
          💬
        </button>
      ) : (
        <div className={`chat-window ${styles.window}`}>
          <div className={styles.header}>
            <div>
              <h3 className={styles.title}>AquaFuel AI Asiakaspalvelija</h3>
              <p className={styles.status}>Online</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className={styles.closeButton}
              aria-label="Sulje chat"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className={styles.messageList}>
            {messages.length === 0 && (
              <div className={styles.emptyState}>
                <p>Hei! Miten voin auttaa?</p>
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

              const isUser = m.role === 'user';

              return (
                <div
                  key={m.id}
                  className={`${styles.messageGroup} ${
                    isUser ? styles.userGroup : styles.assistantGroup
                  }`}
                >
                  {textParts.map((part, idx) => (
                    <div
                      key={`text-${idx}`}
                      className={`${styles.messageBubble} ${
                        isUser ? styles.userBubble : styles.assistantBubble
                      }`}
                    >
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
                          <div key={part.toolCallId} className={styles.productCard}>
                            {imageUrl && (
                              <img
                                src={imageUrl}
                                alt={product.name}
                                className={styles.productImage}
                              />
                            )}
                            <div className={styles.productInfo}>
                              <span className={styles.productName}>{product.name}</span>
                              <span className={styles.productPrice}>{product.price} €</span>
                            </div>
                            <button
                              type="button"
                              className={styles.addToCartButton}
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
              <div className={styles.typingIndicator}>AquaFuel kirjoittaa...</div>
            )}

            {error && (
              <div className={`${styles.messageGroup} ${styles.assistantGroup}`}>
                <div className={`${styles.messageBubble} ${styles.assistantBubble}`}>
                  {getErrorMessage(error)}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className={styles.form}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Kirjoita viesti..."
              className={styles.input}
            />
            <button
              type="submit"
              disabled={isLoading || !text.trim()}
              className={styles.sendButton}
            >
              Lähetä
            </button>
          </form>
        </div>
      )}
    </div>
  );
}