-- AlterTable
ALTER TABLE "Clinic" ADD COLUMN     "bookingEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "closeTime" VARCHAR(5) NOT NULL DEFAULT '17:00',
ADD COLUMN     "openTime" VARCHAR(5) NOT NULL DEFAULT '09:00',
ADD COLUMN     "openWeekdays" INTEGER[] DEFAULT ARRAY[1, 2, 3, 4, 5]::INTEGER[],
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "slotDurationMinutes" INTEGER NOT NULL DEFAULT 30;
