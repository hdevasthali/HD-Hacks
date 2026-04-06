# Naming Conventions - Default

# Naming Conventions

Follow consistent naming conventions for clarity across the project. These rules applies regardless of programming language or technology stack.

## General Principles

1. **Use meaningful, descriptive names** that clearly communicate purpose and intent.
2. **Avoid single-letter or overly abbreviated identifiers** (except for well-established conventions like `i` for loop counters in short loops).
3. **Be consistent** within a codebase – if you start with one style, maintain it throughout.
4. **Prioritize readability** over brevity. `calculateUserDiscount` is better than `calcUsrDsc`.

## Naming Styles by Identifier Type

### Classes, Types, and Interfaces
- **Style**: PascalCase (UpperCamelCase)
- **Examples**: `UserAccount`, `PaymentProcessor`, `HttpResponse`, `ConfigurationManager`
- **Why**: Distinguishes type definitions from instances and functions.

### Variables and Functions/Methods
- **Style**: camelCase (lowerCamelCase)
- **Examples**: `userName`, `calculateTotal`, `isValid`, `fetchUserData`
- **Why**: Makes them visually distinct from types while maintaining readability.

### Constants
- **Style**: ALL_CAPS with underscores
- **Examples**: `MAX_RETRY_ATTEMPTS`, `API_BASE_URL`, `DEFAULT_TIMEOUT_MS`
- **Why**: Clearly identifies immutable configuration values at a glance.

## Specific Naming Guidelines

### Boolean Variables and Functions
- **Prefix with `is`, `has`, `can`, `should`** to indicate true/false nature
- **Examples**:
  - Variables: `isActive`, `hasPermission`, `canEdit`
  - Functions: `isValid()`, `hasAccess()`, `shouldRetry()`

### Collections and Arrays
- **Use plural nouns** to indicate multiple items
- **Examples**: `users`, `orderItems`, `errorMessages`, `availableOptions`

### Functions and Methods
- **Use verbs or verb phrases** that describe the action
- **Examples**:
  - `getUser()`, `setConfiguration()`, `calculateTotal()`
  - `validateEmail()`, `parseJsonResponse()`, `formatCurrency()`

### Enums
- **Style**: PascalCase for the enum name, PascalCase for members
- **Examples**: 
  - `OrderStatus { Pending, Processing, Shipped }`
  - `HttpMethod { Get, Post, Put, Delete }`
- **Notes**:
  - If using string values, use UPPER_CASE for the string literals:  
    Example: `enum HttpMethod { Get = 'GET', Post = 'POST' }`
  - Do not prefix enum members with the enum name (e.g., use `Pending` not `OrderStatusPending`).

### Abbreviations and Acronyms
- **Treat acronyms as words in camelCase/PascalCase**
- **Examples**:
  - Good: `HttpClient`, `parseJson`, `apiUrl`
  - Avoid: `HTTPClient`, `parseJSON`, `APIURL` (less readable in camelCase contexts)
- **Exception**: ALL_CAPS constants can keep acronyms: `API_BASE_URL`

## Anti-Patterns to Avoid

❌ **Single-letter names** (except loop counters): `a`, `x`, `temp`  
❌ **Hungarian notation**: `strName`, `intCount`, `boolIsActive` (type systems handle this)  
❌ **Overly abbreviated**: `usrMgr`, `cfgHndlr`, `prcItm`  
❌ **Redundant type suffixes**: `userList` for a variable already typed as `List<User>`  
❌ **Meaningless names**: `data`, `info`, `obj`, `thing`, `manager` (without context)  
❌ **Mixing conventions**: `UserAccount` and `user_profile` in the same codebase