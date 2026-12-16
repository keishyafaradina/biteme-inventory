-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 16, 2026 at 07:51 AM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `biteme_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `activity_type` varchar(50) NOT NULL,
  `description` varchar(255) NOT NULL,
  `stock_change` varchar(100) DEFAULT '-',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `activity_type`, `description`, `stock_change`, `created_at`) VALUES
(1, 'Penjualan', 'Terjual 17 porsi Iced Strawberry Milk', 'Sirup Strawberry -0.68 liter, Susu Full Cream -3.4 liter, Es Batu Kristal -3.4 kg, Gelas Cup 16oz + ', '2026-12-16 03:02:17'),
(2, 'Closing (Cross Check)', 'Closing fisik 33 bahan siap pakai', 'Stok aktual jadi stok awal baru', '2026-12-16 03:03:06'),
(3, 'Penjualan', 'Terjual 18 porsi Teriyaki Chicken Bowl', 'Daging Ayam Fillet -2.7 kg, Beras Pandan Wangi -3.6 kg, Saus Tiram -0.54 botol, Bawang Putih -0.18 k', '2026-12-16 03:51:42');

-- --------------------------------------------------------

--
-- Table structure for table `biteme_menus`
--

CREATE TABLE `biteme_menus` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` int(11) NOT NULL,
  `recipe` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `biteme_menus`
--

INSERT INTO `biteme_menus` (`id`, `name`, `price`, `recipe`) VALUES
(1, 'Chicken Rice Bowl', 28000, 'Ayam Fillet 150 gr, Beras 200 gr'),
(2, 'Spicy Crispy Chicken', 32000, 'Ayam Fillet 200 gr, Saus Sambal 20 ml'),
(3, 'Mozza Chicken Melt', 38000, 'Ayam Fillet 200 gr, Keju Mozza 80 gr'),
(4, 'Teriyaki Chicken Bowl', 30000, 'Ayam Fillet 150 gr, Beras 200 gr, Saus Tiram 15 ml, Bawang Putih 10 gr'),
(5, 'Salted Egg Crispy Bowl', 35000, 'Ayam Fillet 150 gr, Tepung Crispy 80 gr, Telur 1 butir, Mentega 20 gr'),
(6, 'Blackpepper Chicken Rice', 31000, 'Ayam Fillet 150 gr, Beras 200 gr, Lada Bubuk 5 gr, Kecap Manis 15 ml'),
(7, 'Crispy Chicken Wrap', 26000, 'Ayam Fillet 120 gr, Selada 30 gr, Saus Sambal 15 ml'),
(8, 'Iced Lemon Tea', 15000, 'Teh Hitam 5 gr, Gula Cair 30 ml, Lemon 50 gr, Es Batu 200 gr, Cup 1 pcs'),
(9, 'Iced Matcha Latte', 24000, 'Bubuk Matcha 15 gr, Susu Full Cream 180 ml, Gula Cair 20 ml, Cup 1 pcs'),
(10, 'Thai Tea Original', 18000, 'Bubuk Thai Tea 15 gr, Susu Full Cream 150 ml, Gula Cair 30 ml, Cup 1 pcs'),
(11, 'Iced Strawberry Milk', 22000, 'Sirup Strawberry 40 ml, Susu Full Cream 200 ml, Es Batu 200 gr, Cup 1 pcs'),
(12, 'Iced Americano', 18000, 'Biji Kopi Espresso 20 gr, Es Batu 200 gr, Cup 1 pcs');

-- --------------------------------------------------------

--
-- Table structure for table `closing_logs`
--

