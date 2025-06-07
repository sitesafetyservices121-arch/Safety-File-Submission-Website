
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
  // Messages for sf001 (Alpha Site Construction)
  { id: 'msg1-sf001', safetyFileId: 'sf001', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), text: 'Hello, I have a question regarding the Site Safety Plan for Alpha Site.' },
  { id: 'msg2-sf001', safetyFileId: 'sf001', senderId: 'contractor01', senderName: 'John (Contractor)', timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), text: 'Hi Jane, sure, what is it?' },
  { id: 'msg3-sf001', safetyFileId: 'sf001', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), text: 'Could you clarify section 3.2 on emergency contacts in the Alpha Site plan?' },
  { id: 'msg4-sf001', safetyFileId: 'sf001', senderId: 'contractor01', senderName: 'John (Contractor)', timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(), text: 'Yes, I will update that and re-upload shortly.' },

  // Messages for sf002 (Beta Tower Maintenance)
  { id: 'msg1-sf002', safetyFileId: 'sf002', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(), text: 'For Beta Tower, the Risk Assessment looks mostly good. Can you add more detail on working at height mitigations?' },
  { id: 'msg2-sf002', safetyFileId: 'sf002', senderId: 'contractor01', senderName: 'John (Contractor)', timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), text: 'Understood. I\'ll detail the harness inspection and rescue plan for Beta Tower.' },

  // Messages for sf003 (Gamma Pipeline Inspection)
  { id: 'msg1-sf003', safetyFileId: 'sf003', senderId: 'contractor01', senderName: 'John (Contractor)', timestamp: new Date(Date.now() - 1000 * 60 * 7).toISOString(), text: 'Hi Jane, I\'ve uploaded the revised Hot Work Permit for Gamma Pipeline.' },
  { id: 'msg2-sf003', safetyFileId: 'sf003', senderId: 'auditor01', senderName: 'Jane (Auditor)', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), text: 'Thanks, John. I\'ll review the Gamma Pipeline permit shortly and get back to you.' },
];


export function ChatInterface({ safetyFileId, currentUserRole }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Mock current user based on role
  const currentUserId = currentUserRole === 'auditor' ? 'auditor01' : 'contractor01';
  const currentUserName = currentUserRole === 'auditor' ? 'Jane (Auditor)' : 'John (Contractor)';

  useEffect(() => {
    setMessages(mockMessages.filter(m => m.safetyFileId === safetyFileId));
  }, [safetyFileId]);

  useEffect(() => {
    // Scroll to bottom when new messages are added or when messages for a new fileId are loaded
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
    const parts = name.split(' ');
    if (parts.length > 1 && parts[parts.length -1].startsWith('(')) { // Handles "(Auditor)" or "(Contractor)"
        return parts[0][0].toUpperCase() + parts[parts.length-2][0].toUpperCase();
    }
    return parts.map(n => n[0]).join('').toUpperCase();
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
           {messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No messages yet for this safety file. Start the conversation!</p>
          )}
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
