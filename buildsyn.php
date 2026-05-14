<?php
/**
 * Plugin Name:       Buildsyn
 * Description:       Frontend-first WordPress plugin for a marketplace/lead-generation platform connecting House Owners & Contractors.
 * Version:           1.0.18
 * Author:            Buildsyn
 * Text Domain:       buildsyn
 */

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly.
}

define('BUILDSYN_VERSION', '1.0.18');
define('BUILDSYN_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('BUILDSYN_PLUGIN_URL', plugin_dir_url(__FILE__));
define('BUILDSYN_PLUGIN_FILE', __FILE__);

require_once BUILDSYN_PLUGIN_DIR . 'includes/class-buildsyn-db.php';
require_once BUILDSYN_PLUGIN_DIR . 'includes/class-buildsyn-api.php';
require_once BUILDSYN_PLUGIN_DIR . 'includes/class-buildsyn-admin.php';

Buildsyn_DB::init();
Buildsyn_API::init();
Buildsyn_Admin::init();

/**
 * Auto-detect a WordPress page that contains a given shortcode tag.
 */
function buildsyn_get_page_url_by_shortcode($shortcode_tag)
{
    global $wpdb;
    $page_id = $wpdb->get_var($wpdb->prepare(
        "SELECT ID FROM {$wpdb->prefix}posts WHERE post_status = 'publish' AND post_type = 'page' AND post_content LIKE %s LIMIT 1",
        '%' . $wpdb->esc_like($shortcode_tag) . '%'
    ));
    return $page_id ? get_permalink((int) $page_id) : '';
}

/**
 * Auto-detect a WordPress page by slug/path.
 */
function buildsyn_get_page_url_by_path($path)
{
    $page = get_page_by_path($path, OBJECT, 'page');
    return $page ? get_permalink($page->ID) : '';
}

/**
 * Register Scripts & Styles for the React App
 */
function buildsyn_enqueue_scripts()
{
    // Only enqueue if we are on a page with our shortcode, or we can just enqueue for now for testing
    // We'll enqueue the Vite built assets here.

    // In development mode (if Vite is running), we'll inject the Vite dev server scripts
    $is_dev = false; // Set to false in production

    if ($is_dev) {
        // Enqueue Vite client
        wp_enqueue_script('buildsyn-vite-client', 'http://localhost:5173/@vite/client', array(), null, true);
        // Enqueue main React entry
        wp_enqueue_script('buildsyn-react-app', 'http://localhost:5173/src/main.jsx', array('buildsyn-vite-client'), null, true);
    } else {
        // Enqueue production build files
        $manifest_path = BUILDSYN_PLUGIN_DIR . 'dist/.vite/manifest.json';
        if (file_exists($manifest_path)) {
            $manifest = json_decode(file_get_contents($manifest_path), true);

            // Expected entry in manifest: 'src/main.jsx'
            if (isset($manifest['src/main.jsx'])) {
                $entry = $manifest['src/main.jsx'];
                $script_url = BUILDSYN_PLUGIN_URL . 'dist/' . $entry['file'];
                wp_enqueue_script('buildsyn-react-app', $script_url, array(), BUILDSYN_VERSION, true);

                if (isset($entry['css'])) {
                    foreach ($entry['css'] as $index => $css_file) {
                        $css_url = BUILDSYN_PLUGIN_URL . 'dist/' . $css_file;
                        wp_enqueue_style('buildsyn-react-styles-' . $index, $css_url, array(), BUILDSYN_VERSION);
                    }
                }
            }
        }
    }

    $current_user = wp_get_current_user();
    $raw_settings = get_option('buildsyn_settings', '{}');
    $decoded_settings = json_decode($raw_settings, true);
    if (!is_array($decoded_settings)) $decoded_settings = array();
    $featured_cards = isset($decoded_settings['featuredCards']) && is_array($decoded_settings['featuredCards'])
        ? $decoded_settings['featuredCards']
        : array();
    $user_data = array(
        'isLoggedIn' => is_user_logged_in(),
        'userId' => $current_user->ID,
        'email' => $current_user->user_email,
        'displayName' => $current_user->display_name,
        'firstName' => $current_user->first_name,
        'lastName' => $current_user->last_name,
        'avatarUrl' => get_avatar_url($current_user->ID, array('size' => 96, 'default' => 'identicon')),
        'phone' => get_user_meta($current_user->ID, 'buildsyn_phone', true),
        'address' => get_user_meta($current_user->ID, 'buildsyn_address', true),
        'nonce' => wp_create_nonce('wp_rest'),
        'contractorDashboardUrl'    => buildsyn_get_page_url_by_shortcode('buildsyn_contractor_dashboard'),
        'homeownerDashboardUrl'     => buildsyn_get_page_url_by_shortcode('buildsyn_homeowner_dashboard'),
        'homeownerRegistrationUrl'  => buildsyn_get_page_url_by_shortcode('buildsyn_homeowner_registration'),
        'contractorRegistrationUrl' => buildsyn_get_page_url_by_shortcode('buildsyn_contractor_registration'),
        'privacyPolicyUrl'          => buildsyn_get_page_url_by_path('privacy-policy') ?: home_url('/privacy-policy/'),
        'termsConditionsUrl'        => buildsyn_get_page_url_by_path('terms-and-conditions') ?: home_url('/terms-and-conditions/'),
        'logoutUrl'                 => wp_logout_url(home_url()),
        'stripePublishableKey'      => get_option('buildsyn_stripe_publishable_key', ''),
        'featuredCardsEnabled'      => !empty($featured_cards['enabled']),
    );
    wp_localize_script('buildsyn-react-app', 'buildsynData', $user_data);
}
add_action('wp_enqueue_scripts', 'buildsyn_enqueue_scripts');

/**
 * Add type="module" to our scripts
 */
function buildsyn_add_module_attribute($tag, $handle, $src)
{
    if (in_array($handle, array('buildsyn-vite-client', 'buildsyn-react-app'))) {
        return '<script type="module" src="' . esc_url($src) . '"></script>';
    }
    return $tag;
}
add_filter('script_loader_tag', 'buildsyn_add_module_attribute', 10, 3);


/**
 * Shortcodes
 */

// Contractor Dashboard Shortcode
function buildsyn_contractor_dashboard_shortcode()
{
    return '<div id="buildsyn-contractor-dashboard-root"></div>';
}
add_shortcode('buildsyn_contractor_dashboard', 'buildsyn_contractor_dashboard_shortcode');

// Placeholder for other shortcodes
function buildsyn_homeowner_dashboard_shortcode()
{
    return '<div id="buildsyn-homeowner-dashboard-root"></div>';
}
add_shortcode('buildsyn_homeowner_dashboard', 'buildsyn_homeowner_dashboard_shortcode');

function buildsyn_admin_dashboard_shortcode()
{
    return '<div id="buildsyn-admin-dashboard-root"></div>';
}
add_shortcode('buildsyn_admin_dashboard', 'buildsyn_admin_dashboard_shortcode');

function buildsyn_homeowner_registration_shortcode()
{
    return '<div id="buildsyn-homeowner-registration-root"></div>';
}
add_shortcode('buildsyn_homeowner_registration', 'buildsyn_homeowner_registration_shortcode');

function buildsyn_contractor_registration_shortcode()
{
    return '<div id="buildsyn-contractor-registration-root"></div>';
}
add_shortcode('buildsyn_contractor_registration', 'buildsyn_contractor_registration_shortcode');

function buildsyn_contractors_browser_shortcode()
{
    return '<div id="buildsyn-contractors-browser-root"></div>';
}
add_shortcode('buildsyn_contractors_browser', 'buildsyn_contractors_browser_shortcode');

function buildsyn_featured_contractors_shortcode()
{
    return '<div id="buildsyn-featured-contractors-root"></div>';
}
add_shortcode('buildsyn_featured_contractors', 'buildsyn_featured_contractors_shortcode');
