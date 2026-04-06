# Logging - Java

1. **Standardize on the SLF4J API (`org.slf4j.Logger`) for all application logging.**  
   - Depend only on SLF4J from business code and select Logback, Log4j2, or another backend via configuration, not by importing backend-specific loggers directly.

2. **Declare a single class-level logger as `private static final Logger LOGGER = LoggerFactory.getLogger(CurrentClass.class);`.**  
   - Do not create loggers with string literals or inside methods; bind each logger to its declaring class.

3. **Use parameterized logging placeholders and structured arguments instead of string concatenation.**  
   - Prefer `LOGGER.info("Order {} created for user {}", orderId, userId);` (and key/value APIs where available) over building log messages with `+`.

4. **Always pass the exception object when logging failures so the stack trace is captured.**  
   - Use `LOGGER.error("Failed to process order {}", orderId, ex);` and do not log only `ex.getMessage()` or a preformatted stack trace string.

5. **Configure logging levels and appenders via external configuration, not hardcoded in Java code.**  
   - Keep logger setup in `logback.xml`, `log4j2.xml`, or equivalent so deployments can adjust verbosity and outputs without changing Java sources.