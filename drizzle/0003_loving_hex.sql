CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fileId` int,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`category` enum('books','movies','music','games') NOT NULL,
	`content` text NOT NULL,
	`author` varchar(100) NOT NULL,
	`rating` int DEFAULT 0,
	`year` int,
	`coverImage` text,
	`tags` text,
	`published` enum('draft','published') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`),
	CONSTRAINT `reviews_slug_unique` UNIQUE(`slug`)
);
