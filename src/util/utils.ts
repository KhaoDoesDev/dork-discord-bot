import type { Message } from "discord.js";

export function getMessagesContext(messages: Message[]) {
  return messages
    .reverse()
    .map((m) => {
      const replyingTo = m.reference?.messageId
        ? ` replyingToMessageId=${m.reference.messageId}`
        : "";
      return `timestamp=${new Date(
        m.createdTimestamp
      ).toISOString()} messageId=${m.id}${replyingTo} authorId=${
        m.author.id
      } username=${m.author.username} content=${m.content}`;
    })
    .join("\n");
}
