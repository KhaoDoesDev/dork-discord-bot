import { tool } from "ai";
import { PermissionsBitField } from "discord.js";
import z from "zod";
import type { Context } from "../util/types";

export const banTool = tool({
  description: "Ban a member",
  inputSchema: z.object({
    userId: z.string(),
    reason: z.string().optional(),
  }),
  execute: async ({ userId, reason }, { experimental_context: context }) => {
    const ctx = context as Context;
    if (!ctx.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return "User doesn't have permission to ban members.";
    }
    await ctx.guild.members.ban(userId, { reason });
    return `Banned ${userId} with reason ${reason}`;
  },
});
