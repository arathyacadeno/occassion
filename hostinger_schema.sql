-- Occasions E-Commerce: Hostinger MariaDB 12.3.4 Schema
-- Converted from verified Neon PostgreSQL schema (30 tables, 298 columns)
-- Charset: utf8mb4 | Collation: utf8mb4_unicode_ci | Engine: InnoDB

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- 1. addresses
CREATE TABLE `addresses` (
  `id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `house` TEXT NOT NULL,
  `street` TEXT NOT NULL,
  `area` TEXT NOT NULL,
  `city` VARCHAR(150) NOT NULL,
  `state` VARCHAR(150) NOT NULL,
  `pin_code` VARCHAR(20) NOT NULL,
  `latitude` DECIMAL(10,7) NULL,
  `longitude` DECIMAL(10,7) NULL,
  `type` VARCHAR(64) NULL DEFAULT 'Home',
  `is_default` INT NULL DEFAULT 0,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. festive_campaigns (parent of campaign_email_logs)
CREATE TABLE `festive_campaigns` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `campaign_name` VARCHAR(255) NOT NULL,
  `festival_type` VARCHAR(100) NOT NULL,
  `email_subject` VARCHAR(255) NOT NULL,
  `email_heading` VARCHAR(255) NOT NULL,
  `email_content` LONGTEXT NOT NULL,
  `banner_image` TEXT NULL,
  `discount_percentage` INT NULL,
  `coupon_code` VARCHAR(100) NULL,
  `cta_text` VARCHAR(100) NULL DEFAULT 'Shop Now',
  `cta_url` VARCHAR(255) NULL DEFAULT 'https://occasionswithflowers.com',
  `scheduled_at` DATETIME(3) NULL,
  `status` VARCHAR(50) NULL DEFAULT 'Draft',
  `recipient_filter` VARCHAR(50) NULL DEFAULT 'all',
  `total_recipients` INT NULL DEFAULT 0,
  `sent_count` INT NULL DEFAULT 0,
  `failed_count` INT NULL DEFAULT 0,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `email_theme` VARCHAR(64) NULL DEFAULT 'clean-white',
  `banner_bg` VARCHAR(32) NULL DEFAULT '#FFFFFF',
  `footer_address` VARCHAR(500) NULL,
  `offer_start_date` VARCHAR(64) NULL,
  `offer_end_date` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_campaigns_scheduled` (`scheduled_at`),
  INDEX `idx_campaigns_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. newsletter_subscribers (parent of campaign_email_logs)
CREATE TABLE `newsletter_subscribers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NULL DEFAULT 1,
  `subscribed_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `consent_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `unsubscribed_at` DATETIME(3) NULL,
  `source` VARCHAR(100) NULL DEFAULT 'footer',
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `newsletter_subscribers_email_key` (`email`),
  INDEX `idx_subscribers_active` (`is_active`),
  INDEX `idx_subscribers_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. campaign_email_logs
CREATE TABLE `campaign_email_logs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `campaign_id` INT NULL,
  `subscriber_id` INT NULL,
  `email` VARCHAR(255) NOT NULL,
  `delivery_status` VARCHAR(50) NULL DEFAULT 'pending',
  `sent_at` DATETIME(3) NULL,
  `error_message` TEXT NULL,
  `provider_message_id` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_logs_campaign` (`campaign_id`),
  INDEX `idx_logs_email` (`email`),
  CONSTRAINT `campaign_email_logs_campaign_id_fkey`
    FOREIGN KEY (`campaign_id`) REFERENCES `festive_campaigns` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `campaign_email_logs_subscriber_id_fkey`
    FOREIGN KEY (`subscriber_id`) REFERENCES `newsletter_subscribers` (`id`) ON DELETE SET NULL ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. cart_items
CREATE TABLE `cart_items` (
  `id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `product_id` VARCHAR(191) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `variant_id` VARCHAR(191) NULL,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. categories
CREATE TABLE `categories` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `image` TEXT NULL,
  `display_order` INT NULL DEFAULT 0,
  `active` INT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. category_custom_options
CREATE TABLE `category_custom_options` (
  `category_key` VARCHAR(191) NOT NULL,
  `config_json` LONGTEXT NOT NULL,
  `updated_at` VARCHAR(64) NULL,
  PRIMARY KEY (`category_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. category_filter_tabs
CREATE TABLE `category_filter_tabs` (
  `id` VARCHAR(191) NOT NULL,
  `category_id` VARCHAR(191) NOT NULL,
  `category_slug` VARCHAR(191) NOT NULL,
  `label` VARCHAR(255) NOT NULL,
  `tab_id` VARCHAR(191) NOT NULL,
  `keywords` TEXT NULL,
  `display_order` INT NULL DEFAULT 1,
  `active` INT NULL DEFAULT 1,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `description` TEXT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_cat_filter_tabs_order` (`display_order`),
  INDEX `idx_cat_filter_tabs_slug` (`category_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. contact_inquiries
CREATE TABLE `contact_inquiries` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NULL,
  `subject` VARCHAR(255) NULL,
  `message` TEXT NOT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. coupons
CREATE TABLE `coupons` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(100) NOT NULL,
  `discount_type` VARCHAR(50) NOT NULL,
  `discount_value` DECIMAL(12,2) NOT NULL,
  `min_order_value` DECIMAL(12,2) NULL DEFAULT 0.00,
  `max_discount` DECIMAL(12,2) NULL,
  `expiry_date` VARCHAR(64) NULL,
  `usage_limit` INT NULL DEFAULT 1000,
  `times_used` INT NULL DEFAULT 0,
  `active` INT NULL DEFAULT 1,
  `start_date` DATETIME(3) NULL,
  `campaign_id` INT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. delivery_settings
CREATE TABLE `delivery_settings` (
  `key` VARCHAR(191) NOT NULL,
  `value` LONGTEXT NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. delivery_tiers
CREATE TABLE `delivery_tiers` (
  `id` VARCHAR(191) NOT NULL,
  `min_km` DOUBLE NOT NULL,
  `max_km` DOUBLE NOT NULL,
  `charge` DOUBLE NOT NULL,
  `label` VARCHAR(255) NULL,
  `active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. flower_types
CREATE TABLE `flower_types` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `image` TEXT NULL,
  `description` TEXT NULL,
  `is_active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. highlights (parent of highlight_gallery_images)
CREATE TABLE `highlights` (
  `id` VARCHAR(64) NOT NULL,
  `slug` VARCHAR(128) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` TEXT NULL,
  `tag` VARCHAR(100) NULL,
  `description` TEXT NULL,
  `cover_image` TEXT NOT NULL,
  `starting_price` DECIMAL(12,2) NULL DEFAULT 0.00,
  `price_display` VARCHAR(100) NULL,
  `whatsapp_number` VARCHAR(30) NULL DEFAULT '918606464700',
  `whatsapp_text` TEXT NULL,
  `call_number` VARCHAR(30) NULL DEFAULT '+918606464700',
  `call_text` VARCHAR(100) NULL DEFAULT 'Call Atelier Directly',
  `guarantee_text` VARCHAR(255) NULL DEFAULT '100% Freshness Guarantee',
  `features` TEXT NULL DEFAULT '[]',
  `active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `highlights_slug_key` (`slug`),
  INDEX `idx_highlights_active_order` (`active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. highlight_gallery_images
CREATE TABLE `highlight_gallery_images` (
  `id` VARCHAR(64) NOT NULL,
  `highlight_id` VARCHAR(64) NOT NULL,
  `image_url` TEXT NOT NULL,
  `title` TEXT NULL,
  `alt_text` TEXT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(12,2) NULL DEFAULT 0.00,
  `display_order` INT NULL DEFAULT 0,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `idx_highlight_gallery_highlight_id` (`highlight_id`),
  CONSTRAINT `highlight_gallery_images_highlight_id_fkey`
    FOREIGN KEY (`highlight_id`) REFERENCES `highlights` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. homepage_banners
CREATE TABLE `homepage_banners` (
  `id` VARCHAR(191) NOT NULL,
  `type` VARCHAR(64) NOT NULL,
  `title` TEXT NULL,
  `subtitle` TEXT NULL,
  `button_text` VARCHAR(255) NULL,
  `button_link` TEXT NULL,
  `desktop_image` TEXT NOT NULL,
  `mobile_image` TEXT NULL,
  `badge` VARCHAR(100) NULL,
  `active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  `created_at` VARCHAR(64) NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. homepage_sections
CREATE TABLE `homepage_sections` (
  `key` VARCHAR(191) NOT NULL,
  `title` TEXT NULL,
  `subtitle` TEXT NULL,
  `product_ids` LONGTEXT NULL,
  `active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. media
CREATE TABLE `media` (
  `id` VARCHAR(191) NOT NULL,
  `url` TEXT NOT NULL,
  `public_id` VARCHAR(255) NULL,
  `filename` VARCHAR(255) NULL,
  `format` VARCHAR(32) NULL,
  `size` INT NULL,
  `width` INT NULL,
  `height` INT NULL,
  `folder` VARCHAR(100) NULL DEFAULT 'products',
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. occasions
CREATE TABLE `occasions` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `image` TEXT NULL,
  `href` TEXT NULL,
  `whatsapp_message` TEXT NULL,
  `active` INT NULL DEFAULT 1,
  `display_order` INT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. order_email_logs
CREATE TABLE `order_email_logs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` VARCHAR(191) NOT NULL,
  `event_type` VARCHAR(100) NOT NULL,
  `order_status` VARCHAR(100) NOT NULL,
  `recipient_email` VARCHAR(255) NULL,
  `delivery_status` VARCHAR(50) NOT NULL,
  `provider_message_id` VARCHAR(255) NULL,
  `error_message` TEXT NULL,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. order_items
CREATE TABLE `order_items` (
  `id` VARCHAR(191) NOT NULL,
  `order_id` VARCHAR(191) NOT NULL,
  `product_id` VARCHAR(191) NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `product_price` DECIMAL(12,2) NOT NULL,
  `quantity` INT NOT NULL,
  `product_image` TEXT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `customization_data` LONGTEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. orders
CREATE TABLE `orders` (
  `id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NULL,
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_email` VARCHAR(255) NOT NULL,
  `customer_phone` VARCHAR(50) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `delivery_charge` DECIMAL(12,2) NOT NULL,
  `discount` DECIMAL(12,2) NULL DEFAULT 0.00,
  `final_amount` DECIMAL(12,2) NOT NULL,
  `coupon_code` VARCHAR(100) NULL,
  `delivery_address` LONGTEXT NOT NULL,
  `payment_method` TEXT NOT NULL,
  `payment_status` VARCHAR(50) NOT NULL,
  `order_status` VARCHAR(50) NOT NULL,
  `tracking_timeline` LONGTEXT NOT NULL,
  `notes` TEXT NULL,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `whatsapp_customer_notified` INT NULL DEFAULT 0,
  `whatsapp_status` VARCHAR(50) NULL DEFAULT 'pending',
  `whatsapp_message_id` VARCHAR(255) NULL,
  `whatsapp_last_error` TEXT NULL,
  `whatsapp_last_status_at` DATETIME(3) NULL,
  `whatsapp_history` JSON NULL DEFAULT '[]',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. phone_otps
CREATE TABLE `phone_otps` (
  `phone` VARCHAR(50) NOT NULL,
  `otp` VARCHAR(32) NOT NULL,
  `expires_at` BIGINT NOT NULL,
  `created_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. product_customizations
CREATE TABLE `product_customizations` (
  `id` VARCHAR(191) NOT NULL,
  `enabled` INT NULL DEFAULT 1,
  `config_json` LONGTEXT NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. products
CREATE TABLE `products` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `images` LONGTEXT NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `discount_price` DECIMAL(12,2) NULL,
  `stock` INT NULL DEFAULT 50,
  `sku` VARCHAR(100) NULL,
  `category_id` VARCHAR(191) NULL,
  `flower_type_id` VARCHAR(191) NULL,
  `occasion_id` VARCHAR(191) NULL,
  `featured` INT NULL DEFAULT 0,
  `active` INT NULL DEFAULT 1,
  `rating` DECIMAL(4,2) NULL DEFAULT 4.80,
  `reviews_count` INT NULL DEFAULT 12,
  `delivery_info` TEXT NULL,
  `offers` TEXT NULL,
  `includes` TEXT NULL,
  `badge` VARCHAR(100) NULL,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `type` VARCHAR(100) NULL,
  `short_description` TEXT NULL,
  `status` VARCHAR(50) NULL DEFAULT 'published',
  `tags` TEXT NULL,
  `low_stock_threshold` INT NULL DEFAULT 5,
  `attributes` LONGTEXT NULL,
  `seo_title` VARCHAR(255) NULL,
  `seo_description` TEXT NULL,
  `addon_category` VARCHAR(100) NULL,
  `display_order` INT NULL DEFAULT 0,
  `instructions` TEXT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. stem_prices
CREATE TABLE `stem_prices` (
  `id` VARCHAR(191) NOT NULL,
  `flower_name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `price_per_stem` DOUBLE NOT NULL,
  `min_stems` INT NULL DEFAULT 6,
  `max_stems` INT NULL DEFAULT 50,
  `active` INT NULL DEFAULT 1,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 27. store_settings
CREATE TABLE `store_settings` (
  `key` VARCHAR(191) NOT NULL,
  `value` LONGTEXT NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 28. users
CREATE TABLE `users` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NULL,
  `password_hash` VARCHAR(255) NULL,
  `google_id` VARCHAR(255) NULL,
  `image` TEXT NULL,
  `role` VARCHAR(50) NULL DEFAULT 'customer',
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 29. website_content
CREATE TABLE `website_content` (
  `slug` VARCHAR(191) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` LONGTEXT NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 30. wishlist_items
CREATE TABLE `wishlist_items` (
  `id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `product_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
