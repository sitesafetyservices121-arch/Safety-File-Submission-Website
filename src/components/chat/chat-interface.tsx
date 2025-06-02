"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send } from 'lucide-react';
import type { ChatMessage, UserRole } from '@/types';

interface ChatInterfaceProps {
  safetyFileId: string;
  currentUserRole: UserRole;
}

const mockMessages: ChatMessage[] = [
  { id: 'msg1', safetyFileId: 'sf001', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), text: 'Hello, I have a question regarding the Site Safety Plan.' },
  { id: 'msg2', safetyFileId: 'sf001', senderId: 'contractor01', senderName: 'John (Contractor)', timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(), text: 'Hi Jane, sure, what is it?' },
  { id: 'msg3', safetyFileId: 'sf001', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString(), text: 'Could you clarify section 3.2 on emergency contacts?' },
];


export function ChatInterface({ safetyFileId, currentUserRole }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages.filter(m => m.safetyFileId === safetyFileId));
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Mock current user based on role
  const currentUserId = currentUserRole === 'auditor' ? 'auditor01' : 'contractor01';
  const currentUserName = currentUserRole === 'auditor' ? 'Jane (Auditor)' : 'John (Contractor)';

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const message: ChatMessage = {
      id: `msg${Date.now()}`,
      safetyFileId,
      senderId: currentUserId,
      senderName: currentUserName,
      timestamp: new Date().toISOString(),
      text: newMessage.trim(),
    };

    setMessages(prevMessages => [...prevMessages, message]);
    setNewMessage('');
  };
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="flex flex-col h-[400px]">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${
                msg.senderId === currentUserId ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.senderId !== currentUserId && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`https://placehold.co/40x40.png?text=${getInitials(msg.senderName)}`} data-ai-hint="avatar placeholder" />
                  <AvatarFallback>{getInitials(msg.senderName)}</AvatarFallback>
                </Avatar>
              )}
              <div
                className={`max-w-[70%] rounded-lg p-3 text-sm ${
                  msg.senderId === currentUserId
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                <p className="font-semibold mb-0.5 text-xs">{msg.senderId === currentUserId ? "You" : msg.senderName}</p>
                <p>{msg.text}</p>
                <p className={`mt-1 text-xs opacity-70 ${msg.senderId === currentUserId ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
               {msg.senderId === currentUserId && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`https://placehold.co/40x40.png?text=${getInitials(msg.senderName)}`} data-ai-hint="avatar placeholder" />
                  <AvatarFallback>{getInitials(msg.senderName)}</AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handleSendMessage} className="flex items-center gap-2 border-t p-4">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1"
          autoComplete="off"
        />
        <Button type="submit" size="icon" disabled={!newMessage.trim()}>
          <Send className="h-4 w-4" />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  );
}
