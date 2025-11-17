import { z } from "zod";

export const PlayMove = z.object({
  type: z.enum(["ATTACK", "DEFEND", "PICKUP", "PASS"]),
  cards: z.array(z.string()).default([])
});

export type PlayMove = z.infer<typeof PlayMove>;
