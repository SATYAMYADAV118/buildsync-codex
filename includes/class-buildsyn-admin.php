<?php
if (!defined('ABSPATH')) {
    exit;
}

class Buildsyn_Admin
{

    public static function init()
    {
        add_action('admin_menu', array(__CLASS__, 'add_admin_menu'));
        add_action('admin_post_buildsyn_import_demo', array(__CLASS__, 'handle_import_demo'));
        add_action('admin_post_buildsyn_reset_data', array(__CLASS__, 'handle_reset_data'));
        add_action('admin_init', array(__CLASS__, 'register_settings'));
        add_action('admin_post_buildsyn_save_stripe_settings', array(__CLASS__, 'handle_save_stripe_settings'));
    }

    public static function register_settings()
    {
        register_setting('buildsyn_settings_group', 'buildsyn_admin_email', array(
            'type' => 'string',
            'sanitize_callback' => 'sanitize_email',
            'default' => get_option('admin_email')
        ));

        register_setting('buildsyn_stripe_settings_group', 'buildsyn_stripe_publishable_key', array('type' => 'string', 'sanitize_callback' => 'sanitize_text_field'));
        register_setting('buildsyn_stripe_settings_group', 'buildsyn_stripe_secret_key', array('type' => 'string', 'sanitize_callback' => 'sanitize_text_field'));
        register_setting('buildsyn_stripe_settings_group', 'buildsyn_stripe_webhook_secret', array('type' => 'string', 'sanitize_callback' => 'sanitize_text_field'));
        register_setting('buildsyn_stripe_settings_group', 'buildsyn_stripe_monthly_price', array('type' => 'integer', 'default' => 160));
    }

    public static function add_admin_menu()
    {
        add_menu_page(
            'BuildSync Settings',
            'BuildSync',
            'manage_options',
            'buildsyn-settings',
            array(__CLASS__, 'render_settings_page'),
            'dashicons-hammer',
            30
        );

    }

