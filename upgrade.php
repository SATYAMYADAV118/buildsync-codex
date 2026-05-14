<?php
require_once dirname(__DIR__, 4) . '/wp-load.php';
global $wpdb;

$wpdb->query("ALTER TABLE {$wpdb->prefix}buildsyn_contractors ADD COLUMN gallery text DEFAULT NULL");
$wpdb->query("ALTER TABLE {$wpdb->prefix}buildsyn_contractors ADD COLUMN documents text DEFAULT NULL");

echo "done";
