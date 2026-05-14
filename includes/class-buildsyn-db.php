<?php
if (!defined('ABSPATH')) {
    exit;
}

class Buildsyn_DB
{

    public static function init()
    {
        register_activation_hook(BUILDSYN_PLUGIN_FILE, array(__CLASS__, 'create_tables'));
        add_action('init', array(__CLASS__, 'maybe_add_stripe_columns'));
        add_action('init', array(__CLASS__, 'maybe_upgrade_project_columns_and_tables'));
    }

    public static function maybe_add_stripe_columns()
    {
        global $wpdb;
        $table = $wpdb->prefix . 'buildsyn_contractors';
        if ($wpdb->get_var("SHOW TABLES LIKE '$table'") !== $table) return;
        $cols = $wpdb->get_col("SHOW COLUMNS FROM `$table`", 0);
        $new_cols = array(
            'stripe_customer_id'              => "varchar(255) DEFAULT NULL",
            'stripe_subscription_id'          => "varchar(255) DEFAULT NULL",
            'stripe_subscription_item_id'     => "varchar(255) DEFAULT NULL",
            'stripe_payment_method_id'        => "varchar(255) DEFAULT NULL",
            'subscription_status'             => "varchar(50) DEFAULT 'inactive'",
            'subscription_current_period_end' => "datetime DEFAULT NULL",
        );
        foreach ($new_cols as $col => $def) {
            if (!in_array($col, $cols)) {
                $wpdb->query("ALTER TABLE `$table` ADD COLUMN `$col` $def");
            }
        }
    }

