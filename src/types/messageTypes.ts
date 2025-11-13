// (นี่คือ Type "ConversationDto" จาก .NET)
export interface Conversation {
  id: number;
  otherUserId: string;
  otherUsername: string;
  otherUserProfileImageUrl?: string;
  lastMessage?: string;
  lastMessageTimestamp?: string;
  isLastMessageRead: boolean;
  lastMessageSenderId?: string;
}

// (นี่คือ Type "MessageDto" จาก .NET)
export interface Message {
  id: number;
  content: string;
  sentAt: string;
  isRead: boolean;
  senderId: string; // 👈 ID ของผู้ส่ง
}
