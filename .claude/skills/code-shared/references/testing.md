# Testing - Default

Apply these rules to every project, regardless of language or framework. They are written for both humans and AI assistants generating tests.

## Rule 1 – Always Test the Behavior That Matters

1. **Cover critical user and business flows** before minor edge cases.  
   - Focus on what breaks user value: core features, data integrity, security-relevant paths.  
2. **Assert observable behavior, not implementation details.**  
   - Test inputs and outputs, side effects, and externally visible interactions.  
   - Avoid asserting on private internals, specific log messages, or exact line-level implementation.

### Example (Behavior-Focused Test)

```pseudo
test "checkout when paymentSucceeds creates order and charges user" {
  // Arrange
  user   = createUser(withValidPaymentMethod)
  cart   = createCart(withItems: [itemA, itemB])
  price  = totalPrice(cart)

  // Act
  result = checkout(user, cart)

  // Assert (behavior, not internals)
  expect(result.status).toEqual("SUCCESS")
  expect(orderRepository.findByUser(user).total).toEqual(price)
  expect(paymentGateway).toHaveReceivedCharge(user, price)
}
```

## Rule 2 – Make Every Test Independent and Deterministic

1. **Ensure tests do not depend on shared state or execution order.**  
   - Create all required data within the test (or a test factory), and clean up after the test.  
2. **Eliminate randomness, time sensitivity, and external flakiness from tests.**  
   - Fix seeds for random generators, mock or freeze clocks, and stub network, filesystem, and other external calls.  
3. **Guarantee repeatable results.**  
   - A test must either always pass or always fail until the code or the test itself changes.

### Example (Isolated and Deterministic Test)

```pseudo
beforeEach {
  resetDatabase()
  resetMocks()
  setRandomSeed(42)
  freezeTime("2025-01-01T00:00:00Z")
}

test "createUser always assigns predictable id for seed 42" {
  // Arrange
  input = { email: "user@example.com" }

  // Act
  user = createUser(input)

  // Assert
  expect(user.id).toEqual("USER-0001")     // deterministic with seed 42
  expect(user.createdAt).toEqual("2025-01-01T00:00:00Z")
}
```

## Rule 3 – Name Tests to Explain Intent, Not Implementation

1. **Use full-sentence, descriptive test names** that express the scenario and the expected outcome.  
   - Format tests as: “`<subject> <condition> <expected result>`” (for example: `calculateDiscount when userIsPremium applies higherRate`).  
2. **Describe the “why” of the test in the name or a short comment.**  
   - Make it obvious to a future reader (or AI) why the behavior is important.

### Example (Expressive Test Names)

```pseudo
test "calculateDiscount when userIsPremium applies higherRate" { ... }

// Bad: gives no intent
// test "discountWorks" { ... }
```

## Rule 4 – Keep Tests Simple, Focused, and Readable

1. **Follow the Arrange–Act–Assert (AAA) structure in every test.**  
   - Arrange: set up data and dependencies clearly.  
   - Act: perform exactly one primary action.  
   - Assert: verify the outcome with clear, minimal expectations.  
2. **Limit each test to one main behavior.**  
   - If you find yourself asserting many unrelated things, split the test into smaller, focused tests.  
3. **Avoid clever or overly abstract test helpers.**  
   - Prefer straightforward, explicit setup that is easy for both humans and AI to understand and modify.

### Example (AAA-Structured, Focused Test)

```pseudo
test "transferFunds when balanceIsSufficient movesMoneyBetweenAccounts" {
  // Arrange
  source = createAccount(balance: 100)
  target = createAccount(balance: 50)

  // Act
  transferFunds(source, target, amount: 40)

  // Assert
  expect(source.balance).toEqual(60)
  expect(target.balance).toEqual(90)
}
```

## Rule 5 – Treat Tests as First-Class, Maintained Code

1. **Update tests whenever behavior changes intentionally.**  
   - Do not silence or delete failing tests without confirming whether the behavior or the test is wrong.  
2. **Keep test data and fixtures realistic but minimal.**  
   - Include only the fields and conditions needed to exercise the behavior under test.  
3. **Require tests for all non-trivial logic and for every bug fix.**  
   - When a bug is found, first write a failing test that reproduces it, then fix the code, then keep the test to prevent regressions.
    
### Example (Bug-Fix Workflow Test)

```pseudo
// Regression test for BUG-123: negative balances were allowed
test "withdraw when amountExceedsBalance rejectsOperation and preservesBalance" {
  // Arrange
  account = createAccount(balance: 100)

  // Act
  result = withdraw(account, amount: 150)

  // Assert
  expect(result.errorCode).toEqual("INSUFFICIENT_FUNDS")
  expect(account.balance).toEqual(100)
}
```