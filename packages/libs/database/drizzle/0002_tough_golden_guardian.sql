CREATE TABLE `bookmarks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobId` varchar(255) NOT NULL,
	`jobTitle` varchar(255) NOT NULL,
	`employer` varchar(255),
	`location` varchar(255),
	`salary` varchar(100),
	`jobUrl` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookmarks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `bookmarks` ADD CONSTRAINT `bookmarks_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `user_job_idx` ON `bookmarks` (`userId`,`jobId`);--> statement-breakpoint
CREATE INDEX `user_created_idx` ON `bookmarks` (`userId`,`createdAt`);