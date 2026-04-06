# Naming Conventions - Java

1. **Name Java packages using all-lowercase, dot-separated segments starting with a reversed domain.**  
   - Example: `com.company.project.order.service`; do not use uppercase letters, underscores, or hyphens in package names.

2. **Name concrete classes as clear, domain-focused nouns and avoid meaningless suffixes.**  
   - Use names like `OrderService`, `UserRepository`, `CsvInvoiceParser`; avoid vague names like `DataManager`, `Helper`, or `Util` unless the class truly is a generic utility.

3. **Name interfaces by capability, without `I` prefixes.**  
   - Write `PaymentGateway`, `Clock`, `EmailSender`; never `IPaymentGateway` or `IEmailSender`.

4. **Follow JavaBean conventions for properties that are serialized or bound.**  
   - Use `getXxx` / `setXxx` / `isXxx` method names so serialization, validation, and binding frameworks can reliably discover properties.

5. **Name JUnit test classes and methods to clearly tie them to the production code they verify.**  
   - Use `<ClassName>Test` or `<ClassName>IT` for test classes, and method names like `methodName_whenCondition_expectResult()`.