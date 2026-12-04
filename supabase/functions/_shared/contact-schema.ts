import { z } from "zod";

export const contactSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1, "Unesite ime.").max(100, "Ime je predugo."),
  email: z.string().trim().toLowerCase().email("Unesite ispravnu e-poštu.").max(255),
  subject: z.string().trim().min(1, "Unesite temu.").max(150),
  message: z.string().trim().min(1, "Unesite poruku.").max(5000),
  website: z.string().max(0).optional(),
}).strict();