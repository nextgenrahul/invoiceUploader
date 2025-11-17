import { z } from "zod";

const invoiceSchema = z.object({
  client_id: z.string().min(1, "client_id is required"),
  uploaded_by: z.string().min(1, "uploaded_by is required"),
});

export async function validateInvoice(formData: FormData) {
  try {
    const client_id = formData.get("client_id");
    const uploaded_by = formData.get("uploaded_by");

    const validated = invoiceSchema.parse({
      client_id,
      uploaded_by,
    });

    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: error.issues[0]?.message || "Invalid data",
      };
    }
    return { success: false, message: "Validation failed" };
  }
}