    public static function render_settings_page()
    {
        ?>
        <div class="wrap">
            <h1>BuildSync Platform Settings</h1>

            <?php if (isset($_GET['imported']) && $_GET['imported'] == '1'): ?>
                <div class="notice notice-success is-dismissible">
                    <p>Demo data imported successfully!</p>
                </div>
            <?php endif; ?>

            <?php if (isset($_GET['reset']) && $_GET['reset'] == '1'): ?>
                <div class="notice notice-warning is-dismissible">
                    <p>All BuildSync data has been completely wiped/reset.</p>
                </div>
            <?php endif; ?>

            <?php if (isset($_GET['stripe_saved'])): ?>
                <div class="notice notice-success is-dismissible">
                    <p>Stripe settings saved successfully!</p>
                </div>
            <?php endif; ?>

            <div class="card" style="max-width: 600px; padding: 20px; margin-top: 20px;">
                <h2>General Settings</h2>
                <form method="post" action="options.php">
                    <?php settings_fields('buildsyn_settings_group'); ?>
                    <table class="form-table">
                        <tr valign="top">
                            <th scope="row">Admin Notification Email</th>
                            <td>
                                <input type="email" name="buildsyn_admin_email"
                                    value="<?php echo esc_attr(get_option('buildsyn_admin_email', get_option('admin_email'))); ?>"
                                    class="regular-text" />
                                <p class="description">Email address to receive admin notifications.</p>
                            </td>
                        </tr>
                    </table>
                    <?php submit_button('Save Settings'); ?>
                </form>
            </div>

            <div class="card" style="max-width: 600px; padding: 20px; margin-top: 20px;">
                <h2>Stripe / Billing Settings</h2>
                <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                    <input type="hidden" name="action" value="buildsyn_save_stripe_settings">
                    <?php wp_nonce_field('buildsyn_stripe_settings_action', 'buildsyn_stripe_nonce'); ?>
                    <table class="form-table">
                        <tr valign="top">
                            <th scope="row">Stripe Publishable Key</th>
                            <td>
                                <input type="text" name="buildsyn_stripe_publishable_key"
                                    value="<?php echo esc_attr(get_option('buildsyn_stripe_publishable_key', '')); ?>"
                                    class="regular-text" placeholder="pk_live_..." />
                                <p class="description">Your Stripe publishable key (starts with pk_).</p>
                            </td>
                        </tr>
                        <tr valign="top">
                            <th scope="row">Stripe Secret Key</th>
                            <td>
                                <?php $sk = get_option('buildsyn_stripe_secret_key', ''); ?>
                                <input type="password" name="buildsyn_stripe_secret_key"
                                    value="<?php echo esc_attr($sk); ?>"
                                    class="regular-text" placeholder="sk_live_..." autocomplete="new-password" />
                                <?php if ($sk): ?>
                                    <p class="description" style="color: #46b450;">&#10003; Secret key is set.</p>
                                <?php else: ?>
                                    <p class="description">Your Stripe secret key (starts with sk_). Keep this private.</p>
                                <?php endif; ?>
                            </td>
                        </tr>
                        <tr valign="top">
                            <th scope="row">Stripe Webhook Secret</th>
                            <td>
                                <?php $whs = get_option('buildsyn_stripe_webhook_secret', ''); ?>
                                <input type="password" name="buildsyn_stripe_webhook_secret"
                                    value="<?php echo esc_attr($whs); ?>"
                                    class="regular-text" placeholder="whsec_..." autocomplete="new-password" />
                                <?php if ($whs): ?>
                                    <p class="description" style="color: #46b450;">&#10003; Webhook secret is set.</p>
                                <?php else: ?>
                                    <p class="description">Your Stripe webhook signing secret (starts with whsec_).</p>
                                <?php endif; ?>
                            </td>
                        </tr>
                        <tr valign="top">
                            <th scope="row">Monthly Subscription Price</th>
                            <td>
                                <input type="number" name="buildsyn_stripe_monthly_price"
                                    value="<?php echo esc_attr(get_option('buildsyn_stripe_monthly_price', 160)); ?>"
                                    class="small-text" min="1" step="1" /> USD/month
                                <p class="description">Changing the price will apply to all existing subscribers at their next billing cycle.</p>
                            </td>
                        </tr>
                    </table>
                    <?php submit_button('Save Stripe Settings'); ?>
                </form>
            </div>

            <div class="card" style="max-width: 600px; padding: 20px; margin-top: 20px;">
                <h2>Database Management Tools</h2>
                <p>Use the tools below to manage the custom BuildSync databases while in development.</p>

                <div style="display: flex; gap: 20px; margin-top: 20px;">
                    <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
                        <input type="hidden" name="action" value="buildsyn_import_demo">
                        <?php wp_nonce_field('buildsyn_demo_action', 'buildsyn_demo_nonce'); ?>
                        <button type="submit" class="button button-primary button-large">Import Demo Data</button>
                    </form>

                    <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post"
                        onsubmit="return confirm('Are you sure you want to delete ALL BuildSync data? This cannot be undone.');">
                        <input type="hidden" name="action" value="buildsyn_reset_data">
                        <?php wp_nonce_field('buildsyn_demo_action', 'buildsyn_demo_nonce'); ?>
                        <button type="submit" class="button button-secondary button-large"
                            style="color: #d63638; border-color: #d63638;">Reset & Delete All Data</button>
                    </form>
                </div>

                <p style="color: #666; margin-top: 20px; font-size: 13px;">
                    <strong>Note:</strong> Importing demo data will wipe out any existing custom tables and replace them with
                    fresh dummy contractors, homeowners, and projects so the Admin and User dashboards have content.
                </p>
            </div>
        </div>
        <?php
    }

    public static function handle_save_stripe_settings()
    {
        if (!isset($_POST['buildsyn_stripe_nonce']) || !wp_verify_nonce($_POST['buildsyn_stripe_nonce'], 'buildsyn_stripe_settings_action')) {
            wp_die('Invalid nonce.');
        }

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized user.');
        }

        $old_price = (int) get_option('buildsyn_stripe_monthly_price', 160);
        $new_price = (int) sanitize_text_field($_POST['buildsyn_stripe_monthly_price'] ?? 160);

        update_option('buildsyn_stripe_publishable_key', sanitize_text_field($_POST['buildsyn_stripe_publishable_key'] ?? ''));
        update_option('buildsyn_stripe_secret_key', sanitize_text_field($_POST['buildsyn_stripe_secret_key'] ?? ''));
        update_option('buildsyn_stripe_webhook_secret', sanitize_text_field($_POST['buildsyn_stripe_webhook_secret'] ?? ''));
        update_option('buildsyn_stripe_monthly_price', $new_price);

