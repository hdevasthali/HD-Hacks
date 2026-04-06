# Error Handling - Java

1. **Throw and catch specific exception types, never raw `Exception` or `Throwable`.**  
   - Define domain-specific checked or runtime exceptions (for example `InvalidOrderException`, `PaymentFailedException`) and use them instead of generic ones.

2. **Use try-with-resources for every `AutoCloseable` (streams, JDBC, files) instead of manual `try/finally`.**  
   - Do not leave `Connection`, `PreparedStatement`, `ResultSet`, or I/O streams to be closed implicitly by the garbage collector.

3. **Never leave a `catch` block empty in Java code.**  
   - Either handle the exception, wrap and rethrow it, or log it with context and rethrow; deleting an unused `catch` is better than silently swallowing an error.

4. **Wrap low-level Java or third-party exceptions at module boundaries.**  
   - Convert types like `SQLException`, `IOException`, or HTTP client exceptions into higher-level exceptions that expose stable error codes but hide implementation details.

5. **Signal recoverable errors to callers with explicit exception types or result objects, not `null` or magic values.**  
   - Do not return `null`, `-1`, or `"ERROR"` to indicate failures; force callers to handle a clear and explicit failure path.