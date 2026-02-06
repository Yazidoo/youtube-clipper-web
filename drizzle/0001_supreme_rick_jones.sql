CREATE TABLE `chapters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`startTime` int NOT NULL,
	`endTime` int NOT NULL,
	`order` int NOT NULL,
	`selected` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chapters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `clippedVideos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`chapterId` int NOT NULL,
	`originalClipUrl` varchar(512),
	`withSubtitlesUrl` varchar(512),
	`fileSize` int,
	`duration` int,
	`status` enum('pending','clipping','burning','completed','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clippedVideos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contentSummaries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`chapterId` int NOT NULL,
	`platform` varchar(50) NOT NULL,
	`content` text NOT NULL,
	`hashtags` text,
	`keywords` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contentSummaries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `processingLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`step` varchar(100) NOT NULL,
	`status` enum('started','completed','failed') NOT NULL,
	`message` text,
	`duration` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `processingLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`youtubeUrl` varchar(512) NOT NULL,
	`videoTitle` text,
	`videoDescription` text,
	`videoDuration` int,
	`videoThumbnailUrl` varchar(512),
	`status` enum('pending','downloading','analyzing','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subtitles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`chapterId` int,
	`language` varchar(10) NOT NULL,
	`srtFileUrl` varchar(512),
	`rawContent` text,
	`status` enum('pending','extracting','translating','completed','failed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subtitles_id` PRIMARY KEY(`id`)
);
