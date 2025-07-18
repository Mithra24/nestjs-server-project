/*
  Warnings:

  - A unique constraint covering the columns `[order_id]` on the table `UserRazorpaySubscriptionData` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "UserRazorpaySubscriptionData_order_id_key" ON "UserRazorpaySubscriptionData"("order_id");
