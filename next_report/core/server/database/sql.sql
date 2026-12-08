/*
  ------------------------------------------------------------------------------------------------
    Next Report - Modern Report System
  ------------------------------------------------------------------------------------------------
  _   _ ________   _________ _____ ____  _____  ______ 
 | \ | |  ____\ \ / /__   __/ ____/ __ \|  __ \|  ____|
 |  \| | |__   \ V /   | | | |   | |  | | |__) | |__   
 | . ` |  __|   > <    | | | |   | |  | |  _  /|  __|  
 | |\  | |____ / . \   | | | |___| |__| | | \ \| |____ 
 |_| \_|______/_/ \_\  |_|  \_____\____/|_|  \_\______|                                                       
                                                       
  ------------------------------------------------------------------------------------------------
    Created for Nextcore Studio by Junnho
  ------------------------------------------------------------------------------------------------
    
    Author: Nextcore Studio
    Copyright © 2026 Junnho. All rights reserved.
    Copyright © 2026 Nextcore Studio. All rights reserved.
    License: EULA (see LICENSE file)

    Website: https://www.nextcorestudio.com/    
    Documentation: https://www.nextcorestudio.com/docs/next-report/
    Script Page: https://www.nextcorestudio.com/scripts/next-report/

--------------------------------------------------------------------------------------------------
*/

/*
  IMPORTANT:
  Do NOT import this SQL file manually.
  next_report creates and migrates its database structure automatically at startup.
  Manual imports can create schema collisions, duplicate indexes, or inconsistent table state.
  Only use this file as a last resort if next_report fails to create the tables automatically.
*/

CREATE TABLE IF NOT EXISTS `next_reports` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `author` varchar(50) NOT NULL,
  `author_name` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `status` varchar(50) DEFAULT 'open',
  `claimed_by` longtext DEFAULT NULL,
  `messages` longtext,
  `message_storage_version` tinyint unsigned NOT NULL DEFAULT 1,
  `options` longtext,
  `coords` longtext,
  `created_at` timestamp DEFAULT current_timestamp(),
  `updated_at` timestamp DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  KEY `idx_author` (`author`),
  KEY `idx_updated_at` (`updated_at`),
  KEY `idx_author_updated` (`author`, `updated_at`),
  KEY `idx_status_updated` (`status`, `updated_at`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `next_report_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `channel_type` varchar(16) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `sender` varchar(120) NOT NULL,
  `sender_name` varchar(100) DEFAULT NULL,
  `content` text NOT NULL,
  `message_type` varchar(16) NOT NULL DEFAULT 'user',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_channel_created` (`channel_type`, `channel_id`, `created_at`, `id`),
  KEY `idx_channel_id` (`channel_type`, `channel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `next_report_message_attachments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `message_id` bigint(20) unsigned NOT NULL,
  `url` varchar(2048) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `mime` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_message_id` (`message_id`),
  CONSTRAINT `fk_next_report_attachment_message`
    FOREIGN KEY (`message_id`) REFERENCES `next_report_messages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `next_report_message_reads` (
  `channel_type` varchar(16) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `identifier` varchar(120) NOT NULL,
  `last_read_message_id` bigint(20) unsigned DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`channel_type`, `channel_id`, `identifier`),
  KEY `idx_read_message` (`last_read_message_id`),
  CONSTRAINT `fk_next_report_read_report`
    FOREIGN KEY (`channel_id`) REFERENCES `next_reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_next_report_read_message`
    FOREIGN KEY (`last_read_message_id`) REFERENCES `next_report_messages` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `next_report_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `config_key` varchar(100) NOT NULL UNIQUE,
  `config_value` longtext DEFAULT NULL,
  `updated_by` varchar(50) DEFAULT 'system',
  `updated_at` timestamp DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `next_report_staff_chat` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sender` varchar(100) NOT NULL,
  `sender_name` varchar(100) NOT NULL,
  `content` text NOT NULL,
  `attachments` longtext DEFAULT NULL,
  `voice` longtext DEFAULT NULL,
  `reactions` longtext DEFAULT NULL,
  `created_at` timestamp DEFAULT current_timestamp(),
  KEY `idx_created_at` (`created_at`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
