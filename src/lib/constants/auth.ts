/**
 * Non-HttpOnly indicator cookie set on admin login and cleared on logout.
 * Used strictly as a client-side optimization hint on edge-cached public pages
 * so anonymous visitors never trigger `/api/auth/get-session` serverless calls.
 * Never used for authorization.
 */
export const ADMIN_HINT_COOKIE_NAME = 'kantz_admin_hint';
