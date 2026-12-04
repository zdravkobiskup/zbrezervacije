import { expect, test } from "bun:test";
import { contactSchema } from "../../supabase/functions/_shared/contact-schema";

const input = { id: "ca14c3ac-728a-4ff0-9b49-e0e3e4e1c760", name: " Ana ", email: "ANA@example.com", subject: "Upit", message: "Pozdrav" };
test("contact requires a valid email", () => {
  expect(contactSchema.safeParse({ ...input, email: "invalid" }).success).toBe(false);
});
test("contact rejects empty messages and overlong inputs", () => {
  expect(contactSchema.safeParse({ ...input, message: " " }).success).toBe(false);
  expect(contactSchema.safeParse({ ...input, message: "a".repeat(5001) }).success).toBe(false);
});
test("contact rejects automated honeypot submissions and arbitrary recipients", () => {
  expect(contactSchema.safeParse({ ...input, website: "spam" }).success).toBe(false);
  expect(contactSchema.safeParse({ ...input, to: "other@example.com" }).success).toBe(false);
});
test("contact normalizes name and email", () => {
  const parsed = contactSchema.parse(input);
  expect(parsed.name).toBe("Ana");
  expect(parsed.email).toBe("ana@example.com");
});