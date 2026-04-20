ALTER TABLE `jobs` ADD `salaryMin` int;--> statement-breakpoint
ALTER TABLE `jobs` ADD `salaryMax` int;--> statement-breakpoint
ALTER TABLE `jobs` ADD `salaryCurrency` varchar(10) DEFAULT 'ZAR';--> statement-breakpoint
ALTER TABLE `jobs` ADD `salaryPeriod` varchar(20) DEFAULT 'YEAR';--> statement-breakpoint
ALTER TABLE `jobs` ADD `employmentType` varchar(50) DEFAULT 'FULLTIME';--> statement-breakpoint
ALTER TABLE `jobs` ADD `isRemote` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `jobs` ADD `isGovernment` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `jobs` ADD `requiresZ83` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `jobs` ADD `isVerified` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `jobs` ADD `skills` json;--> statement-breakpoint
ALTER TABLE `jobs` ADD `applicationDeadline` timestamp;--> statement-breakpoint
ALTER TABLE `jobs` ADD `postedAt` timestamp;--> statement-breakpoint
ALTER TABLE `jobs` ADD `source` varchar(100) DEFAULT 'jsearch';--> statement-breakpoint
CREATE INDEX `government_idx` ON `jobs` (`isGovernment`);--> statement-breakpoint
CREATE INDEX `z83_idx` ON `jobs` (`requiresZ83`);