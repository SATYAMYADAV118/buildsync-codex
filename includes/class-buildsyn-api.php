<?php
if (!defined('ABSPATH')) {
    exit;
}

class Buildsyn_API
{

    public static function init()
    {
        add_action('rest_api_init', array(__CLASS__, 'register_routes'));
    }

    public static function register_routes()
    {
        $namespace = 'buildsyn/v1';

        // Admin Stats
        register_rest_route($namespace, '/admin/stats', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_admin_stats'),
            'permission_callback' => '__return_true' // Keep open for now for dev purposes
        ));

        // Contractors List
        register_rest_route($namespace, '/contractors', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_contractors'),
            'permission_callback' => '__return_true'
        ));

        // Single Contractor
        register_rest_route($namespace, '/contractors/(?P<id>\d+)', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_contractor'),
            'permission_callback' => '__return_true'
        ));

        // Contractor Reviews
        register_rest_route($namespace, '/contractors/(?P<id>\d+)/reviews', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_contractor_reviews'),
            'permission_callback' => '__return_true'
        ));

        // Reapply Contractor
        register_rest_route($namespace, '/contractors/(?P<id>\d+)/reapply', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'reapply_contractor'),
            'permission_callback' => '__return_true'
        ));

        // Homeowners (Leads) List
        register_rest_route($namespace, '/homeowners', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_homeowners_leads'),
            'permission_callback' => '__return_true'
        ));

        // Homeowner Profile (by user_id — returns actual homeowner row)
        register_rest_route($namespace, '/homeowners/profile', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_homeowner_profile'),
            'permission_callback' => '__return_true'
        ));

        // Homeowner Saved Contractors list (for admin project detail view)
        register_rest_route($namespace, '/homeowners/(?P<id>\d+)/saved', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_homeowner_saved_contractors'),
            'permission_callback' => '__return_true'
        ));

        // Email Preferences (GET + POST, pass user_id param or body)
        register_rest_route($namespace, '/email-preferences', array(
            array('methods' => 'GET',  'callback' => array(__CLASS__, 'get_email_prefs'),    'permission_callback' => '__return_true'),
            array('methods' => 'POST', 'callback' => array(__CLASS__, 'update_email_prefs'), 'permission_callback' => '__return_true'),
        ));

        // Payments List
        register_rest_route($namespace, '/payments', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_payments'),
            'permission_callback' => '__return_true'
        ));

        // Subscriptions Overview (admin)
        register_rest_route($namespace, '/subscriptions/overview', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_subscriptions_overview'),
            'permission_callback' => '__return_true'
        ));

        // Update Contractor Status
        register_rest_route($namespace, '/contractors/(?P<id>\d+)/status', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_contractor_status'),
            'permission_callback' => '__return_true'
        ));

        // Import Demo Data
        register_rest_route($namespace, '/admin/import-demo', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'import_demo_data'),
            'permission_callback' => '__return_true'
        ));

        // Reset Data
        register_rest_route($namespace, '/admin/reset-data', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'reset_data'),
            'permission_callback' => '__return_true'
        ));

        // Register Homeowner
        register_rest_route($namespace, '/homeowners/register', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'register_homeowner'),
            'permission_callback' => '__return_true'
        ));

        // Create Project (from homeowner dashboard)
        register_rest_route($namespace, '/projects', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'create_project'),
            'permission_callback' => '__return_true'
        ));

        // Register Contractor
        register_rest_route($namespace, '/contractors/register', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'register_contractor'),
            'permission_callback' => '__return_true'
        ));

        // Invite / Recommend Contractor to Project
        register_rest_route($namespace, '/projects/(?P<id>\d+)/invite', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'invite_contractor_to_project'),
            'permission_callback' => '__return_true'
        ));

        // Accept / Decline Invite
        register_rest_route($namespace, '/invites/(?P<id>\d+)/status', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_invite_status'),
            'permission_callback' => '__return_true'
        ));

        // Get Settings (Public)
        register_rest_route($namespace, '/settings', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_settings'),
            'permission_callback' => '__return_true'
        ));

        // Featured contractors for landing cards
        register_rest_route($namespace, '/featured-contractors', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_featured_contractors'),
            'permission_callback' => '__return_true'
        ));

        // Update Settings (Admin)
        register_rest_route($namespace, '/admin/settings', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_settings'),
            'permission_callback' => '__return_true'
        ));

        // Request review from homeowner for a project
        register_rest_route($namespace, '/projects/(?P<id>\d+)/request-review', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'request_project_review'),
            'permission_callback' => '__return_true'
        ));

        // Mark project complete
        register_rest_route($namespace, '/projects/(?P<id>\d+)/complete', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'complete_project'),
            'permission_callback' => '__return_true'
        ));

        // Homeowner submits project review
        register_rest_route($namespace, '/projects/(?P<id>\d+)/review', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'submit_project_review'),
            'permission_callback' => '__return_true'
        ));

        // In-app notifications
        register_rest_route($namespace, '/notifications', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_notifications'),
            'permission_callback' => '__return_true'
        ));

        register_rest_route($namespace, '/notifications/mark-read', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'mark_notifications_read'),
            'permission_callback' => '__return_true'
        ));

        // Contractor notification settings
        register_rest_route($namespace, '/contractor/settings', array(
            array(
                'methods' => 'GET',
                'callback' => array(__CLASS__, 'get_contractor_settings'),
                'permission_callback' => '__return_true'
            ),
            array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'update_contractor_settings'),
                'permission_callback' => '__return_true'
            )
        ));

        // Get contractors recommended/invited for a specific project
        register_rest_route($namespace, '/projects/(?P<id>\d+)/contractors', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_project_contractors'),
            'permission_callback' => '__return_true'
        ));

        // Monthly Stats (for chart)
        register_rest_route($namespace, '/admin/monthly-stats', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'get_monthly_stats'),
            'permission_callback' => '__return_true'
        ));

        // Update Admin Profile
        register_rest_route($namespace, '/admin/profile', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_admin_profile'),
            'permission_callback' => '__return_true'
        ));

        // Login
        register_rest_route($namespace, '/auth/login', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'login_user'),
            'permission_callback' => '__return_true'
        ));

        // Update Contractor
        register_rest_route($namespace, '/contractors/(?P<id>\d+)', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_contractor'),
            'permission_callback' => '__return_true'
        ));

        // Saved Contractors (homeowner)
        register_rest_route($namespace, '/homeowners/saved-contractors', array(
            array('methods' => 'GET',  'callback' => array(__CLASS__, 'get_saved_contractors'),    'permission_callback' => '__return_true'),
            array('methods' => 'POST', 'callback' => array(__CLASS__, 'toggle_save_contractor'),   'permission_callback' => '__return_true'),
        ));

        // Homeowner profile update
        register_rest_route($namespace, '/homeowners/(?P<id>\d+)', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'update_homeowner'),
            'permission_callback' => '__return_true'
        ));

        // Stripe - Setup Intent (for card saving)
        register_rest_route($namespace, '/stripe/setup-intent', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'stripe_setup_intent'),
            'permission_callback' => '__return_true'
        ));

        // Stripe - Subscribe
        register_rest_route($namespace, '/stripe/subscribe', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'stripe_subscribe'),
            'permission_callback' => '__return_true'
        ));

        // Stripe - Get Subscription Status
        register_rest_route($namespace, '/stripe/subscription', array(
            'methods' => 'GET',
            'callback' => array(__CLASS__, 'stripe_get_subscription'),
            'permission_callback' => '__return_true'
        ));

        // Stripe - Webhook (no auth check, signature verified inside)
        register_rest_route($namespace, '/stripe/webhook', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'stripe_webhook'),
            'permission_callback' => '__return_true'
        ));

        // Stripe - Cancel Subscription
        register_rest_route($namespace, '/stripe/cancel', array(
            'methods' => 'POST',
            'callback' => array(__CLASS__, 'stripe_cancel'),
            'permission_callback' => '__return_true'
        ));
    }

    private static function handle_base64_upload($base64_string)
    {
        if (empty($base64_string)) {
            return null;
        }
        // Accept images + common document formats
        if (!preg_match('/^data:([^;]+);base64,/', $base64_string, $matches)) {
            return null;
        }
        $mime_type = strtolower(trim($matches[1]));
        $allowed_mimes = array(
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'application/rtf',
        );
        $is_image = strpos($mime_type, 'image/') === 0;
        $is_allowed_doc = in_array($mime_type, $allowed_mimes, true);
        if (!$is_image && !$is_allowed_doc) {
            return null;
        }

        list(, $data) = explode(',', $base64_string, 2);
        $data = base64_decode($data);
        if ($data === false) {
            return null;
        }

        $ext_map = array(
            'image/jpeg' => 'jpg',
            'image/jpg'  => 'jpg',
            'image/png'  => 'png',
            'image/gif'  => 'gif',
            'image/webp' => 'webp',
            'application/pdf' => 'pdf',
            'application/msword' => 'doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
            'text/plain' => 'txt',
            'application/rtf' => 'rtf',
        );
        $ext = isset($ext_map[$mime_type]) ? $ext_map[$mime_type] : 'bin';

        $filename = 'buildsyn_' . time() . '_' . wp_generate_password(6, false) . '.' . $ext;
        $upload_dir = wp_upload_dir();
        $file_path = $upload_dir['path'] . '/' . $filename;
        file_put_contents($file_path, $data);

        $attachment = array(
            'post_mime_type' => $mime_type,
            'post_title' => preg_replace('/\.[^.]+$/', '', $filename),
            'post_content' => '',
            'post_status' => 'inherit'
        );

        $attach_id = wp_insert_attachment($attachment, $file_path);
        if ($is_image) {
            require_once(ABSPATH . 'wp-admin/includes/image.php');
            $attach_data = wp_generate_attachment_metadata($attach_id, $file_path);
            wp_update_attachment_metadata($attach_id, $attach_data);
        }

        return wp_get_attachment_url($attach_id);
    }

    private static function can_view_contractor_documents($contractor_user_id)
    {
        if (current_user_can('manage_options')) {
            return true;
        }
        $current_user_id = get_current_user_id();
        return !empty($current_user_id) && ((int) $current_user_id === (int) $contractor_user_id);
    }

    public static function get_admin_stats($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $new_contractors = $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_contractors WHERE status = 'approved' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");

        $new_homeowners = $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_homeowners WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");

        $leads_generated = $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_projects");

        $total_reviews = $wpdb->get_var("SELECT SUM(reviews) FROM {$prefix}buildsyn_contractors");

        $total_active = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_projects WHERE status = 'active'");
        $total_pending = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_projects WHERE status = 'reviewing'");
        $total_cancelled = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_projects WHERE status = 'cancelled'");

        return new WP_REST_Response(array(
            'metrics' => array(
                'newContractors' => (int) $new_contractors,
                'newHomeowners' => (int) $new_homeowners,
                'leadsGenerated' => (int) $leads_generated,
                'reviewsAdded' => (int) $total_reviews
            ),
            'projects' => array(
                'active' => $total_active,
                'pending' => $total_pending,
                'cancelled' => $total_cancelled
            )
        ), 200);
    }

    public static function get_contractors($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;
        $status  = $request->get_param('status') ?: 'approved';
        $user_id = $request->get_param('user_id');

        if (!empty($user_id)) {
            $contractors = $wpdb->get_results($wpdb->prepare(
                "SELECT c.*, u.user_email as email, up_phone.meta_value as phone
                 FROM {$prefix}buildsyn_contractors c
                 LEFT JOIN {$prefix}users u ON c.user_id = u.ID
                 LEFT JOIN {$prefix}usermeta up_phone ON up_phone.user_id = c.user_id AND up_phone.meta_key = 'buildsyn_phone'
                 WHERE c.user_id = %d",
                $user_id
            ), ARRAY_A);
        } else {
            $contractors = $wpdb->get_results($wpdb->prepare(
                "SELECT c.*, u.user_email as email, up_phone.meta_value as phone
                 FROM {$prefix}buildsyn_contractors c
                 LEFT JOIN {$prefix}users u ON c.user_id = u.ID
                 LEFT JOIN {$prefix}usermeta up_phone ON up_phone.user_id = c.user_id AND up_phone.meta_key = 'buildsyn_phone'
                 WHERE c.status = %s
                 ORDER BY c.id DESC",
                $status
            ), ARRAY_A);
        }

        // Decode JSON fields for JS
        foreach ($contractors as &$c) {
            $c['badges'] = json_decode($c['badges'], true) ?: array();
            $c['services'] = self::normalize_services($c['services'] ?? '[]', $c['trade'] ?? '');
            $c['gallery'] = json_decode($c['gallery'] ?? '[]', true) ?: array();
            $c['documents'] = self::can_view_contractor_documents((int) ($c['user_id'] ?? 0))
                ? (json_decode($c['documents'] ?? '[]', true) ?: array())
                : array();
        }

        return new WP_REST_Response($contractors, 200);
    }

    public static function get_contractor($request)
    {
        global $wpdb;
        $id = $request['id'];

        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT c.*, u.user_email as email, up_phone.meta_value as phone
             FROM {$wpdb->prefix}buildsyn_contractors c
             LEFT JOIN {$wpdb->prefix}users u ON c.user_id = u.ID
             LEFT JOIN {$wpdb->prefix}usermeta up_phone ON up_phone.user_id = c.user_id AND up_phone.meta_key = 'buildsyn_phone'
             WHERE c.id = %d",
            $id
        ), ARRAY_A);

        if (!$contractor) {
            return new WP_REST_Response(array('error' => 'Not found'), 404);
        }

        $contractor['badges'] = json_decode($contractor['badges'], true) ?: array();
        $contractor['services'] = self::normalize_services($contractor['services'] ?? '[]', $contractor['trade'] ?? '');
        $contractor['gallery'] = json_decode($contractor['gallery'] ?? '[]', true) ?: array();
        $contractor['documents'] = self::can_view_contractor_documents((int) ($contractor['user_id'] ?? 0))
            ? (json_decode($contractor['documents'] ?? '[]', true) ?: array())
            : array();

        return new WP_REST_Response($contractor, 200);
    }

    public static function reapply_contractor($request)
    {
        global $wpdb;
        $id = $request['id'];

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_contractors',
            array('status' => 'pending', 'reason' => ''),
            array('id' => $id),
            array('%s', '%s'),
            array('%d')
        );

        return new WP_REST_Response(array('success' => true, 'message' => 'Successfully reapplied.'), 200);
    }

    public static function update_contractor($request)
    {
        global $wpdb;
        $id = $request['id'];
        $params = $request->get_json_params();

        $update_data = array();
        $format = array();

        if (isset($params['company'])) {
            $update_data['company'] = sanitize_text_field($params['company']);
            $format[] = '%s';
        }
        if (isset($params['trade'])) {
            $update_data['trade'] = sanitize_text_field($params['trade']);
            $format[] = '%s';
        }
        if (isset($params['about'])) {
            $update_data['about'] = sanitize_textarea_field($params['about']);
            $format[] = '%s';
        }
        if (isset($params['rate'])) {
            $update_data['rate'] = sanitize_text_field($params['rate']);
            $format[] = '%s';
        }
        if (isset($params['experience'])) {
            $update_data['experience'] = sanitize_text_field($params['experience']);
            $format[] = '%s';
        }
        if (isset($params['location'])) {
            $update_data['location'] = sanitize_text_field($params['location']);
            $format[] = '%s';
        }
        if (isset($params['services'])) {
            $services = $params['services'];
            if (is_string($services)) {
                $services = array_filter(array_map('trim', explode(',', $services)));
            }
            if (!is_array($services)) {
                $services = array();
            }
            $services = array_values(array_filter(array_map('sanitize_text_field', $services)));
            $update_data['services'] = json_encode($services);
            $format[] = '%s';
        }
        if (isset($params['gallery']) && is_array($params['gallery'])) {
            $new_gallery = array();
            foreach ($params['gallery'] as $item) {
                if (is_string($item) && (strpos($item, 'data:image/') === 0 || strpos($item, 'data:application/') === 0)) {
                    $url = self::handle_base64_upload($item);
                    if ($url)
                        $new_gallery[] = $url;
                } elseif (is_string($item)) {
                    $new_gallery[] = esc_url_raw($item);
                }
            }
            $update_data['gallery'] = json_encode($new_gallery);
            $format[] = '%s';
        }
        if (isset($params['documents']) && is_array($params['documents'])) {
            $new_docs = array();
            foreach ($params['documents'] as $item) {
                if (is_string($item) && (strpos($item, 'data:image/') === 0 || strpos($item, 'data:application/') === 0)) {
                    $url = self::handle_base64_upload($item);
                    if ($url)
                        $new_docs[] = $url;
                } elseif (is_string($item)) {
                    $new_docs[] = esc_url_raw($item);
                }
            }
            $update_data['documents'] = json_encode($new_docs);
            $format[] = '%s';
        }

        if (!empty($update_data)) {
            $wpdb->update(
                $wpdb->prefix . 'buildsyn_contractors',
                $update_data,
                array('id' => $id),
                $format,
                array('%d')
            );
            return new WP_REST_Response(array('success' => true, 'message' => 'Profile updated.'), 200);
        } else {
            return new WP_REST_Response(array('success' => false, 'message' => 'No data provided.'), 400);
        }
    }

    public static function login_user($request)
    {
        $params = $request->get_json_params();
        $email = sanitize_email($params['email']);
        $password = $params['password'];

        $user = wp_signon(array(
            'user_login' => $email,
            'user_password' => $password,
            'remember' => true
        ), false);

        if (is_wp_error($user)) {
            return new WP_REST_Response(array('success' => false, 'message' => $user->get_error_message()), 401);
        }

        wp_set_current_user($user->ID);

        return new WP_REST_Response(array(
            'success' => true,
            'user' => array(
                'id' => $user->ID,
                'email' => $user->user_email,
                'name' => $user->display_name
            )
        ), 200);
    }

    public static function get_homeowners_leads($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $user_id = $request->get_param('user_id');
        $contractor_id = $request->get_param('contractor_id');

        $where = "1=1";
        $join = "JOIN {$prefix}buildsyn_homeowners h ON p.homeowner_id = h.id";

        if (!empty($user_id)) {
            $where .= $wpdb->prepare(" AND h.user_id = %d", $user_id);
        }

        if (!empty($contractor_id)) {
            $join .= " JOIN {$prefix}buildsyn_project_leads pl ON p.id = pl.project_id";
            $where .= $wpdb->prepare(" AND pl.contractor_id = %d", $contractor_id);
        }

        $select_extras = "";
        if (!empty($contractor_id)) {
            $select_extras = ", pl.id as invite_id, pl.status as invite_status ";
        }

        $leads = $wpdb->get_results("
            SELECT
                p.id as project_id, p.title as project_title, p.size, p.timeline,
                p.location, p.description, p.status, p.image_url as project_image, p.review_requested, p.review_submitted, p.completed_at,
                p.created_at,
                h.id as homeowner_id, h.first_name, h.last_name, h.email, h.phone, h.zip, h.avatar_url,
                (SELECT COUNT(*) FROM {$prefix}buildsyn_project_leads pl2 WHERE pl2.project_id = p.id) as lead_count
                $select_extras
            FROM {$prefix}buildsyn_projects p
            $join
            WHERE $where
            ORDER BY p.id DESC
        ", ARRAY_A);

        $formatted = array();
        foreach ($leads as $l) {
            $date = date('M jS, Y', strtotime($l['created_at']));
            $item = array(
                'id'              => $l['project_id'],
                'homeowner_id'    => $l['homeowner_id'],
                'projectTitle'    => $l['project_title'],
                'submitted'       => "Submitted on " . $date,
                'location'        => $l['location'],
                'size'            => $l['size'],
                'timeline'        => $l['timeline'],
                'description'     => $l['description'],
                'image'           => $l['project_image'],
                'status'          => $l['status'],
                'review_requested' => (int) ($l['review_requested'] ?? 0) === 1,
                'review_submitted' => (int) ($l['review_submitted'] ?? 0) === 1,
                'completed_at'     => $l['completed_at'] ?? null,
                'hasRecommendation' => (int) $l['lead_count'] > 0,
                'owner' => array(
                    'name'   => trim($l['first_name'] . ' ' . $l['last_name']),
                    'email'  => $l['email'],
                    'phone'  => $l['phone'],
                    'zip'    => 'Zip Code ' . $l['zip'],
                    'avatar' => $l['avatar_url']
                )
            );

            if (!empty($contractor_id)) {
                $item['invite_id'] = $l['invite_id'];
                $item['invite_status'] = $l['invite_status'];
                // Keep invite lifecycle for request/quote stages; once hired, follow project lifecycle.
                if (in_array($l['invite_status'], array('invited', 'accepted', 'rejected'), true)) {
                    $item['status'] = $l['invite_status'];
                } else {
                    $item['status'] = $l['status'] ?: $l['invite_status'];
                }
            }

            // If fetching for an owner, include contractors who sent quotes/were invited
            if (!empty($user_id)) {
                $project_id = $item['id'];
                $contractors = $wpdb->get_results($wpdb->prepare("
                    SELECT 
                        c.id,
                        c.name,
                        c.avatar_url,
                        c.rating,
                        c.reviews,
                        c.experience,
                        c.location,
                        c.rate,
                        c.company,
                        c.trade,
                        c.services,
                        u.user_email as email,
                        up_phone.meta_value as phone,
                        pl.status as invite_status,
                        pl.id as invite_id
                    FROM {$prefix}buildsyn_project_leads pl
                    JOIN {$prefix}buildsyn_contractors c ON pl.contractor_id = c.id
                    LEFT JOIN {$prefix}users u ON c.user_id = u.ID
                    LEFT JOIN {$prefix}usermeta up_phone ON up_phone.user_id = c.user_id AND up_phone.meta_key = 'buildsyn_phone'
                    WHERE pl.project_id = %d
                ", $project_id), ARRAY_A);

                // Set quick contractor summary from the first related contractor
                foreach ($contractors as &$contractor_row) {
                    $contractor_row['services'] = self::normalize_services($contractor_row['services'] ?? '[]', $contractor_row['trade'] ?? '');
                }
                $item['contractors'] = $contractors;
                if (!empty($contractors)) {
                    $item['contractor'] = array(
                        'name' => $contractors[0]['name'],
                        'avatar' => $contractors[0]['avatar_url'],
                        'experience' => $contractors[0]['experience'],
                        'address' => $contractors[0]['location'],
                        'rating' => $contractors[0]['rating'],
                        'reviews' => $contractors[0]['reviews']
                    );
                    $item['rate'] = $contractors[0]['rate'];
                }
            }

            $formatted[] = $item;
        }

        return new WP_REST_Response($formatted, 200);
    }

    public static function get_payments($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $payments = $wpdb->get_results("
            SELECT 
                p.id, p.amount, p.status, p.next_payment_date,
                c.name as contractor_name, c.company
            FROM {$prefix}buildsyn_payments p
            JOIN {$prefix}buildsyn_contractors c ON p.contractor_id = c.id
            ORDER BY p.id DESC
        ", ARRAY_A);

        return new WP_REST_Response($payments, 200);
    }

    public static function get_subscriptions_overview($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $month_start = date('Y-m-01 00:00:00');

        $stats = array(
            'total_active'          => (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_contractors WHERE subscription_status = 'active'"),
            'total_past_due'        => (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_contractors WHERE subscription_status = 'past_due'"),
            'total_inactive'        => (int) $wpdb->get_var("SELECT COUNT(*) FROM {$prefix}buildsyn_contractors WHERE subscription_status IN ('inactive','cancelled') OR subscription_status IS NULL"),
            'revenue_this_month'    => (float) $wpdb->get_var($wpdb->prepare(
                "SELECT COALESCE(SUM(amount),0) FROM {$prefix}buildsyn_payments WHERE status = 'Paid' AND created_at >= %s",
                $month_start
            )),
            'revenue_all_time'      => (float) $wpdb->get_var("SELECT COALESCE(SUM(amount),0) FROM {$prefix}buildsyn_payments WHERE status = 'Paid'"),
        );

        $contractors = $wpdb->get_results("
            SELECT
                c.id, c.name, c.company, c.trade,
                c.subscription_status,
                c.stripe_subscription_id,
                c.subscription_current_period_end,
                p.amount            AS last_amount,
                p.status            AS last_payment_status,
                p.created_at        AS last_payment_date,
                p.next_payment_date AS next_billing_date
            FROM {$prefix}buildsyn_contractors c
            LEFT JOIN {$prefix}buildsyn_payments p
                ON p.id = (
                    SELECT id FROM {$prefix}buildsyn_payments
                    WHERE contractor_id = c.id
                    ORDER BY created_at DESC LIMIT 1
                )
            ORDER BY
                FIELD(c.subscription_status, 'past_due', 'active', 'inactive', 'cancelled'),
                c.name ASC
        ", ARRAY_A);

        $history = $wpdb->get_results("
            SELECT p.id, p.amount, p.status, p.created_at, p.next_payment_date,
                   c.name AS contractor_name, c.company
            FROM {$prefix}buildsyn_payments p
            JOIN {$prefix}buildsyn_contractors c ON p.contractor_id = c.id
            ORDER BY p.created_at DESC
            LIMIT 100
        ", ARRAY_A);

        return new WP_REST_Response(array(
            'stats'       => $stats,
            'contractors' => $contractors,
            'history'     => $history,
        ), 200);
    }

    public static function update_contractor_status($request)
    {
        global $wpdb;
        $id = $request['id'];
        $parameters = $request->get_json_params();
        $status = sanitize_text_field($parameters['status']); // 'approved' or 'rejected'
        $reason = isset($parameters['reason']) ? sanitize_text_field($parameters['reason']) : '';

        $update_data = array('status' => $status);
        $update_format = array('%s');

        if ($status === 'rejected') {
            $update_data['reason'] = $reason;
            $update_format[] = '%s';
        } else if ($status === 'approved' || $status === 'pending') {
            $update_data['reason'] = '';
            $update_format[] = '%s';
        }

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_contractors',
            $update_data,
            array('id' => $id),
            $update_format,
            array('%d')
        );

        // Email notification to contractor
        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT c.name, u.user_email, c.user_id FROM {$wpdb->prefix}buildsyn_contractors c LEFT JOIN {$wpdb->users} u ON c.user_id = u.ID WHERE c.id = %d",
            $id
        ));
        if ($contractor && !empty($contractor->user_email)) {
            if ($status === 'approved' && self::check_email_pref($contractor->user_id, 'account_updates')) {
                self::send_buildsyn_email(
                    $contractor->user_email,
                    'Your BuildSync Application Has Been Approved!',
                    "Hello {$contractor->name},\n\nGreat news! Your contractor application has been approved. You can now log in to your dashboard to complete your profile and start receiving leads.\n\nWelcome to BuildSync Verified Pros!\n\nThe BuildSync Team"
                );
            } elseif ($status === 'rejected' && self::check_email_pref($contractor->user_id, 'account_updates')) {
                self::send_buildsyn_email(
                    $contractor->user_email,
                    'Update on Your BuildSync Application',
                    "Hello {$contractor->name},\n\nThank you for applying to BuildSync. After reviewing your application, we are unable to approve it at this time.\n\nReason: " . ($reason ?: 'No specific reason provided') . "\n\nYou may update your profile and reapply from your dashboard.\n\nThe BuildSync Team"
                );
            } elseif ($status === 'pending' && self::check_email_pref($contractor->user_id, 'account_updates')) {
                self::send_buildsyn_email(
                    $contractor->user_email,
                    'Your BuildSync Application Is Under Review',
                    "Hello {$contractor->name},\n\nYour application has been submitted and is under review. We will notify you once a decision has been made.\n\nThe BuildSync Team"
                );
            }
        }

        if ($contractor && !empty($contractor->user_id)) {
            $title = $status === 'approved' ? 'Application approved' : ($status === 'rejected' ? 'Application update' : 'Application under review');
            $msg = $status === 'approved'
                ? 'Your contractor profile is now approved and active.'
                : ($status === 'rejected' ? 'Your contractor application was not approved. Please check reason and reapply.' : 'Your contractor application is currently under review.');
            self::add_notification((int) $contractor->user_id, $title, $msg, 'application_status', array('contractor_id' => (int) $id));
        }

        return new WP_REST_Response(array('success' => true, 'id' => $id, 'status' => $status, 'reason' => $reason), 200);
    }

    public static function import_demo_data($request)
    {
        require_once BUILDSYN_PLUGIN_DIR . 'includes/class-buildsyn-db.php';
        Buildsyn_DB::insert_demo_data();
        return new WP_REST_Response(array('success' => true, 'message' => 'Demo data imported successfully.'), 200);
    }

    public static function reset_data($request)
    {
        require_once BUILDSYN_PLUGIN_DIR . 'includes/class-buildsyn-db.php';
        Buildsyn_DB::drop_tables();
        Buildsyn_DB::create_tables();
        return new WP_REST_Response(array('success' => true, 'message' => 'Data reset successfully.'), 200);
    }

    public static function register_homeowner($request)
    {
        global $wpdb;
        $params = $request->get_json_params();
        $terms_accepted = isset($params['terms']) ? filter_var($params['terms'], FILTER_VALIDATE_BOOLEAN) : false;

        if (!$terms_accepted) {
            return new WP_REST_Response(array(
                'success' => false,
                'message' => 'You must agree to the Terms & Conditions and Privacy Policy.'
            ), 400);
        }

        $email = sanitize_email($params['email']);
        $password = !empty($params['password']) ? $params['password'] : wp_generate_password(12, false);
        $user_id = email_exists($email);
        if (!$user_id) {
            $user_id = wp_create_user($email, $password, $email);
            $user = new WP_User($user_id);
            $user->set_role('subscriber'); // default role

            // Log them in immediately after registration
            wp_set_current_user($user_id);
            wp_set_auth_cookie($user_id, true);
        }

        // 1. Insert into homeowners table
        $avatar_url = esc_url_raw($params['image'] ?? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80');
        if (!empty($params['image']) && strpos($params['image'], 'data:image/') === 0) {
            $avatar_url = self::handle_base64_upload($params['image']) ?: $avatar_url;
        }

        $homeowner_data = array(
            'user_id' => $user_id,
            'first_name' => sanitize_text_field($params['firstName']),
            'last_name' => sanitize_text_field($params['lastName']),
            'email' => $email,
            'phone' => sanitize_text_field($params['phone']),
            'zip' => sanitize_text_field($params['zip']),
            'avatar_url' => $avatar_url
        );
        $wpdb->insert($wpdb->prefix . 'buildsyn_homeowners', $homeowner_data);
        $homeowner_id = $wpdb->insert_id;

        $project_image_url = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600';
        if (!empty($params['image']) && strpos($params['image'], 'data:image/') === 0) {
            $project_image_url = self::handle_base64_upload($params['image']) ?: $project_image_url;
        }

        // 2. Insert into projects table
        $project_data = array(
            'homeowner_id' => $homeowner_id,
            'title' => sanitize_text_field($params['projectType']), // e.g., Roofing
            'size' => sanitize_text_field($params['size']),
            'timeline' => sanitize_text_field($params['timeline']),
            'location' => sanitize_text_field($params['zip']),
            'description' => sanitize_textarea_field($params['description']),
            'status' => 'reviewing',
            'image_url' => $project_image_url
        );
        $wpdb->insert($wpdb->prefix . 'buildsyn_projects', $project_data);
        $project_id = (int) $wpdb->insert_id;

        $first_name = sanitize_text_field($params['firstName']);
        $last_name  = sanitize_text_field($params['lastName']);
        $full_name  = trim($first_name . ' ' . $last_name);

        // Welcome email to homeowner
        self::send_buildsyn_email(
            $email,
            'Welcome to BuildSync! Your Project Request Is Submitted',
            "Hello {$first_name},\n\nThank you for submitting your project request on BuildSync! Our team is reviewing your request and will connect you with vetted contractors shortly.\n\nProject: " . sanitize_text_field($params['projectType']) . "\n\nYou can log in to your dashboard to track progress and review contractor recommendations.\n\nThe BuildSync Team"
        );

        // Notification email to admin
        $admin_email = get_option('buildsyn_admin_email', get_option('admin_email'));
        if (!empty($admin_email)) {
            self::send_buildsyn_email(
                $admin_email,
                'New Homeowner Project Request: ' . sanitize_text_field($params['projectType']),
                "A new project request has been submitted.\n\nName: {$full_name}\nEmail: {$email}\nProject: " . sanitize_text_field($params['projectType']) . "\nZip Code: " . sanitize_text_field($params['zip']) . "\n\nPlease check the admin dashboard to review."
            );
        }

        self::notify_admins(
            'New homeowner project',
            $full_name . ' submitted a new project: ' . sanitize_text_field($params['projectType']) . '.',
            'project_new',
            array('project_id' => $project_id)
        );

        return new WP_REST_Response(array('success' => true, 'message' => 'Quote requested successfully.'), 200);
    }

    public static function register_contractor($request)
    {
        global $wpdb;
        $params = $request->get_json_params();
        $terms_accepted = isset($params['terms']) ? filter_var($params['terms'], FILTER_VALIDATE_BOOLEAN) : false;

        if (!$terms_accepted) {
            return new WP_REST_Response(array(
                'success' => false,
                'message' => 'You must agree to the Terms & Conditions and Privacy Policy.'
            ), 400);
        }

        $email = sanitize_email($params['email']);
        $password = !empty($params['password']) ? $params['password'] : wp_generate_password(12, false);
        $user_id = email_exists($email);
        if (!$user_id) {
            $user_id = wp_create_user($email, $password, $email);
            $user = new WP_User($user_id);
            $user->set_role('subscriber');

            // Log them in immediately after registration
            wp_set_current_user($user_id);
            wp_set_auth_cookie($user_id, true);
        }

        if (!empty($params['phone'])) {
            update_user_meta($user_id, 'buildsyn_phone', sanitize_text_field($params['phone']));
        }

        $contractor_image_url = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600';
        $contractor_avatar_url = 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=256&h=256';

        if (!empty($params['logo']) && strpos($params['logo'], 'data:image/') === 0) {
            $contractor_avatar_url = self::handle_base64_upload($params['logo']) ?: $contractor_avatar_url;
        } elseif (!empty($params['logo']) && strpos($params['logo'], 'data:application/pdf') === 0) {
            // Basic support for pdf if ever provided here instead of image
            $contractor_avatar_url = self::handle_base64_upload($params['logo']) ?: $contractor_avatar_url;
        }

        $incoming_services = $params['services'] ?? array();
        if (is_string($incoming_services)) {
            $incoming_services = array_filter(array_map('trim', explode(',', $incoming_services)));
        }
        if (!is_array($incoming_services) || empty($incoming_services)) {
            $incoming_services = array(sanitize_text_field($params['trade'] ?? 'General Contracting'));
        }
        $incoming_services = array_values(array_filter(array_map('sanitize_text_field', $incoming_services)));

        $contractor_data = array(
            'user_id' => $user_id,
            'name' => sanitize_text_field($params['firstName'] . ' ' . $params['lastName']),
            'company' => sanitize_text_field($params['companyName']),
            'trade' => sanitize_text_field($params['trade']),
            'rate' => sanitize_text_field($params['rate']),
            'location' => sanitize_text_field($params['zip']),
            'experience' => sanitize_text_field($params['experience']),
            'about' => sanitize_textarea_field($params['about']),
            'status' => 'pending',
            'image_url' => $contractor_image_url,
            'avatar_url' => $contractor_avatar_url,
            'badges'    => json_encode(empty($params['badges']) ? array() : $params['badges']),
            'services'  => json_encode($incoming_services),
            'documents' => json_encode(array()),
            'gallery'   => json_encode(array()),
        );

        // Process uploaded documents
        if (!empty($params['documents']) && is_array($params['documents'])) {
            $saved_docs = array();
            foreach ($params['documents'] as $doc) {
                if (is_string($doc) && (strpos($doc, 'data:image/') === 0 || strpos($doc, 'data:application/pdf') === 0)) {
                    $url = self::handle_base64_upload($doc);
                    if ($url) $saved_docs[] = $url;
                }
            }
            $contractor_data['documents'] = json_encode($saved_docs);
        }

        $wpdb->insert($wpdb->prefix . 'buildsyn_contractors', $contractor_data);

        $contractor_first = sanitize_text_field($params['firstName']);
        $contractor_name  = sanitize_text_field($params['firstName'] . ' ' . $params['lastName']);
        $company_name     = sanitize_text_field($params['companyName']);
        $trade            = sanitize_text_field($params['trade']);

        // Welcome email to contractor
        self::send_buildsyn_email(
            $email,
            'Your BuildSync Application Has Been Received',
            "Hello {$contractor_first},\n\nThank you for applying to BuildSync Verified Pros! We have received your application for {$company_name}.\n\nOur team will review your application and you'll receive an email notification once a decision has been made. This typically takes 1-2 business days.\n\nIn the meantime, you can log in to your contractor dashboard to complete your profile.\n\nThe BuildSync Team"
        );

        // Notification email to admin
        $admin_email = get_option('buildsyn_admin_email', get_option('admin_email'));
        if (!empty($admin_email)) {
            self::send_buildsyn_email(
                $admin_email,
                'New Contractor Application: ' . $company_name,
                "A new contractor has applied.\n\nName: {$contractor_name}\nEmail: {$email}\nCompany: {$company_name}\nTrade: {$trade}\n\nPlease check the admin dashboard to review their application."
            );
        }

        $contractor_id = (int) $wpdb->insert_id;
        self::notify_admins(
            'New contractor application',
            $contractor_name . ' applied as ' . $trade . '.',
            'contractor_application',
            array('contractor_id' => $contractor_id)
        );
        return new WP_REST_Response(array('success' => true, 'message' => 'Contractor registered successfully.', 'contractor_id' => $contractor_id), 200);
    }

    public static function create_project($request)
    {
        global $wpdb;
        $params = $request->get_json_params();
        $user_id = (int) ($params['user_id'] ?? get_current_user_id());
        if (!$user_id) {
            return new WP_REST_Response(array('success' => false, 'message' => 'user_id required.'), 400);
        }

        $homeowner = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}buildsyn_homeowners WHERE user_id = %d LIMIT 1",
            $user_id
        ), ARRAY_A);

        if (!$homeowner) {
            $wp_user = get_userdata($user_id);
            if (!$wp_user) {
                return new WP_REST_Response(array('success' => false, 'message' => 'Homeowner not found.'), 404);
            }
            $first_name = get_user_meta($user_id, 'first_name', true) ?: $wp_user->display_name;
            $last_name  = get_user_meta($user_id, 'last_name', true) ?: '';
            $phone      = get_user_meta($user_id, 'buildsyn_phone', true) ?: '';
            $zip        = sanitize_text_field($params['zip'] ?? '');
            $wpdb->insert(
                $wpdb->prefix . 'buildsyn_homeowners',
                array(
                    'user_id' => $user_id,
                    'first_name' => sanitize_text_field($first_name),
                    'last_name' => sanitize_text_field($last_name),
                    'email' => sanitize_email($wp_user->user_email),
                    'phone' => sanitize_text_field($phone),
                    'zip' => $zip
                ),
                array('%d', '%s', '%s', '%s', '%s', '%s')
            );
            $homeowner_id = (int) $wpdb->insert_id;
        } else {
            $homeowner_id = (int) $homeowner['id'];
        }

        $title = sanitize_text_field($params['projectTitle'] ?? $params['projectType'] ?? $params['title'] ?? '');
        if (!$title) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Project title is required.'), 400);
        }

        $image_url = '';
        $incoming_image = $params['projectImage'] ?? $params['image'] ?? '';
        if (is_string($incoming_image) && (strpos($incoming_image, 'data:image/') === 0 || strpos($incoming_image, 'data:application/pdf') === 0)) {
            $image_url = self::handle_base64_upload($incoming_image) ?: '';
        } elseif (is_string($incoming_image) && !empty($incoming_image)) {
            $image_url = esc_url_raw($incoming_image);
        }

        $location = sanitize_text_field($params['location'] ?? $params['zip'] ?? '');
        $wpdb->insert(
            $wpdb->prefix . 'buildsyn_projects',
            array(
                'homeowner_id' => $homeowner_id,
                'title' => $title,
                'size' => sanitize_text_field($params['size'] ?? ''),
                'timeline' => sanitize_text_field($params['timeline'] ?? ''),
                'location' => $location,
                'description' => sanitize_textarea_field($params['description'] ?? $params['details'] ?? ''),
                'status' => 'reviewing',
                'image_url' => $image_url
            ),
            array('%d', '%s', '%s', '%s', '%s', '%s', '%s', '%s')
        );

        $project_id = (int) $wpdb->insert_id;
        $owner_name = trim(($homeowner['first_name'] ?? '') . ' ' . ($homeowner['last_name'] ?? ''));
        if (empty($owner_name)) {
            $owner_name = get_userdata($user_id)->display_name ?? 'Homeowner';
        }
        self::notify_admins(
            'New project created',
            $owner_name . ' created a new project: ' . $title . '.',
            'project_new',
            array('project_id' => $project_id)
        );
        return new WP_REST_Response(array(
            'success' => true,
            'message' => 'Project created successfully.',
            'project_id' => $project_id
        ), 200);
    }

    public static function invite_contractor_to_project($request)
    {
        global $wpdb;
        $project_id = $request['id'];
        $params = $request->get_json_params();
        $contractor_id = (int) $params['contractorId'];
        $status = sanitize_text_field($params['status'] ?? 'invited'); // Can be 'invited' or 'recommended'

        // Check if already exists
        $existing = $wpdb->get_var($wpdb->prepare("
            SELECT id FROM {$wpdb->prefix}buildsyn_project_leads 
            WHERE project_id = %d AND contractor_id = %d
        ", $project_id, $contractor_id));

        if ($existing) {
            $wpdb->update(
                $wpdb->prefix . 'buildsyn_project_leads',
                array('status' => $status),
                array('id' => $existing),
                array('%s'),
                array('%d')
            );
        } else {
            $wpdb->insert(
                $wpdb->prefix . 'buildsyn_project_leads',
                array(
                    'project_id' => $project_id,
                    'contractor_id' => $contractor_id,
                    'status' => $status
                ),
                array('%d', '%d', '%s')
            );
        }

        // Notify contractor and homeowner when a quote request/recommendation is sent.
        $project_info = $wpdb->get_row($wpdb->prepare("
            SELECT p.title, p.location, h.first_name, h.last_name, h.email as homeowner_email, h.user_id as homeowner_user_id
            FROM {$wpdb->prefix}buildsyn_projects p
            JOIN {$wpdb->prefix}buildsyn_homeowners h ON p.homeowner_id = h.id
            WHERE p.id = %d
        ", $project_id), ARRAY_A);

        $contractor_info = $wpdb->get_row($wpdb->prepare("
            SELECT c.name, c.user_id, u.user_email as contractor_email
            FROM {$wpdb->prefix}buildsyn_contractors c
            LEFT JOIN {$wpdb->users} u ON c.user_id = u.ID
            WHERE c.id = %d
        ", $contractor_id), ARRAY_A);

        if (!empty($contractor_info['contractor_email'])) {
            $type_label = $status === 'recommended' ? 'recommended' : 'requested';
            self::send_buildsyn_email(
                $contractor_info['contractor_email'],
                'New Project Match: Action Required',
                "Hello {$contractor_info['name']},\n\nA homeowner has {$type_label} you for a project on BuildSync.\n\nProject: " . ($project_info['title'] ?? 'New Project') . "\nLocation: " . ($project_info['location'] ?? 'N/A') . "\n\nPlease log in to your contractor dashboard and review this request."
            );
        }

        if (!empty($project_info['homeowner_email']) && !empty($contractor_info['name'])) {
            self::send_buildsyn_email(
                $project_info['homeowner_email'],
                'Contractor Match Sent',
                "Hello " . trim(($project_info['first_name'] ?? '') . ' ' . ($project_info['last_name'] ?? '')) . ",\n\nYour project has been sent to contractor {$contractor_info['name']}.\n\nYou can track updates from your homeowner dashboard under Projects."
            );
        }

        if (!empty($contractor_info['user_id'])) {
            $type_label = $status === 'recommended' ? 'recommended' : 'invited';
            self::add_notification(
                (int) $contractor_info['user_id'],
                'New project match',
                'You were ' . $type_label . ' for project "' . ($project_info['title'] ?? 'New Project') . '".',
                'project_match',
                array('project_id' => (int) $project_id)
            );
        }
        if (!empty($project_info['homeowner_user_id']) && !empty($contractor_info['name'])) {
            self::add_notification(
                (int) $project_info['homeowner_user_id'],
                'Contractor matched',
                $contractor_info['name'] . ' was sent your project request.',
                'contractor_matched',
                array('project_id' => (int) $project_id, 'contractor_id' => (int) $contractor_id)
            );
        }

        return new WP_REST_Response(array('success' => true, 'message' => 'Contractor ' . $status . ' successfully.'), 200);
    }

    public static function update_invite_status($request)
    {
        global $wpdb;
        $id = $request['id'];
        $params = $request->get_json_params();
        $status = sanitize_text_field($params['status']); // 'accepted', 'rejected', or 'hired'

        $lead_row = $wpdb->get_row($wpdb->prepare("
            SELECT pl.project_id, pl.contractor_id, p.title as project_title, h.user_id as homeowner_user_id, c.user_id as contractor_user_id, c.name as contractor_name
            FROM {$wpdb->prefix}buildsyn_project_leads pl
            JOIN {$wpdb->prefix}buildsyn_projects p ON p.id = pl.project_id
            JOIN {$wpdb->prefix}buildsyn_homeowners h ON p.homeowner_id = h.id
            JOIN {$wpdb->prefix}buildsyn_contractors c ON pl.contractor_id = c.id
            WHERE pl.id = %d
            LIMIT 1
        ", $id), ARRAY_A);

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_project_leads',
            array('status' => $status),
            array('id' => $id),
            array('%s'),
            array('%d')
        );

        if ($status === 'hired') {
            $project_id = $lead_row['project_id'] ?? $wpdb->get_var($wpdb->prepare("SELECT project_id FROM {$wpdb->prefix}buildsyn_project_leads WHERE id = %d", $id));
            if ($project_id) {
                $wpdb->update(
                    $wpdb->prefix . 'buildsyn_projects',
                    array('status' => 'active'),
                    array('id' => $project_id),
                    array('%s'),
                    array('%d')
                );
            }
        }

        if (!empty($lead_row['homeowner_user_id'])) {
            if ($status === 'accepted') {
                self::add_notification(
                    (int) $lead_row['homeowner_user_id'],
                    'Quote accepted by contractor',
                    ($lead_row['contractor_name'] ?: 'A contractor') . ' accepted your project "' . ($lead_row['project_title'] ?: '') . '".',
                    'quote_accepted',
                    array('project_id' => (int) ($lead_row['project_id'] ?? 0))
                );
            } elseif ($status === 'rejected') {
                self::add_notification(
                    (int) $lead_row['homeowner_user_id'],
                    'Quote declined',
                    ($lead_row['contractor_name'] ?: 'A contractor') . ' declined your project "' . ($lead_row['project_title'] ?: '') . '".',
                    'quote_declined',
                    array('project_id' => (int) ($lead_row['project_id'] ?? 0))
                );
            }
        }
        if ($status === 'hired' && !empty($lead_row['contractor_user_id'])) {
            self::add_notification(
                (int) $lead_row['contractor_user_id'],
                'You were hired',
                'You were hired for project "' . ($lead_row['project_title'] ?: 'your project') . '".',
                'project_hired',
                array('project_id' => (int) ($lead_row['project_id'] ?? 0))
            );
            self::notify_admins(
                'Contractor hired',
                ($lead_row['contractor_name'] ?: 'A contractor') . ' was hired for "' . ($lead_row['project_title'] ?: 'a project') . '".',
                'project_hired',
                array('project_id' => (int) ($lead_row['project_id'] ?? 0))
            );
        }

        return new WP_REST_Response(array('success' => true, 'message' => 'Status updated to ' . $status), 200);
    }

    public static function get_settings($request)
    {
        $default_settings = array(
            'allowedZips' => array('94111', '10001', '90210'),
            'projectTypes' => array(
                array('id' => '1', 'name' => 'Roofing', 'status' => 'active'),
                array('id' => '2', 'name' => 'Plumbing', 'status' => 'active'),
                array('id' => '3', 'name' => 'Electrical', 'status' => 'active'),
                array('id' => '4', 'name' => 'Remodeling', 'status' => 'active'),
                array('id' => '5', 'name' => 'HVAC', 'status' => 'active'),
                array('id' => '6', 'name' => 'Solar Panels', 'status' => 'coming_soon')
            ),
            'adminEmail' => get_option('admin_email'),
            'featuredCards' => array(
                'enabled' => false,
                'limit' => 8,
                'priorityOrder' => array(),
            ),
        );

        $settings = get_option('buildsyn_settings', json_encode($default_settings));
        $decoded = json_decode($settings, true);
        if (!is_array($decoded)) $decoded = array();
        $decoded = array_merge($default_settings, $decoded);
        if (empty($decoded['featuredCards']) || !is_array($decoded['featuredCards'])) {
            $decoded['featuredCards'] = $default_settings['featuredCards'];
        } else {
            $decoded['featuredCards'] = array_merge($default_settings['featuredCards'], $decoded['featuredCards']);
            $decoded['featuredCards']['enabled'] = !empty($decoded['featuredCards']['enabled']);
            $decoded['featuredCards']['limit'] = max(1, (int) $decoded['featuredCards']['limit']);
            $decoded['featuredCards']['priorityOrder'] = array_values(array_map('intval', is_array($decoded['featuredCards']['priorityOrder']) ? $decoded['featuredCards']['priorityOrder'] : array()));
        }
        return new WP_REST_Response($decoded, 200);
    }

    public static function update_settings($request)
    {
        $params = $request->get_json_params();
        update_option('buildsyn_settings', json_encode($params));
        return new WP_REST_Response(array('success' => true, 'message' => 'Settings updated successfully.'), 200);
    }

    public static function get_featured_contractors($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $default = array(
            'featuredCards' => array(
                'enabled' => false,
                'limit' => 8,
                'priorityOrder' => array(),
            ),
        );
        $raw = get_option('buildsyn_settings', json_encode($default));
        $settings = json_decode($raw, true);
        if (!is_array($settings)) $settings = $default;
        $featured = isset($settings['featuredCards']) && is_array($settings['featuredCards'])
            ? array_merge($default['featuredCards'], $settings['featuredCards'])
            : $default['featuredCards'];

        $limit = max(1, (int) ($featured['limit'] ?? 8));
        $priority_order = array_values(array_filter(array_map('intval', is_array($featured['priorityOrder']) ? $featured['priorityOrder'] : array())));

        $contractors = $wpdb->get_results("
            SELECT c.*, u.user_email as email, up_phone.meta_value as phone
            FROM {$prefix}buildsyn_contractors c
            LEFT JOIN {$prefix}users u ON c.user_id = u.ID
            LEFT JOIN {$prefix}usermeta up_phone ON up_phone.user_id = c.user_id AND up_phone.meta_key = 'buildsyn_phone'
            WHERE c.status = 'approved'
        ", ARRAY_A);

        if (empty($contractors)) {
            return new WP_REST_Response(array(), 200);
        }

        $by_id = array();
        foreach ($contractors as $c) {
            $id = (int) ($c['id'] ?? 0);
            if (!$id) continue;
            $c['badges'] = json_decode($c['badges'] ?? '[]', true) ?: array();
            $c['services'] = self::normalize_services($c['services'] ?? '[]', $c['trade'] ?? '');
            $c['gallery'] = json_decode($c['gallery'] ?? '[]', true) ?: array();
            $c['documents'] = self::can_view_contractor_documents((int) ($c['user_id'] ?? 0))
                ? (json_decode($c['documents'] ?? '[]', true) ?: array())
                : array();
            $by_id[$id] = $c;
        }

        $ordered = array();
        $used = array();
        foreach ($priority_order as $id) {
            if (isset($by_id[$id])) {
                $ordered[] = $by_id[$id];
                $used[$id] = true;
            }
        }

        $remaining = array();
        foreach ($by_id as $id => $c) {
            if (!isset($used[$id])) $remaining[] = $c;
        }
        usort($remaining, function ($a, $b) {
            $reviewsA = (int) ($a['reviews'] ?? 0);
            $reviewsB = (int) ($b['reviews'] ?? 0);
            if ($reviewsA !== $reviewsB) return $reviewsB <=> $reviewsA;
            $ratingA = (float) ($a['rating'] ?? 0);
            $ratingB = (float) ($b['rating'] ?? 0);
            return $ratingB <=> $ratingA;
        });

        $final = array_slice(array_merge($ordered, $remaining), 0, $limit);
        return new WP_REST_Response($final, 200);
    }

    public static function get_monthly_stats($request)
    {
        global $wpdb;
        $prefix = $wpdb->prefix;

        $months = array();
        for ($i = 11; $i >= 0; $i--) {
            $month_start = date('Y-m-01', strtotime("-{$i} months"));
            $month_end   = date('Y-m-t 23:59:59', strtotime("-{$i} months"));
            $label       = date('M', strtotime($month_start));

            $contractors = (int) $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$prefix}buildsyn_contractors WHERE created_at >= %s AND created_at <= %s",
                $month_start,
                $month_end
            ));
            $homeowners = (int) $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$prefix}buildsyn_homeowners WHERE created_at >= %s AND created_at <= %s",
                $month_start,
                $month_end
            ));

            $months[] = array('label' => $label, 'contractors' => $contractors, 'homeowners' => $homeowners);
        }

        return new WP_REST_Response($months, 200);
    }

    public static function get_project_contractors($request)
    {
        global $wpdb;
        $project_id = (int) $request['id'];
        $prefix = $wpdb->prefix;

        $rows = $wpdb->get_results($wpdb->prepare("
            SELECT
                c.id, c.name, c.company, c.trade, c.services, c.avatar_url, c.location,
                c.rate, c.experience, c.rating, c.reviews,
                pl.id as invite_id, pl.status as invite_status, pl.created_at as invited_at
            FROM {$prefix}buildsyn_project_leads pl
            JOIN {$prefix}buildsyn_contractors c ON pl.contractor_id = c.id
            WHERE pl.project_id = %d
            ORDER BY pl.id ASC
        ", $project_id), ARRAY_A);

        foreach ($rows as &$row) {
            $row['services'] = self::normalize_services($row['services'] ?? '[]', $row['trade'] ?? '');
        }

        return new WP_REST_Response($rows ?: array(), 200);
    }

    public static function update_admin_profile($request)
    {
        $current_user_id = get_current_user_id();
        if (!$current_user_id) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Not logged in.'), 401);
        }

        $params    = $request->get_json_params();
        $user_data = array('ID' => $current_user_id);

        if (isset($params['firstName'])) {
            $user_data['first_name'] = sanitize_text_field($params['firstName']);
        }
        if (isset($params['lastName'])) {
            $user_data['last_name'] = sanitize_text_field($params['lastName']);
        }

        wp_update_user($user_data);

        if (isset($params['phone'])) {
            update_user_meta($current_user_id, 'buildsyn_phone', sanitize_text_field($params['phone']));
        }
        if (isset($params['address'])) {
            update_user_meta($current_user_id, 'buildsyn_address', sanitize_textarea_field($params['address']));
        }

        return new WP_REST_Response(array('success' => true, 'message' => 'Profile updated successfully.'), 200);
    }

    public static function request_project_review($request)
    {
        global $wpdb;
        $project_id = (int) $request['id'];
        $row = $wpdb->get_row($wpdb->prepare("
            SELECT p.title, p.status, h.email, h.first_name, h.user_id as homeowner_user_id, c.name as contractor_name
            FROM {$wpdb->prefix}buildsyn_projects p
            JOIN {$wpdb->prefix}buildsyn_homeowners h ON p.homeowner_id = h.id
            LEFT JOIN {$wpdb->prefix}buildsyn_project_leads pl ON pl.project_id = p.id AND pl.status = 'hired'
            LEFT JOIN {$wpdb->prefix}buildsyn_contractors c ON c.id = pl.contractor_id
            WHERE p.id = %d
            LIMIT 1
        ", $project_id), ARRAY_A);

        if (!$row) return new WP_REST_Response(array('success' => false, 'message' => 'Project not found.'), 404);
        if (!in_array($row['status'], array('completed', 'review_pending', 'active'), true)) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Review can be requested after project starts/completes.'), 400);
        }

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_projects',
            array('review_requested' => 1, 'status' => ($row['status'] === 'reviewed' ? 'reviewed' : 'review_pending')),
            array('id' => $project_id),
            array('%d', '%s'),
            array('%d')
        );

        $subject = 'Please leave a review for your project: ' . $row['title'];
        $body    = "Hi " . $row['first_name'] . ",\n\nYour contractor requested a review for project \"" . $row['title'] . "\".\n\nPlease log in to your BuildSync dashboard and submit your rating.\n\nThank you!";
        self::send_buildsyn_email($row['email'], $subject, $body);

        if (!empty($row['homeowner_user_id'])) {
            self::add_notification(
                (int) $row['homeowner_user_id'],
                'Review requested',
                ($row['contractor_name'] ?: 'Your contractor') . ' requested a review for "' . $row['title'] . '".',
                'review_requested',
                array('project_id' => $project_id)
            );
        }

        return new WP_REST_Response(array('success' => true, 'message' => 'Review request sent to homeowner.'), 200);
    }

    public static function complete_project($request)
    {
        global $wpdb;
        $project_id = (int) $request['id'];
        $params = $request->get_json_params();
        $actor = sanitize_text_field($params['actor'] ?? 'contractor');

        $row = $wpdb->get_row($wpdb->prepare("
            SELECT p.id, p.title, p.status, h.user_id as homeowner_user_id, c.user_id as contractor_user_id, c.name as contractor_name
            FROM {$wpdb->prefix}buildsyn_projects p
            JOIN {$wpdb->prefix}buildsyn_homeowners h ON h.id = p.homeowner_id
            LEFT JOIN {$wpdb->prefix}buildsyn_project_leads pl ON pl.project_id = p.id AND pl.status = 'hired'
            LEFT JOIN {$wpdb->prefix}buildsyn_contractors c ON c.id = pl.contractor_id
            WHERE p.id = %d
            LIMIT 1
        ", $project_id), ARRAY_A);

        if (!$row) return new WP_REST_Response(array('success' => false, 'message' => 'Project not found.'), 404);

        $update = array(
            'status' => 'completed',
            'completed_at' => current_time('mysql'),
        );
        $update_format = array('%s', '%s');
        if ($actor === 'contractor') {
            $update['review_requested'] = 1;
            $update['status'] = 'review_pending';
            $update_format = array('%s', '%s', '%d');
        }
        $wpdb->update(
            $wpdb->prefix . 'buildsyn_projects',
            $update,
            array('id' => $project_id),
            $update_format,
            array('%d')
        );

        if (!empty($row['homeowner_user_id'])) {
            $message = $actor === 'contractor'
                ? (($row['contractor_name'] ?: 'Contractor') . ' marked project "' . $row['title'] . '" as complete and requested your review.')
                : ('Project "' . $row['title'] . '" was marked complete.');
            self::add_notification((int) $row['homeowner_user_id'], 'Project completed', $message, 'project_completed', array('project_id' => $project_id));
        }
        if (!empty($row['contractor_user_id'])) {
            $message = $actor === 'homeowner'
                ? ('Homeowner marked project "' . $row['title'] . '" as complete.')
                : ('Project "' . $row['title'] . '" marked complete.');
            self::add_notification((int) $row['contractor_user_id'], 'Project completed', $message, 'project_completed', array('project_id' => $project_id));
        }
        self::notify_admins(
            'Project completed',
            'Project "' . $row['title'] . '" was marked complete.',
            'project_completed',
            array('project_id' => $project_id)
        );

        return new WP_REST_Response(array('success' => true, 'message' => 'Project marked completed.'), 200);
    }

    public static function submit_project_review($request)
    {
        global $wpdb;
        $project_id = (int) $request['id'];
        $params = $request->get_json_params();
        $rating = (int) ($params['rating'] ?? 0);
        $review_text = sanitize_textarea_field($params['review'] ?? '');
        if ($rating < 1 || $rating > 5) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Rating must be between 1 and 5.'), 400);
        }

        $row = $wpdb->get_row($wpdb->prepare("
            SELECT p.title, p.status, p.homeowner_id, h.user_id as homeowner_user_id, pl.contractor_id, c.user_id as contractor_user_id, c.name as contractor_name
            FROM {$wpdb->prefix}buildsyn_projects p
            JOIN {$wpdb->prefix}buildsyn_homeowners h ON h.id = p.homeowner_id
            LEFT JOIN {$wpdb->prefix}buildsyn_project_leads pl ON pl.project_id = p.id AND pl.status = 'hired'
            LEFT JOIN {$wpdb->prefix}buildsyn_contractors c ON c.id = pl.contractor_id
            WHERE p.id = %d
            LIMIT 1
        ", $project_id), ARRAY_A);
        if (!$row || empty($row['contractor_id'])) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Project/contractor not found.'), 404);
        }

        $existing = $wpdb->get_var($wpdb->prepare(
            "SELECT id FROM {$wpdb->prefix}buildsyn_reviews WHERE project_id = %d LIMIT 1",
            $project_id
        ));
        if ($existing) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Review already submitted for this project.'), 400);
        }

        $wpdb->insert(
            $wpdb->prefix . 'buildsyn_reviews',
            array(
                'project_id' => $project_id,
                'contractor_id' => (int) $row['contractor_id'],
                'homeowner_id' => (int) $row['homeowner_id'],
                'rating' => $rating,
                'review_text' => $review_text,
            ),
            array('%d', '%d', '%d', '%d', '%s')
        );

        $stats = $wpdb->get_row($wpdb->prepare(
            "SELECT COUNT(*) as total_reviews, AVG(rating) as avg_rating FROM {$wpdb->prefix}buildsyn_reviews WHERE contractor_id = %d",
            (int) $row['contractor_id']
        ), ARRAY_A);
        $wpdb->update(
            $wpdb->prefix . 'buildsyn_contractors',
            array(
                'reviews' => (int) ($stats['total_reviews'] ?? 0),
                'rating' => round((float) ($stats['avg_rating'] ?? 0), 1),
            ),
            array('id' => (int) $row['contractor_id']),
            array('%d', '%f'),
            array('%d')
        );

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_projects',
            array(
                'status' => 'reviewed',
                'review_submitted' => 1,
                'review_requested' => 1,
            ),
            array('id' => $project_id),
            array('%s', '%d', '%d'),
            array('%d')
        );

        if (!empty($row['contractor_user_id'])) {
            self::add_notification(
                (int) $row['contractor_user_id'],
                'New review received',
                'You received a ' . $rating . '-star review for "' . $row['title'] . '".',
                'review_received',
                array('project_id' => $project_id)
            );
        }
        self::notify_admins(
            'New project review',
            ($row['contractor_name'] ?: 'Contractor') . ' received a ' . $rating . '-star review.',
            'review_received',
            array('project_id' => $project_id, 'contractor_id' => (int) $row['contractor_id'])
        );

        return new WP_REST_Response(array('success' => true, 'message' => 'Review submitted successfully.'), 200);
    }

    public static function get_contractor_reviews($request)
    {
        global $wpdb;
        $contractor_id = (int) $request['id'];
        if (!$contractor_id) {
            return new WP_REST_Response(array(), 200);
        }
        $rows = $wpdb->get_results($wpdb->prepare("
            SELECT r.id, r.rating, r.review_text, r.created_at, h.first_name, h.last_name
            FROM {$wpdb->prefix}buildsyn_reviews r
            LEFT JOIN {$wpdb->prefix}buildsyn_homeowners h ON h.id = r.homeowner_id
            WHERE r.contractor_id = %d
            ORDER BY r.id DESC
        ", $contractor_id), ARRAY_A);
        return new WP_REST_Response($rows ?: array(), 200);
    }

    public static function get_contractor_settings($request)
    {
        $user_id       = get_current_user_id();
        $email_notif   = get_user_meta($user_id, 'buildsyn_email_notifications', true);
        $sms_alerts    = get_user_meta($user_id, 'buildsyn_sms_alerts', true);

        return new WP_REST_Response(array(
            'emailNotifications' => ($email_notif === '') ? true : (bool) $email_notif,
            'smsAlerts'          => (bool) $sms_alerts
        ), 200);
    }

    public static function update_contractor_settings($request)
    {
        $user_id = get_current_user_id();
        if (!$user_id) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Not logged in.'), 401);
        }

        $params = $request->get_json_params();
        if (isset($params['emailNotifications'])) {
            update_user_meta($user_id, 'buildsyn_email_notifications', (bool) $params['emailNotifications']);
        }
        if (isset($params['smsAlerts'])) {
            update_user_meta($user_id, 'buildsyn_sms_alerts', (bool) $params['smsAlerts']);
        }

        return new WP_REST_Response(array('success' => true, 'message' => 'Settings saved.'), 200);
    }

    public static function get_saved_contractors($request)
    {
        global $wpdb;
        $user_id = (int) $request->get_param('user_id');
        if (!$user_id) return new WP_REST_Response(array('contractors' => array(), 'ids' => array()), 200);

        $saved_ids = json_decode(get_user_meta($user_id, 'buildsyn_saved_contractors', true) ?: '[]', true);
        if (empty($saved_ids)) return new WP_REST_Response(array('contractors' => array(), 'ids' => array()), 200);

        $placeholders = implode(',', array_fill(0, count($saved_ids), '%d'));
        $contractors  = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT c.*, u.user_email as email FROM {$wpdb->prefix}buildsyn_contractors c LEFT JOIN {$wpdb->prefix}users u ON c.user_id = u.ID WHERE c.id IN ($placeholders)",
                ...$saved_ids
            ),
            ARRAY_A
        );
        foreach ($contractors as &$c) {
            $c['badges']    = json_decode($c['badges']    ?? '[]', true) ?: array();
            $c['services']  = self::normalize_services($c['services'] ?? '[]', $c['trade'] ?? '');
            $c['gallery']   = json_decode($c['gallery']   ?? '[]', true) ?: array();
            $c['documents'] = self::can_view_contractor_documents((int) ($c['user_id'] ?? 0))
                ? (json_decode($c['documents'] ?? '[]', true) ?: array())
                : array();
            $c['saved']     = true;
        }
        return new WP_REST_Response(array(
            'contractors' => array_values($contractors),
            'ids' => array_values(array_map('intval', $saved_ids))
        ), 200);
    }

    public static function toggle_save_contractor($request)
    {
        $params       = $request->get_json_params();
        $user_id      = (int) ($params['user_id'] ?? 0);
        $contractor_id = (int) ($params['contractor_id'] ?? 0);
        if (!$user_id || !$contractor_id) {
            return new WP_REST_Response(array('success' => false, 'message' => 'Missing params.'), 400);
        }

        $saved = json_decode(get_user_meta($user_id, 'buildsyn_saved_contractors', true) ?: '[]', true);
        if (in_array($contractor_id, $saved)) {
            $saved = array_values(array_filter($saved, fn($id) => $id !== $contractor_id));
            $saved_now = false;
        } else {
            $saved[] = $contractor_id;
            $saved_now = true;
        }
        update_user_meta($user_id, 'buildsyn_saved_contractors', json_encode($saved));
        return new WP_REST_Response(array('success' => true, 'saved' => $saved_now, 'ids' => $saved), 200);
    }

    public static function update_homeowner($request)
    {
        global $wpdb;
        $id     = (int) $request['id'];
        $params = $request->get_json_params();

        $data   = array();
        $format = array();
        if (isset($params['first_name'])) { $data['first_name'] = sanitize_text_field($params['first_name']); $format[] = '%s'; }
        if (isset($params['last_name']))  { $data['last_name']  = sanitize_text_field($params['last_name']);  $format[] = '%s'; }
        if (isset($params['phone']))      { $data['phone']      = sanitize_text_field($params['phone']);      $format[] = '%s'; }
        if (isset($params['zip']))        { $data['zip']        = sanitize_text_field($params['zip']);        $format[] = '%s'; }

        if (!empty($data)) {
            $wpdb->update("{$wpdb->prefix}buildsyn_homeowners", $data, array('id' => $id), $format, array('%d'));
        }
        return new WP_REST_Response(array('success' => true, 'message' => 'Profile updated.'), 200);
    }

    // Returns the actual homeowner DB row by WP user_id (used for profile tab)
    public static function get_homeowner_profile($request)
    {
        global $wpdb;
        $user_id = (int) $request->get_param('user_id');
        if (!$user_id) return new WP_REST_Response(array('error' => 'user_id required'), 400);

        $homeowner = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}buildsyn_homeowners WHERE user_id = %d LIMIT 1",
            $user_id
        ), ARRAY_A);

        if (!$homeowner) return new WP_REST_Response(null, 404);
        return new WP_REST_Response($homeowner, 200);
    }

    // Returns list of contractors a homeowner has saved (for admin project detail view)
    public static function get_homeowner_saved_contractors($request)
    {
        global $wpdb;
        $homeowner_id = (int) $request['id'];

        $homeowner = $wpdb->get_row($wpdb->prepare(
            "SELECT user_id FROM {$wpdb->prefix}buildsyn_homeowners WHERE id = %d",
            $homeowner_id
        ));

        if (!$homeowner || !$homeowner->user_id) return new WP_REST_Response(array(), 200);

        $raw = get_user_meta($homeowner->user_id, 'buildsyn_saved_contractors', true);
        $ids = empty($raw) ? array() : (array) json_decode($raw, true);
        $ids = array_values(array_filter(array_map('intval', $ids)));

        if (empty($ids)) return new WP_REST_Response(array(), 200);

        $ids_str     = implode(',', $ids);
        $contractors = $wpdb->get_results(
            "SELECT id, name, company, trade, services, avatar_url, location, subscription_status, rating FROM {$wpdb->prefix}buildsyn_contractors WHERE id IN ($ids_str)",
            ARRAY_A
        );

        foreach ($contractors as &$c) {
            $c['services'] = self::normalize_services($c['services'] ?? '[]', $c['trade'] ?? '');
        }

        return new WP_REST_Response($contractors, 200);
    }

    // GET /email-preferences?user_id=X
    public static function get_email_prefs($request)
    {
        $user_id = (int) $request->get_param('user_id');
        if (!$user_id) return new WP_REST_Response(array('error' => 'user_id required'), 400);

        $defaults = array(
            'account_updates'       => true,
            'project_updates'       => true,
            'payment_notifications' => true,
            'marketing'             => false,
        );

        $saved = get_user_meta($user_id, 'buildsyn_email_prefs', true);
        if (empty($saved)) return new WP_REST_Response($defaults, 200);

        $saved = is_array($saved) ? $saved : (array) json_decode($saved, true);
        return new WP_REST_Response(array_merge($defaults, $saved), 200);
    }

    // POST /email-preferences { user_id, account_updates, project_updates, payment_notifications, marketing }
    public static function update_email_prefs($request)
    {
        $params  = $request->get_json_params();
        $user_id = (int) ($params['user_id'] ?? 0);
        if (!$user_id) return new WP_REST_Response(array('error' => 'user_id required'), 400);

        $allowed = array('account_updates', 'project_updates', 'payment_notifications', 'marketing');
        $prefs   = array();
        foreach ($allowed as $key) {
            if (isset($params[$key])) $prefs[$key] = (bool) $params[$key];
        }

        update_user_meta($user_id, 'buildsyn_email_prefs', $prefs);
        return new WP_REST_Response(array('success' => true), 200);
    }

    public static function get_notifications($request)
    {
        $user_id = (int) $request->get_param('user_id');
        if (!$user_id) {
            return new WP_REST_Response(array('notifications' => array(), 'unread' => 0), 200);
        }
        $list = get_user_meta($user_id, 'buildsyn_notifications', true);
        $list = is_array($list) ? $list : array();
        usort($list, function ($a, $b) {
            return strcmp(($b['created_at'] ?? ''), ($a['created_at'] ?? ''));
        });
        $list = array_slice($list, 0, 30);
        foreach ($list as &$item) {
            $ts = !empty($item['created_at']) ? strtotime($item['created_at']) : false;
            $item['created_at_label'] = $ts ? human_time_diff($ts, current_time('timestamp')) . ' ago' : '';
        }
        $unread = 0;
        foreach ($list as $n) {
            if (empty($n['read'])) $unread++;
        }
        return new WP_REST_Response(array('notifications' => $list, 'unread' => $unread), 200);
    }

    public static function mark_notifications_read($request)
    {
        $params = $request->get_json_params();
        $user_id = (int) ($params['user_id'] ?? 0);
        if (!$user_id) return new WP_REST_Response(array('success' => false, 'message' => 'user_id required'), 400);

        $list = get_user_meta($user_id, 'buildsyn_notifications', true);
        $list = is_array($list) ? $list : array();

        $mark_all = !empty($params['all']);
        $ids = isset($params['ids']) && is_array($params['ids']) ? array_map('intval', $params['ids']) : array();
        foreach ($list as &$item) {
            if ($mark_all || in_array((int) ($item['id'] ?? 0), $ids, true)) {
                $item['read'] = true;
            }
        }
        update_user_meta($user_id, 'buildsyn_notifications', $list);
        return new WP_REST_Response(array('success' => true), 200);
    }

    // ── Email helpers ────────────────────────────────────────────────────────

    private static function send_buildsyn_email($to, $subject, $body_text)
    {
        if (empty($to)) return;
        $site = get_bloginfo('name') ?: 'BuildSync';
        $footer = "\n\n---\nThis email was sent by {$site}. You can manage your notification preferences in your dashboard.";

        $raw_settings = get_option('buildsyn_settings', '{}');
        $decoded_settings = json_decode($raw_settings, true);
        if (!is_array($decoded_settings)) {
            $decoded_settings = array();
        }

        $from_name = $site;
        $from_email = get_option('buildsyn_admin_email', '');
        if (empty($from_email) && !empty($decoded_settings['adminEmail'])) {
            $from_email = $decoded_settings['adminEmail'];
        }
        if (empty($from_email)) {
            $from_email = get_option('admin_email');
        }
        $from_email = sanitize_email($from_email);
        if (empty($from_email) || !is_email($from_email)) {
            $host = wp_parse_url(home_url(), PHP_URL_HOST);
            $host = $host ? preg_replace('/^www\./i', '', $host) : 'localhost';
            $from_email = 'noreply@' . $host;
        }

        $headers = array(
            'From: ' . $from_name . ' <' . $from_email . '>',
            'Reply-To: ' . $from_name . ' <' . $from_email . '>',
        );

        wp_mail($to, "[{$site}] {$subject}", $body_text . $footer, $headers);
    }

    private static function check_email_pref($user_id, $pref_key)
    {
        if (!$user_id) return true;
        $prefs = get_user_meta($user_id, 'buildsyn_email_prefs', true);
        if (empty($prefs)) return true;
        $prefs = is_array($prefs) ? $prefs : (array) json_decode($prefs, true);
        return isset($prefs[$pref_key]) ? (bool) $prefs[$pref_key] : true;
    }

    private static function add_notification($user_id, $title, $message, $type = 'general', $meta = array())
    {
        $user_id = (int) $user_id;
        if (!$user_id) return;

        $list = get_user_meta($user_id, 'buildsyn_notifications', true);
        $list = is_array($list) ? $list : array();
        $list[] = array(
            'id' => time() + wp_rand(1, 999),
            'title' => sanitize_text_field($title),
            'message' => sanitize_text_field($message),
            'type' => sanitize_text_field($type),
            'meta' => is_array($meta) ? $meta : array(),
            'read' => false,
            'created_at' => current_time('mysql'),
        );
        if (count($list) > 100) {
            $list = array_slice($list, -100);
        }
        update_user_meta($user_id, 'buildsyn_notifications', $list);
    }

    private static function notify_admins($title, $message, $type = 'admin', $meta = array())
    {
        $admins = get_users(array('role' => 'administrator', 'fields' => array('ID')));
        if (empty($admins)) return;
        foreach ($admins as $admin) {
            self::add_notification((int) $admin->ID, $title, $message, $type, $meta);
        }
    }

    private static function normalize_services($services_raw, $trade = '')
    {
        $services = $services_raw;
        if (is_string($services_raw)) {
            $decoded = json_decode($services_raw, true);
            if (is_array($decoded)) {
                $services = $decoded;
            } else {
                $services = array();
            }
        }
        if (!is_array($services)) {
            $services = array();
        }

        $services = array_values(array_filter(array_map('sanitize_text_field', $services)));
        $trade_clean = sanitize_text_field($trade);
        $trade_l = strtolower($trade_clean);

        // Backward compatibility: old hardcoded registration stored only "General Contracting".
        if (count($services) === 1 && strtolower($services[0]) === 'general contracting' && !empty($trade_l) && $trade_l !== 'general contracting') {
            $services = array($trade_clean);
        }

        if (empty($services) && !empty($trade_clean)) {
            $services = array($trade_clean);
        }

        return $services;
    }

    // ──────────────────────────────────────────────
    // STRIPE HELPER
    // ──────────────────────────────────────────────

    private static function stripe($method, $path, $data = array()) {
        $key = get_option('buildsyn_stripe_secret_key', '');
        if (!$key) return array('error' => 'Stripe not configured. Please add API keys in BuildSync Settings.');
        $url  = 'https://api.stripe.com/v1/' . ltrim($path, '/');
        $args = array(
            'method'  => $method,
            'timeout' => 30,
            'headers' => array('Authorization' => 'Basic ' . base64_encode($key . ':')),
        );
        if ($method === 'GET' && !empty($data)) {
            $url .= '?' . http_build_query($data);
        } elseif (!empty($data)) {
            $args['headers']['Content-Type'] = 'application/x-www-form-urlencoded';
            $args['body'] = http_build_query($data);
        }
        $res = wp_remote_request($url, $args);
        if (is_wp_error($res)) return array('error' => $res->get_error_message());
        $body = json_decode(wp_remote_retrieve_body($res), true);
        return $body ?: array('error' => 'Invalid response from Stripe');
    }

    private static function get_or_create_stripe_price() {
        $price_id = get_option('buildsyn_stripe_price_id', '');
        if ($price_id) return $price_id;

        // Create product if needed
        $product_id = get_option('buildsyn_stripe_product_id', '');
        if (!$product_id) {
            $product = self::stripe('POST', 'products', array('name' => 'BuildSync Monthly Subscription'));
            if (empty($product['id'])) return null;
            $product_id = $product['id'];
            update_option('buildsyn_stripe_product_id', $product_id);
        }

        // Create price
        $amount_dollars = (int) get_option('buildsyn_stripe_monthly_price', 160);
        $price = self::stripe('POST', 'prices', array(
            'product'             => $product_id,
            'unit_amount'         => $amount_dollars * 100,
            'currency'            => 'usd',
            'recurring[interval]' => 'month',
        ));
        if (empty($price['id'])) return null;
        update_option('buildsyn_stripe_price_id', $price['id']);
        return $price['id'];
    }

    // ──────────────────────────────────────────────
    // STRIPE ENDPOINTS
    // ──────────────────────────────────────────────

    public static function stripe_setup_intent($request) {
        global $wpdb;
        $params        = $request->get_json_params();
        $contractor_id = (int) ($params['contractor_id'] ?? 0);

        if (!$contractor_id) return new WP_REST_Response(array('error' => 'contractor_id required'), 400);

        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}buildsyn_contractors WHERE id = %d", $contractor_id
        ), ARRAY_A);
        if (!$contractor) return new WP_REST_Response(array('error' => 'Contractor not found'), 404);

        // Get or create Stripe customer
        $customer_id = $contractor['stripe_customer_id'] ?? '';
        if (!$customer_id) {
            $customer = self::stripe('POST', 'customers', array(
                'email'    => $contractor['email'] ?? '',
                'name'     => $contractor['name'],
                'metadata' => array('contractor_id' => $contractor_id),
            ));
            if (!empty($customer['error'])) return new WP_REST_Response(array('error' => $customer['error']), 500);
            $customer_id = $customer['id'];
            $wpdb->update(
                $wpdb->prefix . 'buildsyn_contractors',
                array('stripe_customer_id' => $customer_id),
                array('id' => $contractor_id)
            );
        }

        // Create SetupIntent
        $setup_intent = self::stripe('POST', 'setup_intents', array(
            'customer'             => $customer_id,
            'usage'                => 'off_session',
            'payment_method_types' => array('card'),
        ));
        if (!empty($setup_intent['error'])) return new WP_REST_Response(array('error' => $setup_intent['error']), 500);

        return new WP_REST_Response(array(
            'client_secret' => $setup_intent['client_secret'],
            'customer_id'   => $customer_id,
        ), 200);
    }

    public static function stripe_subscribe($request) {
        global $wpdb;
        $params            = $request->get_json_params();
        $contractor_id     = (int) ($params['contractor_id'] ?? 0);
        $payment_method_id = sanitize_text_field($params['payment_method_id'] ?? '');

        if (!$contractor_id || !$payment_method_id) {
            return new WP_REST_Response(array('error' => 'contractor_id and payment_method_id required'), 400);
        }

        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}buildsyn_contractors WHERE id = %d", $contractor_id
        ), ARRAY_A);
        if (!$contractor) return new WP_REST_Response(array('error' => 'Contractor not found'), 404);

        $customer_id = $contractor['stripe_customer_id'];
        if (!$customer_id) return new WP_REST_Response(array('error' => 'No Stripe customer found. Please restart the subscription process.'), 400);

        // Attach payment method to customer
        self::stripe('POST', "payment_methods/{$payment_method_id}/attach", array('customer' => $customer_id));

        // Set as default payment method
        self::stripe('POST', "customers/{$customer_id}", array(
            'invoice_settings[default_payment_method]' => $payment_method_id,
        ));

        // Get or create price
        $price_id = self::get_or_create_stripe_price();
        if (!$price_id) return new WP_REST_Response(array('error' => 'Could not create Stripe price. Check your API keys.'), 500);

        // Create subscription. If first invoice cannot be paid, Stripe returns an error.
        $subscription = self::stripe('POST', 'subscriptions', array(
            'customer'                => $customer_id,
            'items'                   => array(array('price' => $price_id)),
            'default_payment_method'  => $payment_method_id,
            'collection_method'       => 'charge_automatically',
            'payment_behavior'        => 'error_if_incomplete',
            'metadata'                => array('contractor_id' => $contractor_id),
        ));

        if (!empty($subscription['error'])) {
            return new WP_REST_Response(array(
                'error' => $subscription['error']['message'] ?? $subscription['error'],
                'subscription_status' => 'incomplete',
            ), 402);
        }

        $sub_item_id = $subscription['items']['data'][0]['id'] ?? '';
        $period_end  = isset($subscription['current_period_end'])
            ? date('Y-m-d H:i:s', $subscription['current_period_end'])
            : null;

        // Update contractor record
        $wpdb->update(
            $wpdb->prefix . 'buildsyn_contractors',
            array(
                'stripe_subscription_id'          => $subscription['id'],
                'stripe_subscription_item_id'     => $sub_item_id,
                'stripe_payment_method_id'        => $payment_method_id,
                'subscription_status'             => $subscription['status'],
                'subscription_current_period_end' => $period_end,
            ),
            array('id' => $contractor_id)
        );

        // Insert first successful payment record
        $amount = (int) get_option('buildsyn_stripe_monthly_price', 160);
        $wpdb->insert($wpdb->prefix . 'buildsyn_payments', array(
            'contractor_id'     => $contractor_id,
            'amount'            => $amount,
            'status'            => 'Paid',
            'next_payment_date' => $period_end ? date('Y-m-d', strtotime($period_end)) : date('Y-m-d', strtotime('+1 month')),
        ));

        // Email: payment confirmation to contractor
        $c_row = $wpdb->get_row($wpdb->prepare(
            "SELECT c.name, u.user_email, c.user_id FROM {$wpdb->prefix}buildsyn_contractors c LEFT JOIN {$wpdb->users} u ON c.user_id = u.ID WHERE c.id = %d",
            $contractor_id
        ));
        if ($c_row && !empty($c_row->user_email) && self::check_email_pref($c_row->user_id, 'payment_notifications')) {
            self::send_buildsyn_email(
                $c_row->user_email,
                'Subscription Activated — Payment Received',
                "Hello {$c_row->name},\n\nYour BuildSync subscription is now active! Your first payment of \${$amount}/month has been processed successfully.\n\nYou will be charged automatically each month. You can manage your subscription from the Billing tab in your contractor dashboard.\n\nThank you for joining BuildSync Verified Pros!"
            );
        }
        // Email: notify admin
        $admin_email = get_option('buildsyn_admin_email', get_option('admin_email'));
        if ($c_row && !empty($admin_email)) {
            self::send_buildsyn_email($admin_email, 'New Contractor Subscription', "Contractor {$c_row->name} has successfully subscribed. Monthly amount: \${$amount}.");
        }

        return new WP_REST_Response(array(
            'success'                        => true,
            'subscription_id'                => $subscription['id'],
            'subscription_status'            => $subscription['status'],
            'subscription_current_period_end'=> $period_end,
        ), 200);
    }

    public static function stripe_get_subscription($request) {
        global $wpdb;
        $contractor_id = (int) ($request->get_param('contractor_id') ?? 0);

        if (!$contractor_id) return new WP_REST_Response(array('error' => 'contractor_id required'), 400);

        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT stripe_subscription_id, stripe_payment_method_id, subscription_status, subscription_current_period_end FROM {$wpdb->prefix}buildsyn_contractors WHERE id = %d",
            $contractor_id
        ), ARRAY_A);

        if (!$contractor) return new WP_REST_Response(array('error' => 'Not found'), 404);

        $monthly_price = (int) get_option('buildsyn_stripe_monthly_price', 160);

        // Get card details if PM exists
        $card_last4 = null;
        $card_brand = null;
        if (!empty($contractor['stripe_payment_method_id'])) {
            $pm = self::stripe('GET', 'payment_methods/' . $contractor['stripe_payment_method_id']);
            if (!empty($pm['card'])) {
                $card_last4 = $pm['card']['last4'];
                $card_brand = ucfirst($pm['card']['brand']);
            }
        }

        // Get billing history
        $payments = $wpdb->get_results($wpdb->prepare(
            "SELECT amount, status, created_at, next_payment_date FROM {$wpdb->prefix}buildsyn_payments WHERE contractor_id = %d ORDER BY created_at DESC LIMIT 6",
            $contractor_id
        ), ARRAY_A);

        return new WP_REST_Response(array(
            'subscription_status'             => $contractor['subscription_status'] ?? 'inactive',
            'subscription_current_period_end' => $contractor['subscription_current_period_end'],
            'monthly_price'                   => $monthly_price,
            'card_last4'                      => $card_last4,
            'card_brand'                      => $card_brand,
            'billing_history'                 => $payments,
        ), 200);
    }

    public static function stripe_cancel($request) {
        global $wpdb;
        $params        = $request->get_json_params();
        $contractor_id = (int) ($params['contractor_id'] ?? 0);

        $contractor = $wpdb->get_row($wpdb->prepare(
            "SELECT stripe_subscription_id FROM {$wpdb->prefix}buildsyn_contractors WHERE id = %d", $contractor_id
        ), ARRAY_A);

        if (!$contractor || empty($contractor['stripe_subscription_id'])) {
            return new WP_REST_Response(array('error' => 'No active subscription'), 404);
        }

        $result = self::stripe('DELETE', 'subscriptions/' . $contractor['stripe_subscription_id']);
        if (!empty($result['error'])) return new WP_REST_Response(array('error' => $result['error']), 500);

        $wpdb->update(
            $wpdb->prefix . 'buildsyn_contractors',
            array('subscription_status' => 'cancelled'),
            array('id' => $contractor_id)
        );

        return new WP_REST_Response(array('success' => true, 'subscription_status' => 'cancelled'), 200);
    }

    public static function stripe_webhook($request) {
        global $wpdb;
        $payload         = $request->get_body();
        $sig_header      = $request->get_header('stripe_signature');
        $webhook_secret  = get_option('buildsyn_stripe_webhook_secret', '');

        // Verify signature if webhook secret is configured
        if ($webhook_secret && $sig_header) {
            $parts     = explode(',', $sig_header);
            $timestamp = null;
            $sigs      = array();
            foreach ($parts as $part) {
                $kv = explode('=', $part, 2);
                if (count($kv) !== 2) continue;
                if ($kv[0] === 't')  $timestamp = $kv[1];
                if ($kv[0] === 'v1') $sigs[] = $kv[1];
            }
            if ($timestamp) {
                $expected = hash_hmac('sha256', $timestamp . '.' . $payload, $webhook_secret);
                if (!in_array($expected, $sigs)) {
                    return new WP_REST_Response(array('error' => 'Invalid signature'), 400);
                }
            }
        }

        $event = json_decode($payload, true);
        if (!$event) return new WP_REST_Response(array('error' => 'Invalid payload'), 400);

        $type   = $event['type'] ?? '';
        $object = $event['data']['object'] ?? array();

        switch ($type) {
            case 'invoice.payment_succeeded':
                $sub_id     = $object['subscription'] ?? '';
                $period_end = isset($object['lines']['data'][0]['period']['end'])
                    ? date('Y-m-d H:i:s', $object['lines']['data'][0]['period']['end'])
                    : null;
                if ($sub_id) {
                    $contractor = $wpdb->get_row($wpdb->prepare(
                        "SELECT id FROM {$wpdb->prefix}buildsyn_contractors WHERE stripe_subscription_id = %s", $sub_id
                    ));
                    if ($contractor) {
                        $wpdb->update(
                            $wpdb->prefix . 'buildsyn_contractors',
                            array('subscription_status' => 'active', 'subscription_current_period_end' => $period_end),
                            array('id' => $contractor->id)
                        );
                        $amount = (int) get_option('buildsyn_stripe_monthly_price', 160);
                        $wpdb->insert($wpdb->prefix . 'buildsyn_payments', array(
                            'contractor_id'     => $contractor->id,
                            'amount'            => $amount,
                            'status'            => 'Paid',
                            'next_payment_date' => $period_end ? date('Y-m-d', strtotime($period_end)) : null,
                        ));
                        // Email: monthly debit success
                        $c_info = $wpdb->get_row($wpdb->prepare(
                            "SELECT c.name, u.user_email, c.user_id FROM {$wpdb->prefix}buildsyn_contractors c LEFT JOIN {$wpdb->users} u ON c.user_id = u.ID WHERE c.id = %d",
                            $contractor->id
                        ));
                        $next = $period_end ? date('F j, Y', strtotime($period_end)) : 'next month';
                        if ($c_info && !empty($c_info->user_email) && self::check_email_pref($c_info->user_id, 'payment_notifications')) {
                            self::send_buildsyn_email(
                                $c_info->user_email,
                                'Monthly Payment Processed Successfully',
                                "Hello {$c_info->name},\n\nYour monthly BuildSync subscription payment of \${$amount} has been processed successfully.\n\nNext billing date: {$next}\n\nYou can view your billing history in your contractor dashboard under the Billing tab.\n\nThank you!"
                            );
                        }
                    }
                }
                break;

            case 'invoice.payment_failed':
                $sub_id = $object['subscription'] ?? '';
                if ($sub_id) {
                    $wpdb->update(
                        $wpdb->prefix . 'buildsyn_contractors',
                        array('subscription_status' => 'past_due'),
                        array('stripe_subscription_id' => $sub_id)
                    );
                    // Email: payment failed warning
                    $fail_c = $wpdb->get_row($wpdb->prepare(
                        "SELECT c.name, u.user_email, c.user_id FROM {$wpdb->prefix}buildsyn_contractors c LEFT JOIN {$wpdb->users} u ON c.user_id = u.ID WHERE c.stripe_subscription_id = %s",
                        $sub_id
                    ));
                    if ($fail_c && !empty($fail_c->user_email) && self::check_email_pref($fail_c->user_id, 'payment_notifications')) {
                        self::send_buildsyn_email(
                            $fail_c->user_email,
                            'Action Required: Payment Failed',
                            "Hello {$fail_c->name},\n\nWe were unable to process your monthly BuildSync subscription payment. Your account is now marked as past due.\n\nPlease update your payment method in the Billing tab of your contractor dashboard to avoid any interruption to your service.\n\nIf you need assistance, please contact support.\n\nThe BuildSync Team"
                        );
                    }
                    // Notify admin too
                    $admin_email = get_option('buildsyn_admin_email', get_option('admin_email'));
                    if ($fail_c && !empty($admin_email)) {
                        self::send_buildsyn_email($admin_email, 'Contractor Payment Failed', "Payment failed for contractor: " . ($fail_c->name ?? 'Unknown') . ". Subscription ID: {$sub_id}. Their account is now past_due.");
                    }
                }
                break;

            case 'customer.subscription.deleted':
                $sub_id = $object['id'] ?? '';
                if ($sub_id) {
                    $wpdb->update(
                        $wpdb->prefix . 'buildsyn_contractors',
                        array('subscription_status' => 'cancelled'),
                        array('stripe_subscription_id' => $sub_id)
                    );
                }
                break;

            case 'customer.subscription.updated':
                $sub_id = $object['id'] ?? '';
                $status = $object['status'] ?? '';
                $period_end = isset($object['current_period_end'])
                    ? date('Y-m-d H:i:s', $object['current_period_end'])
                    : null;
                if ($sub_id && $status) {
                    $update_data = array('subscription_status' => $status);
                    if ($period_end) $update_data['subscription_current_period_end'] = $period_end;
                    $wpdb->update(
                        $wpdb->prefix . 'buildsyn_contractors',
                        $update_data,
                        array('stripe_subscription_id' => $sub_id)
                    );
                }
                break;
        }

        return new WP_REST_Response(array('received' => true), 200);
    }
}
