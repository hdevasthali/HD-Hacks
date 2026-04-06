---
name: code-java
description: Java-specific coding patterns for error handling, logging, naming conventions, security, and testing. Use when writing Java code (*.java files).
---

# Java

Java-specific rules that supplement the general coding patterns.

## Override Hierarchy

```
code-shared  <  code-java  <  code-java/references/project.md
(lowest)                      (highest)
```

This skill overrides `code-shared` for Java-specific patterns. Project-level overrides (`project.md`) take highest precedence. Conflicting rules are resolved by the most specific (highest precedence) source.

## Load Rules

1. **Always read the corresponding `code-shared/` reference first** for base rules on the same topic.

2. **Then read the Java-specific reference**:

| Topic | Reference | Purpose |
|-------|-----------|---------|
| Error Handling | [error-handling.md](references/error-handling.md) | Java exception handling patterns |
| Logging | [logging.md](references/logging.md) | SLF4J/Logback patterns |
| Naming Conventions | [naming-conventions.md](references/naming-conventions.md) | Java naming standards |
| Security | [security.md](references/security.md) | Java security practices |
| Testing | [testing.md](references/testing.md) | JUnit 5/Spring Boot test patterns |

Java-specific rules add to and override general rules.
