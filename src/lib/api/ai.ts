import { apiRequest } from "@/lib/api/client";
import type {
  EcoMateApiMessage,
  EcoMateChatResult,
} from "@/lib/ai-chat";

export const aiApi = {
  chat(
    messages: EcoMateApiMessage[]
  ): Promise<EcoMateChatResult> {
    return apiRequest<EcoMateChatResult>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
    });
  },
};
