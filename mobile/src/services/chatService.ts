/**
 * Real-time Employer Chat Service
 * Manages messaging between candidates and employers.
 */

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isRead: boolean;
}

export interface ChatRoom {
  id: string;
  employerName: string;
  jobTitle: string;
  lastMessage?: Message;
  unreadCount: number;
}

class ChatService {
  /**
   * Get all active chat rooms for the user
   */
  async getChatRooms(userId: string): Promise<ChatRoom[]> {
    // Mock data for chat rooms
    return [
      {
        id: 'room_1',
        employerName: 'Department of Health',
        jobTitle: 'Senior Administrator',
        unreadCount: 2,
        lastMessage: {
          id: 'msg_1',
          senderId: 'employer_1',
          text: 'Hello! We reviewed your Z83 form. Could you provide your latest certification?',
          timestamp: Date.now() - 3600000,
          isRead: false,
        },
      },
      {
        id: 'room_2',
        employerName: 'Gauteng Education',
        jobTitle: 'Admin Assistant',
        unreadCount: 0,
        lastMessage: {
          id: 'msg_2',
          senderId: 'user_1',
          text: 'Thank you for the update.',
          timestamp: Date.now() - 86400000,
          isRead: true,
        },
      },
    ];
  }

  /**
   * Send a message to a chat room
   */
  async sendMessage(roomId: string, text: string): Promise<Message> {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      senderId: 'user_1',
      text,
      timestamp: Date.now(),
      isRead: true,
    };
    
    console.log(`[Chat] Sending message to ${roomId}: ${text}`);
    return newMessage;
  }
}

export const chatService = new ChatService();
