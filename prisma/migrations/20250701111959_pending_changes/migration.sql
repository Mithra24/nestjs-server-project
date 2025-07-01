-- Step 1: Set placeholder values where NULL
UPDATE "UserRevenueCatSubscriptionData"
SET "store" = 'placeholder'
WHERE "store" IS NULL;

UPDATE "UserRevenueCatSubscriptionData"
SET "subscription_status" = 'placeholder'
WHERE "subscription_status" IS NULL;

-- Step 2: Alter the columns to be NOT NULL
ALTER TABLE "UserRevenueCatSubscriptionData"
ALTER COLUMN "store" SET NOT NULL,
ALTER COLUMN "subscription_status" SET NOT NULL;