# Testing - Java

Additional rules for Java. These supplement the default rules.

1. **Use JUnit 5 (`org.junit.jupiter`) as the default test framework for new Java code.**  
   - Only use JUnit 4 or TestNG in legacy modules that already depend on them and cannot yet be migrated.

2. **Use `assertThrows` (or equivalent) to verify exceptions instead of manual `try` / `catch` with `fail()`.**  
   - Example: `assertThrows(InvalidOrderException.class, () -> service.placeOrder(invalidRequest));`.

3. **Eliminate brittle timing in tests by avoiding `Thread.sleep` for synchronization.**  
   - Use `CompletableFuture#join`, `CountDownLatch`, or other synchronization primitives to wait for async work deterministically.

4. **Isolate filesystem use in tests with temporary directories and files.**  
   - Use `java.nio.file.Files.createTempDirectory` / `createTempFile` and ensure temporary resources are deleted or cleaned up after each test.

5. **When using Spring Boot, reserve `@SpringBootTest` for end-to-end tests and prefer narrower slices for most tests.**  
   - Use annotations like `@WebMvcTest`, `@DataJpaTest`, or plain JUnit tests with mocked dependencies to keep the majority of tests fast.