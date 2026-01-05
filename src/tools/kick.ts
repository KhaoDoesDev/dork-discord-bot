import { tool } from "ai";
import { PermissionsBitField } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";

export const kickTool = tool({
  description: "Kick a member",
  inputSchema: z.object({
    userId: z.string(),
    reason: z.string().optional(),
  }),
  execute: async ({ userId, reason }, { experimental_context: context }) => {
    const ctx = context as Context;
    if (!ctx.member.permissions.has(PermissionsBitField.Flags.KickMembers)) {
      return "User doesn't have permission to kick members.";
    }
    if (!ctx.guild.members.cache.get(userId)) {
      return "User is not in the guild.";
    }
    await ctx.guild.members.kick(userId, reason);
    return `Kicked ${userId}`;
  },
});