    public static function maybe_upgrade_project_columns_and_tables()
    {
        global $wpdb;
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');

        $projects_table = $wpdb->prefix . 'buildsyn_projects';
        if ($wpdb->get_var("SHOW TABLES LIKE '$projects_table'") === $projects_table) {
            $cols = $wpdb->get_col("SHOW COLUMNS FROM `$projects_table`", 0);
            $new_cols = array(
                'review_requested' => "tinyint(1) DEFAULT 0",
                'review_submitted' => "tinyint(1) DEFAULT 0",
                'completed_at' => "datetime DEFAULT NULL",
            );
            foreach ($new_cols as $col => $def) {
                if (!in_array($col, $cols, true)) {
                    $wpdb->query("ALTER TABLE `$projects_table` ADD COLUMN `$col` $def");
                }
            }
        }

        $charset_collate = $wpdb->get_charset_collate();
        $sql_reviews = "CREATE TABLE {$wpdb->prefix}buildsyn_reviews (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            project_id bigint(20) NOT NULL,
            contractor_id bigint(20) NOT NULL,
            homeowner_id bigint(20) NOT NULL,
            rating int(2) NOT NULL DEFAULT 0,
            review_text text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql_reviews);
    }

    public static function create_tables()
    {
        global $wpdb;
        $charset_collate = $wpdb->get_charset_collate();

        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');

        // Contractors Table
        $sql1 = "CREATE TABLE {$wpdb->prefix}buildsyn_contractors (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            user_id bigint(20) DEFAULT NULL,
            name varchar(255) NOT NULL,
            company varchar(255) NOT NULL,
            trade varchar(255) NOT NULL,
            logo_text varchar(255) DEFAULT '',
            logo_sub varchar(255) DEFAULT '',
            rate varchar(50) DEFAULT '',
            availability varchar(100) DEFAULT '',
            location text,
            experience varchar(50) DEFAULT '',
            about text,
            rating float DEFAULT 0,
            reviews int DEFAULT 0,
            status varchar(50) DEFAULT 'pending', 
            reason text,
            image_url text,
            avatar_url text,
            badges text, 
            services text,
            gallery text,
            documents text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql1);

        // Homeowners Table
        $sql2 = "CREATE TABLE {$wpdb->prefix}buildsyn_homeowners (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            user_id bigint(20) DEFAULT NULL,
            first_name varchar(255) NOT NULL,
            last_name varchar(255) NOT NULL,
            email varchar(255) NOT NULL,
            phone varchar(100) DEFAULT '',
            address text,
            zip varchar(50) DEFAULT '',
            avatar_url text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql2);

        // Projects (Leads) Table
        $sql3 = "CREATE TABLE {$wpdb->prefix}buildsyn_projects (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            homeowner_id bigint(20) NOT NULL,
            title varchar(255) NOT NULL,
            size varchar(100) DEFAULT '',
            timeline varchar(100) DEFAULT '',
            location varchar(255) DEFAULT '',
            description text,
            status varchar(50) DEFAULT 'reviewing',
            review_requested tinyint(1) DEFAULT 0,
            review_submitted tinyint(1) DEFAULT 0,
            completed_at datetime DEFAULT NULL,
            image_url text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql3);

        // Payments Table
        $sql4 = "CREATE TABLE {$wpdb->prefix}buildsyn_payments (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            contractor_id bigint(20) NOT NULL,
            amount decimal(10,2) DEFAULT 0,
            status varchar(50) DEFAULT 'Pending',
            next_payment_date date,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql4);

        // Project Leads/Invites Table
        $sql5 = "CREATE TABLE {$wpdb->prefix}buildsyn_project_leads (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            project_id bigint(20) NOT NULL,
            contractor_id bigint(20) NOT NULL,
            status varchar(50) DEFAULT 'invited',
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql5);

        $sql6 = "CREATE TABLE {$wpdb->prefix}buildsyn_reviews (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            project_id bigint(20) NOT NULL,
            contractor_id bigint(20) NOT NULL,
            homeowner_id bigint(20) NOT NULL,
            rating int(2) NOT NULL DEFAULT 0,
            review_text text,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";
        dbDelta($sql6);
    }

    public static function drop_tables()
    {
        global $wpdb;
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_reviews");
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_project_leads");
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_payments");
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_projects");
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_homeowners");
        $wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}buildsyn_contractors");
    }

    public static function insert_demo_data()
    {
        global $wpdb;

        self::drop_tables();
        self::create_tables();

        $contractors = array();
        for ($i = 1; $i <= 10; $i++) {
            $is_verified = $i % 2 !== 0; // Odd numbers verified
            $status = $i > 6 ? 'pending' : 'approved'; // 1-6 approved, 7-10 pending requests

            $contractors[] = array(
                'name' => 'Demo Contractor ' . $i,
                'company' => 'Build Pros Inc ' . $i,
                'trade' => $i % 2 === 0 ? 'Plumber' : 'Carpenter',
                'logo_text' => 'BUILD',
                'logo_sub' => 'PROS',
                'rate' => '$' . (40 + $i * 5) . '/hr',
                'availability' => 'Now',
                'location' => 'San Francisco, CA',
                'experience' => (5 + $i) . ' years',
                'about' => 'High quality professional services provided with 100% satisfaction guarantee.',
                'rating' => 4.5 + ($i % 5) / 10,
                'reviews' => 20 + $i * 12,
                'status' => $status,
                'image_url' => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600',
                'avatar_url' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=256&h=256',
                // JSON Arrays
                'badges' => json_encode(array('Verified Pro', 'Licensed', 'Insured')),
                'services' => json_encode(array('Roof Installation', 'Repair', 'Inspections'))
            );
        }

        foreach ($contractors as $c) {
            $wpdb->insert($wpdb->prefix . 'buildsyn_contractors', $c);
            $c_id = $wpdb->insert_id;

            // Generate payments based on approved status
            if ($c['status'] === 'approved') {
                $wpdb->insert($wpdb->prefix . 'buildsyn_payments', array(
                    'contractor_id' => $c_id,
                    'amount' => 49.99,
                    'status' => $c_id % 3 === 0 ? 'Pending' : 'Paid',
                    'next_payment_date' => date('Y-m-d', strtotime('+1 month'))
                ));
            }
        }

        $homeowners = array();
        for ($i = 1; $i <= 5; $i++) {
            $homeowners[] = array(
                'first_name' => 'John',
                'last_name' => 'Doe ' . $i,
                'email' => 'homeowner' . $i . '@example.com',
                'phone' => '+1 555-010' . $i,
                'address' => '123 Fake Street',
                'zip' => '94111',
                'avatar_url' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
            );
        }

        foreach ($homeowners as $h) {
            $wpdb->insert($wpdb->prefix . 'buildsyn_homeowners', $h);
            $h_id = $wpdb->insert_id;

            // Generate projects
            for ($p = 1; $p <= 2; $p++) {
                $wpdb->insert($wpdb->prefix . 'buildsyn_projects', array(
                    'homeowner_id' => $h_id,
                    'title' => 'Home Renovation Phase ' . $p,
                    'size' => '2000 - 3000 sq ft',
                    'timeline' => 'Within 1 month',
                    'location' => 'San Francisco, CA 95478',
                    'description' => 'A complete upgrade focused on improved layout and finishes.',
                    'status' => $p === 1 ? 'reviewing' : 'active',
                    'image_url' => 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'
                ));
            }
        }
    }
}
