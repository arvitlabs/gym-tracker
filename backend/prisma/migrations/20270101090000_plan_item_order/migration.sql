CREATE TABLE "PlanItemOrder" (
    "planId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "PlanItemOrder_pkey" PRIMARY KEY ("planId", "itemId"),
    CONSTRAINT "PlanItemOrder_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PlanItemOrder_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PlanItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
