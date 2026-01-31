import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

export function useChatAnalyze() {
  return useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch(api.chat.analyze.path, {
        method: api.chat.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to analyze message");
      }
      
      // Using the 200 response schema from api definition
      return api.chat.analyze.responses[200].parse(await res.json());
    },
  });
}
