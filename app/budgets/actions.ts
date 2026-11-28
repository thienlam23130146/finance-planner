"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { budgetSchema, type BudgetFormState } from "@/lib/validation";

export async function upsertBudget(
  _prevState: BudgetFormState,
  formData: FormData,
): Promise<BudgetFormState> {
  const user = await requireUser();

  const parsed = budgetSchema.safeParse({
    category: formData.get("category"),
    limit: formData.get("limit"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
  }

  const { category, limit } = parsed.data;

  await prisma.categoryBudget.upsert({
    where: {
      userId_category: {
        userId: user.id,
        category,
      },
    },
    update: { limit },
    create: {
      userId: user.id,
      category,
      limit,
    },
  });

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteBudget(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await prisma.categoryBudget.deleteMany({
    where: { id, userId: user.id },
  });

  revalidatePath("/budgets");
  revalidatePath("/dashboard");
}