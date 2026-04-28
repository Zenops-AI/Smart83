ALTER TABLE `jobs` ADD `externalId` varchar(255);--> statement-breakpoint
ALTER TABLE `jobs` ADD CONSTRAINT `jobs_externalId_unique` UNIQUE(`externalId`);