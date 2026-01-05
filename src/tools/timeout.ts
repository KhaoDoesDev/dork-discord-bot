import { tool } from "ai";
import { PermissionsBitField } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";

export const timeoutTool = tool({
  description: "Times out a member, also known as mute.",
  inputSchema: z.object({
    userId: z.string(),
    minutes: z.number(),
    reason: z.string().optional(),
  }),
  execute: async ({ userId, minutes, reason }, { experimental_context: context }) => {
    const ctx = context as Context;
    if (
      !ctx.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)
    ) {
      return "User doesn't have permission to timeout members.";
    }
    const member = await ctx.guild.members.fetch(userId);
    await member.timeout(minutes * 60 * 1000, reason);
    return `Timed out ${userId} for ${minutes} minutes`;
  },
});
