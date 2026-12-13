# Security policy

- Never commit `.env`, access tokens, private keys, service-role keys, or user data.
- Treat all client input and uploaded media as untrusted.
- Enforce ownership and authorization in database policies and server-side code.
- Do not rely on UI visibility to authorize an operation.
- Use publishable keys in clients; secret keys only in trusted server environments.
- Add rate limits to authentication, posting, messaging, search and upload endpoints.
- Provide report, block, mute and moderation controls before enabling public posting.
- Keep audit logs for administrative actions without logging message contents or secrets.
- Report vulnerabilities privately to the repository owner; do not publish exploit details.
