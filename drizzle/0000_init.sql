CREATE TABLE `blog_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(512) NOT NULL,
	`subtitle` text,
	`slug` varchar(512) NOT NULL,
	`authorId` int NOT NULL,
	`bookId` int,
	`meetingDate` timestamp,
	`publishDate` timestamp,
	`readingRange` varchar(256),
	`category` varchar(128),
	`tagsJson` text,
	`excerpt` text,
	`content` text NOT NULL DEFAULT (''),
	`coverImage` text,
	`quotesJson` text,
	`discussionQuestionsJson` text,
	`keyTakeawaysJson` text,
	`readingTimeMinutes` int DEFAULT 0,
	`status` enum('draft','published') NOT NULL DEFAULT 'draft',
	`metaDescription` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `blog_posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `blog_posts_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(512) NOT NULL,
	`author` varchar(256) NOT NULL,
	`coverImage` text,
	`description` text,
	`totalPages` int,
	`currentReadingStatus` enum('upcoming','reading','completed') NOT NULL DEFAULT 'upcoming',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `books_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`token` varchar(128) NOT NULL,
	`role` enum('editor','admin') NOT NULL DEFAULT 'editor',
	`used` boolean NOT NULL DEFAULT false,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `invites_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `reading_cycles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int,
	`meetingDate` timestamp,
	`assignedAuthorId` int,
	`readingRange` varchar(256),
	`plannedPublishDate` timestamp,
	`status` enum('pending','draft','published') NOT NULL DEFAULT 'pending',
	`cycleOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reading_cycles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin','editor') NOT NULL DEFAULT 'editor',
	`bio` text,
	`profileImage` text,
	`rotationOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
