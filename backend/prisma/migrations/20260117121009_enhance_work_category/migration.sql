-- AlterTable
ALTER TABLE "work_categories" ADD COLUMN     "applicable_org_types" TEXT[] DEFAULT ARRAY['ALL']::TEXT[],
ADD COLUMN     "exec_weight" DECIMAL(5,2) NOT NULL DEFAULT 10,
ADD COLUMN     "frequency" VARCHAR(20) NOT NULL DEFAULT 'MONTHLY',
ADD COLUMN     "max_score" DECIMAL(5,2) NOT NULL DEFAULT 100,
ADD COLUMN     "target_unit" VARCHAR(50),
ADD COLUMN     "target_value" DECIMAL(15,2),
ADD COLUMN     "target_weight" DECIMAL(5,2) NOT NULL DEFAULT 10;
