CREATE TABLE `adminInvitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`token` varchar(255) NOT NULL,
	`invitedBy` int NOT NULL,
	`role` enum('admin','founder','employer','government') DEFAULT 'admin',
	`expiresAt` timestamp,
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adminInvitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `adminInvitations_email_unique` UNIQUE(`email`),
	CONSTRAINT `adminInvitations_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `webhookLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhookId` int NOT NULL,
	`eventType` varchar(255),
	`payload` json,
	`statusCode` int,
	`response` text,
	`retryCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhookLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`url` varchar(2048) NOT NULL,
	`events` json,
	`isActive` boolean DEFAULT true,
	`secret` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `adminInvitations` ADD CONSTRAINT `adminInvitations_invitedBy_users_id_fk` FOREIGN KEY (`invitedBy`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `webhookLogs` ADD CONSTRAINT `webhookLogs_webhookId_webhooks_id_fk` FOREIGN KEY (`webhookId`) REFERENCES `webhooks`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `webhooks` ADD CONSTRAINT `webhooks_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `adminInvitations_email_idx` ON `adminInvitations` (`email`);--> statement-breakpoint
CREATE INDEX `adminInvitations_token_idx` ON `adminInvitations` (`token`);--> statement-breakpoint
CREATE INDEX `adminInvitations_invitedBy_idx` ON `adminInvitations` (`invitedBy`);--> statement-breakpoint
CREATE INDEX `webhookLogs_webhook_idx` ON `webhookLogs` (`webhookId`);--> statement-breakpoint
CREATE INDEX `webhookLogs_event_idx` ON `webhookLogs` (`eventType`);--> statement-breakpoint
CREATE INDEX `webhooks_user_idx` ON `webhooks` (`userId`);