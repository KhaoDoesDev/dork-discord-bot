import { tool } from "ai";
import { TextChannel } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";
import { getMessagesContext } from "../util/utils";

export const getMessagesTool = tool({
  description: "Get the context of 9 messages before and the message itself",
  inputSchema: z.object({
    channelId: z.string(),
    messageId: z.string(),
  }),
  execute: async ({ channelId, messageId }, { experimental_context: context }) => {
    const ctx = context as Context;
    const channel = ctx.guild?.channels.cache.get(channelId) as TextChannel;
    if (!channel) return "Channel not found";
    const message = await channel.messages.fetch(messageId);
    if (!message) return "Message not found";

    const msg = await message.channel.messages.fetch(
      message.id
    );

    const contextMessages = [msg];
    const before = await message.channel.messages.fetch({
      before: message.id,
      limit: 9,
    });

    contextMessages.push(...before.values());

    return getMessagesContext(contextMessages);
  },
});