CREATE TABLE `closing_logs` (
  `id` int(11) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `menu_name` varchar(100) NOT NULL,
  `qty` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `closing_logs`
--

INSERT INTO `closing_logs` (`id`, `menu_id`, `menu_name`, `qty`, `created_at`) VALUES
(1, 12, 'Iced Americano', 14, '2026-12-16 00:56:32'),
(2, 11, 'Iced Strawberry Milk', 16, '2026-12-16 00:56:47'),
(3, 5, 'Salted Egg Crispy Bowl', 11, '2026-12-16 00:56:55'),
(4, 2, 'Spicy Crispy Chicken', 13, '2026-12-16 00:57:06'),
(5, 3, 'Mozza Chicken Melt', 5, '2026-12-16 01:41:35'),
(6, 5, 'Salted Egg Crispy Bowl', 5, '2026-12-16 01:56:22'),
(7, 9, 'Iced Matcha Latte', 14, '2026-12-16 01:57:27'),
(8, 8, 'Iced Lemon Tea', 27, '2026-12-16 01:58:26'),
(9, 3, 'Mozza Chicken Melt', 15, '2026-12-16 01:58:54'),
(10, 6, 'Blackpepper Chicken Rice', 9, '2026-12-16 02:03:50'),
(11, 10, 'Thai Tea Original', 14, '2026-12-16 02:08:23'),
(12, 5, 'Salted Egg Crispy Bowl', 32, '2026-12-16 02:09:01'),
(13, 5, 'Salted Egg Crispy Bowl', 28, '2026-12-16 02:09:57'),
(14, 11, 'Iced Strawberry Milk', 17, '2026-12-16 03:02:17'),
(15, 4, 'Teriyaki Chicken Bowl', 18, '2026-12-16 03:51:42');

-- --------------------------------------------------------

--
-- Table structure for table `cross_checks`
--

CREATE TABLE `cross_checks` (
  `id` int(11) NOT NULL,
  `ingredient_id` int(11) NOT NULL,
  `ingredient_name` varchar(100) NOT NULL,
  `expected_stock` decimal(10,2) NOT NULL,
  `actual_stock` decimal(10,2) NOT NULL,
  `difference` decimal(10,2) NOT NULL,
  `closing_method` enum('cross_check','stok_seharusnya') NOT NULL DEFAULT 'cross_check',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cross_checks`
--

INSERT INTO `cross_checks` (`id`, `ingredient_id`, `ingredient_name`, `expected_stock`, `actual_stock`, `difference`, `closing_method`, `created_at`) VALUES
(1, 34, 'Ayam Utuh Mentah', 20.00, 15.00, -5.00, 'cross_check', '2026-12-16 01:41:56'),
(2, 33, 'Sedotan Plastik', 250.00, 250.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(3, 32, 'Gelas Cup 16oz + Tutup', 135.00, 135.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(4, 31, 'Es Batu Kristal', 21.60, 21.60, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(5, 30, 'Buah Lemon Segar', 3.00, 3.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(6, 29, 'Gula Cair', 8.30, 8.30, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(7, 28, 'Sirup Strawberry', 4.32, 4.32, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(8, 27, 'Biji Kopi Espresso', 4.00, 4.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(9, 26, 'Bubuk Thai Tea', 7.30, 7.30, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(10, 25, 'Bubuk Matcha', 5.00, 5.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(11, 24, 'Teh Hitam Celup', 10.00, 10.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(12, 23, 'Sendok Plastik', 200.00, 200.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(13, 22, 'Paper Rice Bowl', 150.00, 150.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(14, 21, 'Telur Ayam', 45.00, 45.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(15, 20, 'Timun & Tomat', 5.00, 5.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(16, 19, 'Selada Segar', 3.00, 3.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(17, 18, 'Mentega / Butter', 2.80, 2.80, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(18, 17, 'Susu Full Cream', 1.98, 1.98, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(19, 16, 'Lada Bubuk', 11.55, 11.55, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(20, 15, 'Gula Pasir', 7.00, 7.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(21, 14, 'Garam Halus', 5.00, 5.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(22, 13, 'Saus Tomat', 6.00, 6.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(23, 12, 'Saus Tiram', 5.00, 5.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(24, 11, 'Kecap Manis', 7.82, 7.82, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(25, 10, 'Cabai Rawit Merah', 5.00, 5.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(26, 9, 'Bawang Merah', 3.00, 3.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(27, 8, 'Bawang Putih', 4.00, 4.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(28, 7, 'Tepung Maizena', 6.00, 6.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(29, 6, 'Tepung Crispy', 10.20, 10.20, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(30, 5, 'Keju Mozzarella', 8.00, 8.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(31, 4, 'Saus Sambal BiteMe', 7.00, 7.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(32, 3, 'Minyak Goreng', 18.00, 18.00, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(33, 2, 'Beras Pandan Wangi', 12.20, 12.20, 0.00, 'cross_check', '2026-12-16 03:03:06'),
(34, 1, 'Daging Ayam Fillet', 6.65, 6.65, 0.00, 'cross_check', '2026-12-16 03:03:06');

-- --------------------------------------------------------

--
-- Table structure for table `ingredients`
--

CREATE TABLE `ingredients` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(60) NOT NULL,
  `stock` decimal(10,2) NOT NULL DEFAULT 0.00,
  `min_stock` decimal(10,2) NOT NULL DEFAULT 5.00,
  `unit` varchar(30) NOT NULL DEFAULT 'kg',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `item_type` enum('siap_pakai','mentah') NOT NULL DEFAULT 'siap_pakai',
  `initial_stock` decimal(10,2) NOT NULL DEFAULT 0.00,
  `raw_material_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ingredients`
--

INSERT INTO `ingredients` (`id`, `name`, `category`, `stock`, `min_stock`, `unit`, `created_at`, `item_type`, `initial_stock`, `raw_material_id`) VALUES
(1, 'Daging Ayam Fillet', 'Protein', 3.95, 5.00, 'kg', '2026-12-15 15:51:51', 'siap_pakai', 6.65, 34),
(2, 'Beras Pandan Wangi', 'Bahan Pokok', 8.60, 10.00, 'kg', '2026-12-15 15:51:51', 'siap_pakai', 12.20, NULL),
(3, 'Minyak Goreng', 'Dapur', 18.00, 6.00, 'liter', '2026-12-15 15:51:51', 'siap_pakai', 18.00, NULL),
(4, 'Saus Sambal BiteMe', 'Saus & Bumbu', 7.00, 4.00, 'botol', '2026-12-15 15:51:51', 'siap_pakai', 7.00, NULL),
(5, 'Keju Mozzarella', 'Dairy', 8.00, 5.00, 'kg', '2026-12-15 15:51:51', 'siap_pakai', 8.00, NULL),
(6, 'Tepung Crispy', 'Bahan Kering', 10.20, 5.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 10.20, NULL),
(7, 'Tepung Maizena', 'Bahan Kering', 6.00, 3.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 6.00, NULL),
(8, 'Bawang Putih', 'Bumbu Segar', 3.82, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 4.00, NULL),
(9, 'Bawang Merah', 'Bumbu Segar', 3.00, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 3.00, NULL),
(10, 'Cabai Rawit Merah', 'Bumbu Segar', 5.00, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 5.00, NULL),
(11, 'Kecap Manis', 'Saus & Bumbu', 7.82, 3.00, 'botol', '2026-12-15 16:37:10', 'siap_pakai', 7.82, NULL),
(12, 'Saus Tiram', 'Saus & Bumbu', 4.46, 2.00, 'botol', '2026-12-15 16:37:10', 'siap_pakai', 5.00, NULL),
(13, 'Saus Tomat', 'Saus & Bumbu', 6.00, 3.00, 'botol', '2026-12-15 16:37:10', 'siap_pakai', 6.00, NULL),
(14, 'Garam Halus', 'Bumbu Kering', 5.00, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 5.00, NULL),
(15, 'Gula Pasir', 'Bumbu Kering', 7.00, 3.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 7.00, NULL),
(16, 'Lada Bubuk', 'Bumbu Kering', 11.55, 5.00, 'pack', '2026-12-15 16:37:10', 'siap_pakai', 11.55, NULL),
(17, 'Susu Full Cream', 'Dairy', 1.98, 4.00, 'liter', '2026-12-15 16:37:10', 'siap_pakai', 1.98, NULL),
(18, 'Mentega / Butter', 'Dairy', 2.80, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 2.80, NULL),
(19, 'Selada Segar', 'Sayuran', 3.00, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 3.00, NULL),
(20, 'Timun & Tomat', 'Sayuran', 5.00, 2.00, 'kg', '2026-12-15 16:37:10', 'siap_pakai', 5.00, NULL),
(21, 'Telur Ayam', 'Protein', 45.00, 20.00, 'butir', '2026-12-15 16:37:10', 'siap_pakai', 45.00, NULL),
(22, 'Paper Rice Bowl', 'Packaging', 150.00, 50.00, 'pcs', '2026-12-15 16:37:10', 'siap_pakai', 150.00, NULL),
(23, 'Sendok Plastik', 'Packaging', 200.00, 50.00, 'pcs', '2026-12-15 16:37:10', 'siap_pakai', 200.00, NULL),
(24, 'Teh Hitam Celup', 'Minuman', 10.00, 3.00, 'pack', '2026-12-15 16:39:35', 'siap_pakai', 10.00, NULL),
(25, 'Bubuk Matcha', 'Minuman', 5.00, 2.00, 'pack', '2026-12-15 16:39:35', 'siap_pakai', 5.00, NULL),
(26, 'Bubuk Thai Tea', 'Minuman', 7.30, 3.00, 'pack', '2026-12-15 16:39:35', 'siap_pakai', 7.30, NULL),
(27, 'Biji Kopi Espresso', 'Minuman', 4.00, 2.00, 'kg', '2026-12-15 16:39:35', 'siap_pakai', 4.00, NULL),
(28, 'Sirup Strawberry', 'Minuman', 4.32, 2.00, 'liter', '2026-12-15 16:39:35', 'siap_pakai', 4.32, NULL),
(29, 'Gula Cair', 'Minuman', 8.30, 3.00, 'liter', '2026-12-15 16:39:35', 'siap_pakai', 8.30, NULL),
(30, 'Buah Lemon Segar', 'Sayuran & Buah', 3.00, 2.00, 'kg', '2026-12-15 16:39:35', 'siap_pakai', 3.00, NULL),
(31, 'Es Batu Kristal', 'Minuman', 21.60, 10.00, 'kg', '2026-12-15 16:39:35', 'siap_pakai', 21.60, NULL),
(32, 'Gelas Cup 16oz + Tutup', 'Packaging', 135.00, 50.00, 'pcs', '2026-12-15 16:39:35', 'siap_pakai', 135.00, NULL),
(33, 'Sedotan Plastik', 'Packaging', 250.00, 60.00, 'pcs', '2026-12-15 16:39:35', 'siap_pakai', 250.00, NULL),
(34, 'Ayam Utuh Mentah', 'Bahan Mentah', 15.00, 5.00, 'kg', '2026-12-16 01:01:51', 'mentah', 20.00, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `ingredient_usage_logs`
--

CREATE TABLE `ingredient_usage_logs` (
  `id` int(11) NOT NULL,
  `closing_id` int(11) NOT NULL,
  `menu_name` varchar(100) NOT NULL,
  `ingredient_id` int(11) NOT NULL,
  `ingredient_name` varchar(100) NOT NULL,
  `used_qty` decimal(10,2) NOT NULL,
  `unit` varchar(30) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ingredient_usage_logs`
--

INSERT INTO `ingredient_usage_logs` (`id`, `closing_id`, `menu_name`, `ingredient_id`, `ingredient_name`, `used_qty`, `unit`, `created_at`) VALUES
(1, 7, 'Iced Matcha Latte', 25, 'Bubuk Matcha', 210.00, 'pack', '2026-12-16 01:57:27'),
(2, 7, 'Iced Matcha Latte', 17, 'Susu Full Cream', 2.52, 'liter', '2026-12-16 01:57:27'),
(3, 7, 'Iced Matcha Latte', 29, 'Gula Cair', 0.28, 'liter', '2026-12-16 01:57:27'),
(4, 7, 'Iced Matcha Latte', 32, 'Gelas Cup 16oz + Tutup', 14.00, 'pcs', '2026-12-16 01:57:27'),
(5, 10, 'Blackpepper Chicken Rice', 1, 'Daging Ayam Fillet', 1.35, 'kg', '2026-12-16 02:03:50'),
(6, 10, 'Blackpepper Chicken Rice', 2, 'Beras Pandan Wangi', 1.80, 'kg', '2026-12-16 02:03:50'),
(7, 10, 'Blackpepper Chicken Rice', 16, 'Lada Bubuk', 0.45, 'pack', '2026-12-16 02:03:50'),
(8, 10, 'Blackpepper Chicken Rice', 11, 'Kecap Manis', 0.18, 'botol', '2026-12-16 02:03:50'),
(9, 11, 'Thai Tea Original', 26, 'Bubuk Thai Tea', 0.70, 'pack', '2026-12-16 02:08:23'),
(10, 11, 'Thai Tea Original', 17, 'Susu Full Cream', 2.10, 'liter', '2026-12-16 02:08:23'),
(11, 11, 'Thai Tea Original', 29, 'Gula Cair', 0.42, 'liter', '2026-12-16 02:08:23'),
(12, 11, 'Thai Tea Original', 32, 'Gelas Cup 16oz + Tutup', 14.00, 'pcs', '2026-12-16 02:08:23'),
(13, 12, 'Salted Egg Crispy Bowl', 1, 'Daging Ayam Fillet', 4.80, 'kg', '2026-12-16 02:09:01'),
(14, 12, 'Salted Egg Crispy Bowl', 6, 'Tepung Crispy', 2.56, 'kg', '2026-12-16 02:09:01'),
(15, 12, 'Salted Egg Crispy Bowl', 21, 'Telur Ayam', 32.00, 'butir', '2026-12-16 02:09:01'),
(16, 12, 'Salted Egg Crispy Bowl', 18, 'Mentega / Butter', 0.64, 'kg', '2026-12-16 02:09:01'),
(17, 13, 'Salted Egg Crispy Bowl', 1, 'Daging Ayam Fillet', 4.20, 'kg', '2026-12-16 02:09:57'),
(18, 13, 'Salted Egg Crispy Bowl', 6, 'Tepung Crispy', 2.24, 'kg', '2026-12-16 02:09:57'),
(19, 13, 'Salted Egg Crispy Bowl', 21, 'Telur Ayam', 28.00, 'butir', '2026-12-16 02:09:57'),
(20, 13, 'Salted Egg Crispy Bowl', 18, 'Mentega / Butter', 0.56, 'kg', '2026-12-16 02:09:57'),
(21, 14, 'Iced Strawberry Milk', 28, 'Sirup Strawberry', 0.68, 'liter', '2026-12-16 03:02:17'),
(22, 14, 'Iced Strawberry Milk', 17, 'Susu Full Cream', 3.40, 'liter', '2026-12-16 03:02:17'),
(23, 14, 'Iced Strawberry Milk', 31, 'Es Batu Kristal', 3.40, 'kg', '2026-12-16 03:02:17'),
(24, 14, 'Iced Strawberry Milk', 32, 'Gelas Cup 16oz + Tutup', 17.00, 'pcs', '2026-12-16 03:02:17'),
(25, 15, 'Teriyaki Chicken Bowl', 1, 'Daging Ayam Fillet', 2.70, 'kg', '2026-12-16 03:51:42'),
(26, 15, 'Teriyaki Chicken Bowl', 2, 'Beras Pandan Wangi', 3.60, 'kg', '2026-12-16 03:51:42'),
(27, 15, 'Teriyaki Chicken Bowl', 12, 'Saus Tiram', 0.54, 'botol', '2026-12-16 03:51:42'),
(28, 15, 'Teriyaki Chicken Bowl', 8, 'Bawang Putih', 0.18, 'kg', '2026-12-16 03:51:42');

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `id` int(11) NOT NULL,
  `nama_inventory` varchar(100) NOT NULL,
  `jenis` enum('bahan_siap_pakai','bahan_mentah') NOT NULL,
  `stok_awal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `stok_sekarang` decimal(10,2) NOT NULL DEFAULT 0.00,
  `satuan` varchar(30) NOT NULL,
  `batas_minimum` decimal(10,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menus`
--

CREATE TABLE `menus` (
  `id` int(11) NOT NULL,
  `nama_menu` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu_compositions`
--

CREATE TABLE `menu_compositions` (
  `id` int(11) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `inventory_id` int(11) NOT NULL,
  `jumlah_penggunaan` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu_recipes`
--

CREATE TABLE `menu_recipes` (
  `id` int(11) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `ingredient_id` int(11) NOT NULL,
  `qty_used` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_recipes`
--

INSERT INTO `menu_recipes` (`id`, `menu_id`, `ingredient_id`, `qty_used`) VALUES
(1, 1, 1, 0.15),
(2, 1, 2, 0.20),
(3, 1, 22, 1.00),
(4, 2, 1, 0.20),
(5, 2, 6, 0.05),
(6, 3, 1, 0.20),
(7, 3, 5, 0.08),
(8, 4, 1, 0.15),
(9, 4, 2, 0.20),
(10, 4, 12, 0.03),
(11, 4, 8, 0.01),
(12, 5, 1, 0.15),
(13, 5, 6, 0.08),
(14, 5, 21, 1.00),
(15, 5, 18, 0.02),
(16, 6, 1, 0.15),
(17, 6, 2, 0.20),
(18, 6, 16, 0.05),
(19, 6, 11, 0.02),
(20, 7, 1, 0.12),
(21, 7, 19, 0.03),
(22, 8, 24, 0.05),
(23, 8, 29, 0.03),
(24, 8, 30, 0.05),
(25, 8, 31, 0.20),
(26, 8, 32, 1.00),
(27, 9, 25, 0.05),
(28, 9, 17, 0.18),
(29, 9, 29, 0.02),
(30, 9, 32, 1.00),
(31, 10, 26, 0.05),
(32, 10, 17, 0.15),
(33, 10, 29, 0.03),
(34, 10, 32, 1.00),
(35, 11, 28, 0.04),
(36, 11, 17, 0.20),
(37, 11, 31, 0.20),
(38, 11, 32, 1.00),
(39, 12, 27, 0.02),
(40, 12, 31, 0.20),
(41, 12, 32, 1.00);

-- --------------------------------------------------------

--
-- Table structure for table `raw_to_ready_map`
--

CREATE TABLE `raw_to_ready_map` (
  `id` int(11) NOT NULL,
  `bahan_mentah_id` int(11) NOT NULL,
  `bahan_siap_pakai_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sales_transactions`
--

CREATE TABLE `sales_transactions` (
  `id` int(11) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `jumlah_terjual` int(11) NOT NULL,
  `waktu_transaksi` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_adjustments`
--

CREATE TABLE `stock_adjustments` (
  `id` int(11) NOT NULL,
  `inventory_id` int(11) NOT NULL,
  `jenis_perubahan` enum('penambahan','pengurangan') NOT NULL,
  `jumlah` decimal(10,2) NOT NULL,
  `keterangan` varchar(255) NOT NULL,
  `waktu_perubahan` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_cross_checks`
--

CREATE TABLE `stock_cross_checks` (
  `id` int(11) NOT NULL,
  `inventory_id` int(11) NOT NULL,
  `stok_seharusnya` decimal(10,2) NOT NULL,
  `stok_aktual` decimal(10,2) NOT NULL,
  `selisih_stok` decimal(10,2) NOT NULL,
  `metode_closing` enum('cross_check_aktual','gunakan_stok_seharusnya') NOT NULL,
  `waktu_cross_check` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password_hash`, `created_at`) VALUES
(1, 'admin', '$2b$10$IB6jIkRecklvUZFHgaCmR.jIKgd7Eot3z2SxPWJKtR8Bh6l6B654q', '2026-12-15 10:34:40');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `biteme_menus`
--
ALTER TABLE `biteme_menus`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `closing_logs`
--
ALTER TABLE `closing_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cross_checks`
--
ALTER TABLE `cross_checks`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `ingredients`
--
ALTER TABLE `ingredients`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `ingredient_usage_logs`
--
ALTER TABLE `ingredient_usage_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `menus`
--
ALTER TABLE `menus`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `menu_compositions`
--
ALTER TABLE `menu_compositions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menu_id` (`menu_id`),
  ADD KEY `inventory_id` (`inventory_id`);

--
-- Indexes for table `menu_recipes`
--
ALTER TABLE `menu_recipes`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `raw_to_ready_map`
--
ALTER TABLE `raw_to_ready_map`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bahan_mentah_id` (`bahan_mentah_id`),
  ADD KEY `bahan_siap_pakai_id` (`bahan_siap_pakai_id`);

--
-- Indexes for table `sales_transactions`
--
ALTER TABLE `sales_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menu_id` (`menu_id`);

--
-- Indexes for table `stock_adjustments`
--
ALTER TABLE `stock_adjustments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `inventory_id` (`inventory_id`);

--
-- Indexes for table `stock_cross_checks`
--
ALTER TABLE `stock_cross_checks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `inventory_id` (`inventory_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `biteme_menus`
--
ALTER TABLE `biteme_menus`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `closing_logs`
--
ALTER TABLE `closing_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `cross_checks`
--
ALTER TABLE `cross_checks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `ingredients`
--
ALTER TABLE `ingredients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `ingredient_usage_logs`
--
ALTER TABLE `ingredient_usage_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `menus`
--
ALTER TABLE `menus`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `menu_compositions`
--
ALTER TABLE `menu_compositions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `menu_recipes`
--
ALTER TABLE `menu_recipes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `raw_to_ready_map`
--
ALTER TABLE `raw_to_ready_map`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sales_transactions`
--
ALTER TABLE `sales_transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_adjustments`
--
ALTER TABLE `stock_adjustments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_cross_checks`
--
ALTER TABLE `stock_cross_checks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `menu_compositions`
--
ALTER TABLE `menu_compositions`
  ADD CONSTRAINT `menu_compositions_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `menu_compositions_ibfk_2` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `raw_to_ready_map`
--
ALTER TABLE `raw_to_ready_map`
  ADD CONSTRAINT `raw_to_ready_map_ibfk_1` FOREIGN KEY (`bahan_mentah_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `raw_to_ready_map_ibfk_2` FOREIGN KEY (`bahan_siap_pakai_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sales_transactions`
--
ALTER TABLE `sales_transactions`
  ADD CONSTRAINT `sales_transactions_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`);

--
-- Constraints for table `stock_adjustments`
--
ALTER TABLE `stock_adjustments`
  ADD CONSTRAINT `stock_adjustments_ibfk_1` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`);

--
-- Constraints for table `stock_cross_checks`
--
ALTER TABLE `stock_cross_checks`
  ADD CONSTRAINT `stock_cross_checks_ibfk_1` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
