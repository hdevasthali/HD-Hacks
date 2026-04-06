# Skill Writing - Content Quality

How to write clear, effective skill content.

## Size and Scope

### Keep Skills Focused

1. **Keep SKILL.md under 50 lines**
   - SKILL.md is the router, not the content
   - Move all detailed rules to reference files

2. **Keep reference files under 200 lines**
   - Split large references into multiple files
   - Each reference should focus on one technology or concern

3. **Single Responsibility**
   - Each skill addresses one topic (error-handling, logging, etc.)
   - Don't combine unrelated concerns in one skill

## Clarity

### Be Clear and Concrete

1. **Write like internal documentation**
   - Avoid vague guidance or ambiguous instructions
   - Use specific, actionable language
   - Define expected outcomes explicitly

2. **Don't leave interpretation to the AI**
   - Be explicit about what to do and what not to do
   - Specify exact patterns, not general principles

3. **Avoid duplication**
   - Don't repeat content across reference files
   - Tech-specific files should only contain additions/overrides
   - Reference default.md for shared concepts

### Good Example

```markdown
## 3. Never Leave a Catch Block Empty

Either handle the exception, wrap and rethrow it, or log it with context and rethrow.

```java
// Bad
try {
    processOrder(order);
} catch (OrderException e) {
    // silent swallow
}

// Good
try {
    processOrder(order);
} catch (OrderException e) {
    logger.error("Failed to process order {}", order.getId(), e);
    throw new ServiceException("Order processing failed", e);
}
```
```

### Bad Example

```markdown
## Error Handling

Make sure to handle errors properly. Don't ignore exceptions.
Use appropriate logging when errors occur.
```

*Too vague. No concrete examples. Leaves interpretation to AI.*

## Provide Examples

### Always Include Code Examples

1. **Show good and bad patterns**
   - Label clearly: `// Good` and `// Bad`
   - Explain why one is preferred

2. **Use realistic code**
   - Examples should look like production code
   - Include context (imports, class structure if needed)

3. **Match the technology**
   - Java examples in `java.md`
   - TypeScript examples in `typescript-effect.md`
   - Use pseudocode only in `default.md`

## Numbering Rules

### Use Consistent Numbering

1. **Number rules sequentially within each file**
   - default.md: Rules 1-5
   - java.md: Rules 6-10 (continuing from default)
   - This shows the additive nature

2. **Mark overrides explicitly**
   - Start with "Override" when replacing a default rule
   - Example: `## Override: Rule 3 - Use Typed Errors`

## Description Field

### Write Effective Descriptions

The SKILL.md description is critical for activation. Include:

1. **What** the skill does (capabilities)
2. **When** to use it (trigger scenarios)

```yaml
# Good
description: Error handling patterns for validation, propagation, and safe failures. Use when throwing exceptions, catching errors, validating inputs, or propagating failures.

# Bad  
description: Handles errors.
```

### Include Trigger Keywords

Add keywords that match how developers describe tasks:

- "throwing exceptions"
- "catching errors"
- "validating inputs"
- "logging errors"
- "error messages"
