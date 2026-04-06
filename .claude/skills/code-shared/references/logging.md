# Logging - Default

Technology-agnostic structured logging rules.

# Logging Best Practices

Implement structured and sensible logging in your applications. Good logging practices are essential for debugging, monitoring, and auditing production systems.

## Use Proper Logging Frameworks

### Don't Use Ad-Hoc Printing
❌ **Avoid**:
```python
print("User logged in")  # No levels, timestamps, or structure
print(f"Error: {error}")  # Goes to stdout, hard to filter
```

✅ **Use logging libraries**:
```python
import logging
logger = logging.getLogger(__name__)

logger.info("User logged in", extra={"user_id": user.id})
logger.error("Authentication failed", exc_info=True)
```

## Log Levels

### Use Appropriate Severity Levels
Understand and use log levels correctly:

- **DEBUG**: Detailed information for diagnosing problems. Disable in production.
- **INFO**: General informational messages about application flow.
- **WARNING**: Potentially harmful situations that don't stop execution.
- **ERROR**: Error events that might still allow the application to continue.
- **CRITICAL/FATAL**: Severe errors causing application shutdown.

## Include Contextual Information

### Essential Context Fields
Always include:
- **Timestamps**: Automatic with most frameworks
- **Request IDs/Correlation IDs**: Track requests across services
- **User IDs**: Identify who triggered the action (when applicable)
- **Resource IDs**: Which entity was affected (order ID, file name, etc.)

### Structured Logging Example

```javascript
const logger = require('winston');

// Good: Structured with context
logger.info('User action completed', {
  user_id: req.user.id,
  action: 'purchase',
  order_id: order.id,
  amount: order.total,
  request_id: req.id,
  duration_ms: Date.now() - startTime
});
```

```java
// Java with SLF4J and structured logging
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import net.logstash.logback.argument.StructuredArguments;

Logger logger = LoggerFactory.getLogger(OrderService.class);

logger.info("Order processed successfully",
    StructuredArguments.keyValue("orderId", order.getId()),
    StructuredArguments.keyValue("userId", user.getId()),
    StructuredArguments.keyValue("amount", order.getTotal()),
    StructuredArguments.keyValue("processingTimeMs", duration));
```

## Never Log Sensitive Data

### Prohibited Information
❌ **Never log**:
- Passwords (even hashed ones in some contexts)
- Credit card numbers
- Social Security Numbers
- Personal Identifiable Information (PII) like full names, addresses
- API keys and secrets
- Session tokens
- Medical records

### Safe Logging Practices

```python
# BAD: Logging sensitive data
logger.info(f"User login: username={username}, password={password}")

# GOOD: Log non-sensitive identifiers only
logger.info("User login attempt", extra={"user_id": user.id})

# BAD: Logging full credit card
logger.info(f"Payment processed: card={credit_card_number}")

# GOOD: Log masked or last 4 digits
logger.info("Payment processed", extra={"card_last4": card_number[-4:]})
```

### Sanitization Helper

```python
def sanitize_for_logging(data):
    """Remove sensitive fields before logging."""
    sensitive_keys = {'password', 'credit_card', 'ssn', 'api_key', 'token'}
    return {
        k: '***REDACTED***' if k in sensitive_keys else v
        for k, v in data.items()
    }

# Usage
logger.info("Request received", extra=sanitize_for_logging(request_data))
```

## Configurable Logging

### Make Logging Configurable
- **Environment-based configuration**: Verbose in dev, concise in prod.
- **Dynamic log level changes**: Adjust without restarting (when possible).
- **Output targets**: Console for dev, files/services for prod.

### Configuration Examples

#### Python
```python
# config/logging.yaml
version: 1
formatters:
  simple:
    format: '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
  json:
    class: pythonjsonlogger.jsonlogger.JsonFormatter
    format: '%(asctime)s %(name)s %(levelname)s %(message)s'

handlers:
  console:
    class: logging.StreamHandler
    formatter: simple
    level: DEBUG
  file:
    class: logging.handlers.RotatingFileHandler
    filename: logs/app.log
    maxBytes: 10485760  # 10MB
    backupCount: 5
    formatter: json
    level: INFO

loggers:
  myapp:
    level: INFO
    handlers: [console, file]
```

