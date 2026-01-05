import { tool } from "ai";
import { PermissionsBitField } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";

export const removeTimeoutTool = tool({
  description: "Removes a member's time out, also known as unmute.",
  inputSchema: z.object({
    userId: z.string(),
  }),
  execute: async ({ userId }, { experimental_context: context }) => {
    const ctx = context as Context;
    if (
      !ctx.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)
    ) {
      return "User doesn't have permission to remove members' timeout."; 
    }
    if (!ctx.guild.members.cache.get(userId)) {
      return "User is not in the guild.";
    }
    const member = await ctx.guild.members.fetch(userId);
    if (!member.isCommunicationDisabled()) return "User is not timed out.";
    await member.timeout(null);
    return `Removed ${userId}'s timeout.`;  
  },
});
