import { useStream } from '@langchain/react';

export default function SdkCheck() {
  useStream({
    apiUrl: 'http://127.0.0.1:2024',
    assistantId: 'personal-agent',
  });

  return null;
}