#### Node.js with Winston
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.simple()
    }),
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
});

// In development, also log to console with colors
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}
```

## Log Rotation and Management

### Prevent Disk Space Issues
- **Rotate logs automatically**: By size or time interval.
- **Compress old logs**: Save disk space.
- **Retain logs appropriately**: Balance compliance needs with storage costs.

### Log Rotation Configuration

#### Python (using RotatingFileHandler)
```python
import logging
from logging.handlers import RotatingFileHandler

handler = RotatingFileHandler(
    'app.log',
    maxBytes=10 * 1024 * 1024,  # 10 MB
    backupCount=5  # Keep 5 old files
)
```

#### Linux (using logrotate)
```
# /etc/logrotate.d/myapp
/var/log/myapp/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    missingok
    create 0640 appuser appgroup
}
```

## Structured Logging Format

### JSON Format for Production
Use JSON for machine-readable logs that integrate well with log aggregation tools (ELK, Splunk, CloudWatch).

```json
{
  "timestamp": "2025-12-05T10:30:45.123Z",
  "level": "INFO",
  "logger": "OrderService",
  "message": "Order processed successfully",
  "request_id": "req-abc-123",
  "user_id": "user-456",
  "order_id": "order-789",
  "amount": 99.99,
  "duration_ms": 234
}
```

### Human-Readable Format for Development
Use simple formats during development for readability:

```
2025-12-05 10:30:45 INFO OrderService - Order processed successfully [request_id=req-abc-123 user_id=user-456]
```

## Performance Considerations

### Avoid Expensive Operations in Logs
❌ **Don't do heavy computation in log statements**:
```python
# BAD: Expensive operation always executed
logger.debug(f"Data state: {expensive_serialization(large_object)}")
```

✅ **Use lazy evaluation or guards**:
```python
# GOOD: Only execute if DEBUG is enabled
if logger.isEnabledFor(logging.DEBUG):
    logger.debug(f"Data state: {expensive_serialization(large_object)}")

# BETTER: Use lazy formatting
logger.debug("Data state: %s", lambda: expensive_serialization(large_object))
```

### Asynchronous Logging
For high-throughput applications, use async logging to avoid blocking:
- Python: `QueueHandler` with separate thread
- Java: Async appenders in Log4j2/Logback
- Node.js: Pino's default async mode

## What to Log

### Essential Events
✅ **Log these events**:
- Application startup/shutdown
- Authentication attempts (success/failure)
- Authorization failures
- Data modifications (create, update, delete)
- External API calls and responses
- Errors and exceptions
- Performance metrics (slow queries, timeouts)
- Configuration changes

### Examples
```python
# Application lifecycle
logger.info("Application started", extra={"version": app_version, "environment": env})

# Authentication
logger.info("User login successful", extra={"user_id": user.id, "ip": request.ip})
logger.warning("Failed login attempt", extra={"username": username, "ip": request.ip})

# Authorization
logger.warning("Unauthorized access attempt", extra={"user_id": user.id, "resource": resource})

# Data changes
logger.info("Order created", extra={"order_id": order.id, "user_id": user.id})

# External API
logger.info("External API called", extra={"service": "payment_gateway", "duration_ms": duration})

# Errors with stack traces
logger.error("Payment processing failed", exc_info=True, extra={"order_id": order.id})
```

## Logging Checklist

- [ ] Use a proper logging framework (not print/console.log)
- [ ] Log at appropriate levels (DEBUG, INFO, WARNING, ERROR)
- [ ] Include contextual information (timestamps, IDs, durations)
- [ ] Never log sensitive data (passwords, PII, secrets)
- [ ] Configure logging per environment (verbose dev, structured prod)
- [ ] Implement log rotation to manage disk space
- [ ] Use structured/JSON format for production logs
- [ ] Log all authentication and authorization events
- [ ] Include exception details with ERROR logs
- [ ] Make log levels configurable without code changes