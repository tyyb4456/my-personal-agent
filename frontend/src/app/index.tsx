import { useState } from 'react';

import { ChatSession } from '@/components/chat/chat-session';

export default function ChatScreen() {
  // Remounting the session gives it a fresh, unbound thread for a new chat.
  const [sessionKey, setSessionKey] = useState(0);

  return <ChatSession key={sessionKey} onNewChat={() => setSessionKey((key) => key + 1)} />;
}
