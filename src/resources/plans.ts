import { db } from "../db.js";
import { plans } from "@shared/schema";

export async function getPlansData(): Promise<object> {
  const allPlans = await db
    .select({
      id: plans.id,
      name: plans.name,
      description: plans.description,
      popular: plans.popular,
      monthlyPrice: plans.monthlyPrice,
      annualPrice: plans.annualPrice,
      features: plans.features,
      permissions: plans.permissions,
    })
    .from(plans);
  return {
    availablePlans: allPlans,
    total: allPlans.length,
  };
}
