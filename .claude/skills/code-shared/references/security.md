# Security - Default

# Org-wide Shared Security Rules (Technology-Agnostic)

These rules apply to **all** code that Cursor generates, regardless of language or framework.

## 1. Never hardcode secrets
- **DO NOT** hardcode any secrets (passwords, API keys, tokens, private keys, connection strings, encryption keys) in code, configs, tests, or documentation.
- **DO** read secrets from secure configuration (env vars, secret managers, vaults) and **assume** such a system exists even if not yet wired up.
- **DO** use obvious placeholder names for secrets (e.g. `MY_APP_DB_PASSWORD`, `PAYMENT_API_KEY`) and **never** use realistic-looking or dummy-but-valid secrets.

Example (any language – pattern, not specific tech):

```python
# ❌ WRONG – hardcoded secret in code
DB_PASSWORD = "P@ssw0rd123"

# ✅ CORRECT – read from environment or secret manager
import os

DB_PASSWORD = os.environ.get("MY_APP_DB_PASSWORD")
if not DB_PASSWORD:
    raise RuntimeError("Missing required secret: MY_APP_DB_PASSWORD")
```

## 2. Validate and sanitize all external input
- **DO** treat all external input as untrusted (HTTP, CLI args, files, DB, message queues, environment, user devices).
- **DO** validate input at the boundary using explicit schemas or checks (type, length, format, allowed values) before using it.
- **DO** encode or sanitize untrusted data before embedding it in queries, commands, HTML, or logs to prevent injection and XSS.

Example (any language – explicit validation at boundary):

```typescript
// Untrusted input, e.g. from HTTP, CLI, or file
type CreateUserInput = { email: string; name: string };

function validateCreateUserInput(input: any): CreateUserInput {
  if (typeof input?.email !== 'string' || !input.email.includes('@')) {
    throw new Error('Invalid email');
  }
  if (typeof input?.name !== 'string' || input.name.trim().length === 0) {
    throw new Error('Invalid name');
  }
  return { email: input.email.trim(), name: input.name.trim() };
}
```

Example (any language – avoid injection by parameterizing):

```python
# ❌ WRONG – building query with string concatenation
query = f"SELECT * FROM users WHERE email = '{user_email}'"

# ✅ CORRECT – use parameters / placeholders
query = "SELECT * FROM users WHERE email = ?"
cursor.execute(query, (user_email,))
```

## 3. Use secure defaults for authentication and authorization
- **DO** assume authentication is required for any operation that reads or modifies non-public data.
- **DO** enforce authorization checks for all sensitive operations, using least-privilege principles (check the acting user’s role/permissions explicitly).
- **DO NOT** build custom crypto or custom auth flows; **assume** a standard, battle-tested mechanism (e.g. session, OAuth, JWT) and integrate with it.

Example (any language – explicit authz check around sensitive action):

```typescript
function deleteUser(requestingUser: User, targetUserId: string) {
  if (!requestingUser.roles.includes('admin')) {
    throw new Error('Forbidden: admin role required');
  }

  // Proceed only after authz passes
  return userRepository.deleteById(targetUserId);
}
```

## 4. Protect data at rest and in transit
- **DO** assume that any network communication carrying sensitive data uses secure transport (e.g. HTTPS/TLS) and **never** suggest or default to plaintext protocols for such data.
- **DO** mark and handle sensitive fields (passwords, tokens, personal data, financial data, health data) so they are never logged or exposed in error messages.
- **DO** prefer using platform or library-provided encryption, hashing, and key management utilities instead of implementing cryptography manually.

Example (any language – avoid logging sensitive fields):

```python
def log_login_attempt(email: str, success: bool):
    # Mask or omit sensitive values before logging
    masked_email = email[0] + "***" + email[email.find("@"):]
    logger.info(
        "login_attempt",
        extra={"email": masked_email, "success": success},
    )
```

## 5. Fail safely and avoid leaking sensitive information
- **DO** handle errors so that responses and logs **never** leak secrets, internal implementation details, or stack traces in user-facing outputs.
- **DO** log enough structured context for operators to debug issues (error type, high-level cause, correlation IDs) **without** including sensitive payloads or full raw inputs.
- **DO** default to denying access when security-relevant information is missing, ambiguous, or invalid (e.g. treat invalid/expired/missing tokens as unauthorized).

Example (any language – safe error handling pattern):

```typescript
function handleError(error: unknown, requestId: string) {
  // Log detailed info for operators (no secrets, no raw payloads)
  logger.error('request_failed', {
    requestId,
    errorType: (error as any)?.name ?? 'UnknownError',
    message: (error as any)?.message ?? 'Unknown error',
  });

  // Return generic message to callers
  return {
    statusCode: 500,
    body: {
      error: 'Internal server error',
      requestId,
    },
  };
}
```