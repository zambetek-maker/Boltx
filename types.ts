export interface User {
  id: string;
  name: string;
  isAdmin: boolean;
  avatar?: string;
  isOnline?: boolean;
  allowed?: boolean; // For admin blocking
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text?: string;
  file?: {
    name: string;
    size: number;
    type: string;
  };
  timestamp: string;
  isSystem?: boolean;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isThinking?: boolean;
}

export interface Group {
  id: string;
  name: string;
  memberIds: string[];
  description?: string;
}

export interface ChatSession {
  id: string;
  type: 'direct' | 'group';
  name: string;
  participants: string[]; // User IDs
  lastMessage?: string;
  lastTimestamp?: string;
}

export interface TransferProgress {
  fileName: string;
  total: number;
  transferred: number;
  isComplete: boolean;
}

export type ViewType = 'user' | 'group' | 'ai-chat' | 'ai-image';
