# Error Handling - Default

Technology-agnostic error handling rules.

1. **Always validate inputs at every boundary.**  
   - Validate all external inputs (HTTP requests, CLI args, env vars, messages, files) before using them.  
   - Reject invalid data early with a clear, structured error (include a stable error code and human-readable message).  
   - Example (pseudocode):

```pseudo
if not isValidEmail(input.email) then
  throw ErrorObject(
    code: "INVALID_EMAIL",
    message: "Email address is invalid",
    details: { field: "email", value: input.email }
  )
end if
```

2. **Never leak internal details in error responses.**  
   - Do not expose stack traces, SQL queries, file paths, internal IDs, or implementation details outside the system boundary.  
   - Return safe, generic error messages externally while logging full diagnostic detail internally.  
   - Example (pseudocode):

```pseudo
-- Bad: sends internal details to the caller
return 500, { message: error.stack }

-- Good: internal log + safe external message
logError("DB_QUERY_FAILED", {
  message: error.message,
  stack: error.stack,
  query: "[REDACTED]"
})

return 500, {
  code: "INTERNAL_ERROR",
  message: "Something went wrong. Please try again later."
}
```

3. **Use a consistent, structured error format.**  
   - Represent errors as structured objects (e.g. `code`, `message`, optional `details`), not raw strings.  
   - Reuse the same error shape across all modules and entrypoints so callers can reliably handle failures.  
   - Example (pseudocode):

```pseudo
type ErrorResponse = record {
  code: string,
  message: string,
  details?: map<string, any>
}

-- All APIs and services return this shape on error
return 400, ErrorResponse(
  code: "VALIDATION_ERROR",
  message: "One or more fields are invalid.",
  details: { fieldErrors: fieldErrors }
)
```

4. **Log all unexpected errors with enough context.**  
   - Always log unhandled or unexpected errors with severity, stack trace (where available), and key context (operation, inputs summary, correlation/request ID).  
   - Exclude or mask sensitive data (passwords, tokens, secrets, PII) from all logs.  
   - Example (pseudocode):

```pseudo
logError("PAYMENT_FAILED", {
  severity: "ERROR",
  code: error.code,
  message: error.message,
  orderId: order.id,
  userId: user.id,
  cardNumber: maskCardNumber(card.number), -- never log raw PAN
  requestId: context.requestId,
  stack: error.stack
})
```

5. **Fail fast and surface errors clearly.**  
   - Do not silently ignore, swallow, or partially hide errors; propagate them to a handler that can respond or stop the operation.  
   - Prefer failing an operation clearly over continuing in a corrupt, partially-completed, or undefined state.  
   - Example (pseudocode):

```pseudo
order = loadOrder(orderId)
if order is null then
  throw ErrorObject(
    code: "ORDER_NOT_FOUND",
    message: "Order does not exist.",
    details: { orderId: orderId }
  )
end if

-- Do not continue with a null or partially loaded order;
-- let the error propagate to the boundary handler.
```