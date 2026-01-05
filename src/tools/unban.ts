import { tool } from "ai";
import { PermissionsBitField } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";

export const banTool = tool({
  description: "Unban a member",
  inputSchema: z.object({
    userId: z.string(),
    reason: z.string().optional(),
  }),
  execute: async ({ userId, reason }, { experimental_context: context }) => {
    const ctx = context as Context;
    if (!ctx.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return "User doesn't have permission to unban members.";
    }
    const ban = await ctx.guild.bans.fetch(userId);
    if (!ban) {
      return "User is not banned.";
    }
    await ctx.guild.members.unban(userId, reason);
    return `Unbanned ${userId} with reason ${reason}`;
  },
});
