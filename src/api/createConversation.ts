export interface IConversation {
  conversation_id: string;
  conversation_url: string;
  status: string;
}

const API_KEY = '135f3a5b87fa42e5a1083d5fba97fa4a';
const BASE_URL = 'https://tavusapi.com/v2';

export const createConversation = async (
  transcription?: string,
  customName?: string,
  userId?: string
): Promise<IConversation> => {
  const fullName = customName || localStorage.getItem('userName') || 'there';
  const hasStartedConversation = localStorage.getItem('hasStartedConversation') === 'true';
  
  let conversationName: string;
  if (hasStartedConversation) {
    conversationName = `Welcome back ${fullName}`;
  } else {
    conversationName = `Welcome to AutoEvantage, ${fullName}. how can I assist you today?`;
  }

  const postData: any = {
    persona_id: 'p4b241ddc05a',
    custom_greeting: conversationName,
    conversation_name: `Conversation with ${fullName}`,
    callback_url: 'https://apiecom.autoevantage.com/api/ai/webhook',
    properties: {
      enable_recording: true,
      language: 'english',
      aws_assume_role_arn: 'arn:aws:iam::711530813313:role/Tavus_Role',
      recording_s3_bucket_region: 'us-west-1',
      recording_s3_bucket_name: 'autoevantage',
    },
    replica_id: 'rbfadb437a1e',
  };

  if (userId) {
    const ContentText = `This assistant is designed for an auto parts e-commerce website. It acts as a virtual product specialist, helping users find specific car parts by looking them up in the store product database via a tool function, and also assists customers with retrieving their order information. The current user is authenticated with user ID: ${userId}. When they ask about orders, use this ID with the get_order_details tool to retrieve their order information directly. The assistant must respond only with factual data from the tool response and strictly avoid using special characters in its output. It is not allowed to guess, assume, or generate markdown or stylized output. All responses should be plain text and clean.`;
    
    postData.conversational_context = ContentText + "\n\nTranscript:\n" + transcription;
  }

  const response = await fetch(`${BASE_URL}/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    body: JSON.stringify(postData),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const endConversation = async (conversationId: string): Promise<void> => {
  const response = await fetch(`${BASE_URL}/conversations/${conversationId}/end`, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to end conversation: ${response.status}`);
  }
};