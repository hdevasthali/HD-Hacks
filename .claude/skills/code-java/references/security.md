# Security - Java

1. **Use `PreparedStatement` or ORM parameter binding for all database access.**  
   - Never build SQL or JPQL/HQL queries by concatenating untrusted values into strings.

2. **Store and handle passwords and secrets using dedicated secure types.**  
   - Prefer `char[]`, `PasswordProtection`, or provider-specific secret holders instead of `String` fields that linger in memory.

3. **Use strong, adaptive hashing algorithms via well-maintained libraries for credential storage.**  
   - Use bcrypt, scrypt, Argon2, or PBKDF2; never use `MessageDigest` with raw `MD5`, `SHA-1`, or unsalted `SHA-256` for passwords.

4. **Disable or avoid dangerous Java deserialization mechanisms for untrusted data.**  
   - Do not use `ObjectInputStream` on external inputs; when using Jackson or other mappers, restrict polymorphic deserialization to an explicit allowlist of types.

5. **Do not disable TLS certificate or hostname verification in HTTP clients.**  
   - Never install permissive `TrustManager` or `HostnameVerifier` implementations that accept all certificates; configure proper trust stores instead.