        if ($new_price !== $old_price && get_option('buildsyn_stripe_secret_key')) {
            // Get or create product
            $product_id = get_option('buildsyn_stripe_product_id', '');
            if (!$product_id) {
                $product = self::stripe_admin_request('POST', 'products', array('name' => 'BuildSync Monthly Subscription'));
                if (!empty($product['id'])) {
                    $product_id = $product['id'];
                    update_option('buildsyn_stripe_product_id', $product_id);
                }
            }
            if ($product_id) {
                // Create new price
                $price = self::stripe_admin_request('POST', 'prices', array(
                    'product'              => $product_id,
                    'unit_amount'          => $new_price * 100,
                    'currency'             => 'usd',
                    'recurring[interval]'  => 'month',
                ));
                if (!empty($price['id'])) {
                    $new_price_id = $price['id'];
                    update_option('buildsyn_stripe_price_id', $new_price_id);
                    // Update all active subscriptions to new price at next billing cycle
                    global $wpdb;
                    $active_contractors = $wpdb->get_results(
                        "SELECT stripe_subscription_id, stripe_subscription_item_id FROM {$wpdb->prefix}buildsyn_contractors WHERE subscription_status = 'active' AND stripe_subscription_id IS NOT NULL AND stripe_subscription_id != ''"
                    );
                    foreach ($active_contractors as $c) {
                        if (empty($c->stripe_subscription_item_id)) {
                            // Fetch subscription to get item ID
                            $sub = self::stripe_admin_request('GET', 'subscriptions/' . $c->stripe_subscription_id);
                            $item_id = $sub['items']['data'][0]['id'] ?? '';
                        } else {
                            $item_id = $c->stripe_subscription_item_id;
                        }
                        if ($item_id) {
                            self::stripe_admin_request('POST', 'subscriptions/' . $c->stripe_subscription_id, array(
                                'items[0][id]'          => $item_id,
                                'items[0][price]'       => $new_price_id,
                                'proration_behavior'    => 'none',
                                'billing_cycle_anchor'  => 'unchanged',
                            ));
                        }
                    }
                }
            }
        }

        wp_redirect(admin_url('admin.php?page=buildsyn-settings&stripe_saved=1'));
        exit;
    }

    private static function stripe_admin_request($method, $path, $data = array()) {
        $key = get_option('buildsyn_stripe_secret_key', '');
        if (!$key) return array('error' => 'No key');
        $url  = 'https://api.stripe.com/v1/' . ltrim($path, '/');
        $args = array('method' => $method, 'timeout' => 30, 'headers' => array('Authorization' => 'Basic ' . base64_encode($key . ':')));
        if ($method === 'GET' && !empty($data)) { $url .= '?' . http_build_query($data); }
        elseif (!empty($data)) { $args['headers']['Content-Type'] = 'application/x-www-form-urlencoded'; $args['body'] = http_build_query($data); }
        $res = wp_remote_request($url, $args);
        if (is_wp_error($res)) return array('error' => $res->get_error_message());
        return json_decode(wp_remote_retrieve_body($res), true);
    }

    public static function handle_import_demo()
    {
        if (!isset($_POST['buildsyn_demo_nonce']) || !wp_verify_nonce($_POST['buildsyn_demo_nonce'], 'buildsyn_demo_action')) {
            wp_die('Invalid nonce.');
        }

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized user.');
        }

        Buildsyn_DB::insert_demo_data();

        wp_redirect(admin_url('admin.php?page=buildsyn-settings&imported=1'));
        exit;
    }

    public static function handle_reset_data()
    {
        if (!isset($_POST['buildsyn_demo_nonce']) || !wp_verify_nonce($_POST['buildsyn_demo_nonce'], 'buildsyn_demo_action')) {
            wp_die('Invalid nonce.');
        }

        if (!current_user_can('manage_options')) {
            wp_die('Unauthorized user.');
        }

        Buildsyn_DB::drop_tables();
        Buildsyn_DB::create_tables(); // recreate empty tables

        wp_redirect(admin_url('admin.php?page=buildsyn-settings&reset=1'));
        exit;
    }
}
