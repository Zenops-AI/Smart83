/**
 * ChatPage Component
 * Messaging interface for communication with employers
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, MessageCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'employer';
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  employer: string;
  jobTitle: string;
  lastMessage: string;
  lastMessageTime: Date;
  unread: number;
  messages: Message[];
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    employer: 'Tech Corp',
    jobTitle: 'Senior Software Engineer',
    lastMessage: 'Thanks for your interest! We will review your application.',
    lastMessageTime: new Date(Date.now() - 3600000),
    unread: 0,
    messages: [
      {
        id: '1',
        sender: 'employer',
        content: 'Thanks for your interest! We will review your application.',
        timestamp: new Date(Date.now() - 3600000),
      },
      {
        id: '2',
        sender: 'user',
        content: 'Thank you! I look forward to hearing from you.',
        timestamp: new Date(Date.now() - 1800000),
      },
    ],
  },
  {
    id: '2',
    employer: 'Analytics Inc',
    jobTitle: 'Data Analyst',
    lastMessage: 'Can you tell us about your experience with Python?',
    lastMessageTime: new Date(Date.now() - 7200000),
    unread: 1,
    messages: [
      {
        id: '1',
        sender: 'employer',
        content: 'Can you tell us about your experience with Python?',
        timestamp: new Date(Date.now() - 7200000),
      },
    ],
  },
];

export function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(
    conversations[0]
  );
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const updatedConversations = conversations.map((conv) => {
      if (conv.id === selectedConversation.id) {
        return {
          ...conv,
          messages: [
            ...conv.messages,
            {
              id: `msg_${Date.now()}`,
              sender: 'user' as const,
              content: newMessage,
              timestamp: new Date(),
            },
          ],
          lastMessage: newMessage,
          lastMessageTime: new Date(),
        };
      }
      return conv;
    });

    setConversations(updatedConversations);
    setSelectedConversation(updatedConversations.find((c) => c.id === selectedConversation.id) || null);
    setNewMessage('');
  };

  if (!selectedConversation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
        <div className="max-w-4xl mx-auto text-center">
          <MessageCircle className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">No Conversations</h2>
          <p className="text-slate-600">Start a conversation by applying to a job</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 h-screen">
        {/* Conversation List */}
        <div className="md:col-span-1">
          <Card className="h-full overflow-auto">
            <div className="p-4">
              <h2 className="font-bold text-slate-900 mb-4">Messages</h2>
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedConversation.id === conv.id
                        ? 'bg-amber-100 border-l-4 border-amber-600'
                        : 'hover:bg-slate-100'
                    }`}
                  >
                    <p className="font-semibold text-slate-900 text-sm">{conv.employer}</p>
                    <p className="text-xs text-slate-600">{conv.jobTitle}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{conv.lastMessage}</p>
                    {conv.unread > 0 && (
                      <span className="inline-block mt-2 px-2 py-1 text-xs font-bold bg-red-500 text-white rounded-full">
                        {conv.unread}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Chat Window */}
        <div className="md:col-span-2 flex flex-col">
          {/* Chat Header */}
          <Card className="p-4 mb-4">
            <h3 className="font-bold text-slate-900">{selectedConversation.employer}</h3>
            <p className="text-sm text-slate-600">{selectedConversation.jobTitle}</p>
          </Card>

          {/* Messages */}
          <Card className="flex-1 overflow-auto mb-4 p-4">
            <div className="space-y-4">
              {selectedConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      msg.sender === 'user'
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-200 text-slate-900'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Message Input */}
          <Card className="p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
              />
              <Button
                onClick={handleSendMessage}
                className="bg-amber-600 hover:bg-amber-700 text-white"
                disabled={!newMessage.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;
