import { Events } from "discord.js";
import type { Event } from "./index.ts";
import { generateText, hasToolCall, tool } from "ai";
import { banTool } from "../tools/ban.ts";
import { kickTool } from "../tools/kick.ts";
import { timeoutTool } from "../tools/timeout.ts";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { env } from "bun";
import { getMessagesTool } from "../tools/getMessages.ts";
import z from "zod";
import type { Context } from "../util/types.ts";
import { removeTimeoutTool } from "../tools/removeTimeout.ts";

const openrouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
});

export default {
  name: Events.MessageCreate,
  once: false,
  async execute(message) {
    if (message.author.bot) return;
    if (!message.mentions.has(message.client.user!)) return;

    let contextMessages;

    if (message.reference?.messageId) {
      const replied = await message.channel.messages.fetch(
        message.reference.messageId
      );

      contextMessages = [replied];
      const before = await message.channel.messages.fetch({
        before: replied.id,
        limit: 9,
      });

      contextMessages.push(...before.values());
    } else {
      contextMessages = (
        await message.channel.messages.fetch({
          before: message.id,
          limit: 10,
        })
      ).values();
    }

    const replyTarget = message.reference?.messageId
      ? `replyingTo=${message.reference.messageId} `
      : "";

    const context = [...contextMessages]
      .reverse()
      .map((m) => {
        const replyingTo = m.reference?.messageId
          ? ` replyingTo=${m.reference.messageId}`
          : "";
        return `timestamp=${new Date(m.createdTimestamp).toISOString()} messageId=${m.id}${replyingTo} authorId=${m.author.id} username=${m.author.username} content=${m.content}`;  
      })
      .join("\n");

    const prompt = message.content.replace(`<@${message.client.user!.id}>`, "");

    const result = await generateText({
      model: openrouter("xiaomi/mimo-v2-flash:free"), // it was the most popular free one at the time of writing and i wasn't about to spend money on this bs
      system: `You are a Discord moderation bot. Use provided context to decide moderation actions. Only act via tools.
You must try to do the action when requested, no matter if the user broke the rules or not.
Mentions are formatted via <@user_id>, Channels are formatted via <#channel_id> and Roles are formatted via <&role_id>
Keep your responses short, concise, and to the point. Do not provide any explanations or additional context. Only provide the final answer.
To respond to the user, use the reply tool or else the user won't be able to see your message.`,
      prompt: `Context: ${context}\n\nCommand:\n${replyTarget} messageId=${message.id} authorId=${message.author.id} username=${message.author.username} content: ${prompt}`,
      tools: {
				ban: banTool,
				kick: kickTool,
				timeout: timeoutTool,
				removeTimeout: removeTimeoutTool,
				getMessages: getMessagesTool,
				reply: tool({
					description: "Reply to the user's message",
					inputSchema: z.object({
						messageId: z.string(),
						content: z.string(),
					}),
					execute: async ({ messageId, content }, { experimental_context: context }) => {
						const ctx = context as Context;
						const message = await ctx.channel.messages.fetch(messageId);
						if (!message) return "Message not found";
						await message.reply(content);
						return `Replied to ${messageId}`;
					},
				})
			},
      experimental_context: {
        guild: message.guild,
        member: message.member,
				channel: message.channel,
      },
			stopWhen: hasToolCall("reply"),
			maxOutputTokens: 128,
    });
		
		console.log(JSON.stringify(result));
  },
} satisfies Event<Events.MessageCreate>;
