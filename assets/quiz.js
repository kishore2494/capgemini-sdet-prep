(function () {
  "use strict";

  /* t = topic, q = question (`code` in backticks), code = optional code block,
     c = choices, a = index of the correct choice, e = explanation */
  var QUESTIONS = [
    // ---------------- Java ----------------
    { t: "Java", q: "Which collection keeps insertion order AND rejects duplicates?", c: ["`HashSet`", "`TreeSet`", "`LinkedHashSet`", "`ArrayList`"], a: 2, e: "`LinkedHashSet` is a hash set plus a linked list of entries, so it keeps insertion order. `TreeSet` sorts; `HashSet` has no order; `ArrayList` allows duplicates." },
    { t: "Java", q: "Default initial capacity and load factor of `HashMap`?", c: ["10 and 0.5", "16 and 0.75", "16 and 1.0", "32 and 0.75"], a: 1, e: "16 buckets, load factor 0.75, so it resizes (doubles) when it holds more than 12 entries." },
    { t: "Java", q: "Which map is thread-safe AND allows high concurrency?", c: ["`HashMap`", "`Hashtable`", "`ConcurrentHashMap`", "`LinkedHashMap`"], a: 2, e: "`Hashtable` is thread-safe but locks the whole map for every call. `ConcurrentHashMap` uses fine-grained locking/CAS per bucket." },
    { t: "Java", q: "Which of these is a CHECKED exception?", c: ["`NullPointerException`", "`IOException`", "`ArithmeticException`", "Selenium's `NoSuchElementException`"], a: 1, e: "`IOException` must be caught or declared. The others extend `RuntimeException` (all Selenium exceptions extend `WebDriverException`, which is unchecked)." },
    { t: "Java", q: "Which statement about interfaces and abstract classes is TRUE?", c: ["An interface can have a constructor", "A class can extend several abstract classes", "Since Java 8, interfaces can have `default` methods", "Abstract classes cannot have concrete methods"], a: 2, e: "Java 8 added `default` and `static` methods to interfaces. Interfaces have no constructors; a class extends only one class; abstract classes can have concrete methods." },
    { t: "Java", q: "Which is mutable and NOT synchronized?", c: ["`String`", "`StringBuffer`", "`StringBuilder`", "`String.valueOf()`"], a: 2, e: "`StringBuilder` is mutable and unsynchronized (fast). `StringBuffer` is the synchronized one; `String` is immutable." },
    { t: "Java", q: "When overriding a method, which is NOT allowed?", c: ["A covariant (sub-type) return type", "Making the access more public", "Throwing a broader checked exception", "Adding `@Override`"], a: 2, e: "An overriding method can't throw new or broader checked exceptions than the parent method. The other three are allowed." },
    { t: "Java", q: "Why use `ThreadLocal<WebDriver>` in a framework?", c: ["To cache WebElements", "To give each thread its own driver in parallel runs", "To make WebDriver a singleton", "To speed up page loads"], a: 1, e: "Each TestNG thread gets its own WebDriver, so parallel tests don't drive each other's browser. Call `remove()` in teardown." },
    { t: "Java", q: "When does a `finally` block NOT run?", c: ["When an exception is thrown in try", "When try has a `return`", "When `System.exit()` is called in try", "When catch rethrows"], a: 2, e: "`finally` always runs except when the JVM stops (`System.exit()` or a crash)." },
    { t: "Java", q: "Which defines the natural ordering INSIDE the class itself?", c: ["`Comparator`", "`Comparable`", "`Iterable`", "`Collections.sort`"], a: 1, e: "`Comparable.compareTo` is the class's own natural order. `Comparator` is an external, swappable ordering." },
    { t: "Java", q: "`HashSet` is internally backed by…", c: ["an `ArrayList`", "a `HashMap`", "a `TreeMap`", "a `LinkedList`"], a: 1, e: "Elements are stored as keys of a `HashMap` with a dummy value. That's why `add()` returns false for duplicates." },
    { t: "Java", q: "Java passes arguments…", c: ["by reference for objects", "always by value", "by reference for everything", "it depends on the JVM"], a: 1, e: "Always by value. For objects the value is a copy of the reference: you can mutate the object, but reassigning the parameter doesn't affect the caller." },

    // ---------------- Output ----------------
    { t: "Output", q: "What is printed?", code: "Integer a = 127, b = 127;\nInteger c = 128, d = 128;\nSystem.out.println((a == b) + \" \" + (c == d));", c: ["true true", "true false", "false false", "false true"], a: 1, e: "Integers from -128 to 127 are cached, so `a` and `b` are the same object. 128 creates two different objects, so `==` is false. Use `equals()`." },
    { t: "Output", q: "What is printed?", code: "System.out.println(1 + 2 + \"3\" + 4 + 5);", c: ["15", "3345", "12345", "339"], a: 1, e: "Left to right: 1+2 = 3 (numbers), then \"3\"+\"3\" = \"33\", then \"334\", then \"3345\". Once a String appears, + means concatenation." },
    { t: "Output", q: "What is printed?", code: "String s = \"abc\";\ns.toUpperCase();\nSystem.out.println(s);", c: ["ABC", "abc", "Compile error", "null"], a: 1, e: "Strings are immutable. `toUpperCase()` returns a new String, which is discarded here." },
    { t: "Output", q: "What is printed?", code: "int i = 5;\ni = i++ + ++i;\nSystem.out.println(i);", c: ["10", "11", "12", "13"], a: 2, e: "`i++` gives 5 (then i is 6); `++i` makes i 7 and gives 7. 5 + 7 = 12." },
    { t: "Output", q: "What is printed?", code: "String s1 = \"Java\";\nString s2 = new String(\"Java\");\nSystem.out.println(s1 == s2);\nSystem.out.println(s1.equals(s2));", c: ["true / true", "false / true", "true / false", "false / false"], a: 1, e: "`new String` creates a separate object, so `==` (reference) is false; `equals` (content) is true." },
    { t: "Output", q: "What is printed?", code: "static int f() {\n    try { return 1; }\n    finally { System.out.print(\"F \"); }\n}\n// in main:\nSystem.out.println(f());", c: ["1", "F 1", "1 F", "Compile error"], a: 1, e: "The return value 1 is computed, `finally` runs and prints \"F \", then println prints 1." },
    { t: "Output", q: "What is printed?", code: "System.out.println(10 / 4 + \" \" + 10 / 4.0);", c: ["2 2.5", "2.5 2.5", "2 2", "3 2.5"], a: 0, e: "int / int is integer division (2). With a double operand the result is 2.5." },
    { t: "Output", q: "What happens?", code: "List<Integer> list = new ArrayList<>(List.of(1, 2, 3));\nfor (Integer n : list) {\n    if (n == 1) list.remove(n);\n}", c: ["list becomes [2, 3]", "ConcurrentModificationException", "Compile error", "Infinite loop"], a: 1, e: "Structurally modifying an ArrayList while iterating with for-each makes the fail-fast iterator throw. Use `removeIf` or `iterator.remove()`." },
    { t: "Output", q: "What is printed?", code: "char c = 'A';\nc += 2;\nSystem.out.println(c);", c: ["C", "67", "A2", "Compile error"], a: 0, e: "Compound assignment casts back to char automatically: 'A' (65) + 2 = 67 = 'C'. (`c = c + 2;` would NOT compile.)" },
    { t: "Output", q: "What is printed?", code: "System.out.println('a' + 'b');", c: ["ab", "195", "a+b", "Compile error"], a: 1, e: "Two chars added are promoted to int: 97 + 98 = 195. Use `\"\" + 'a' + 'b'` for \"ab\"." },

    // ---------------- Playwright ----------------
    { t: "Playwright", q: "Default timeout of a web-first assertion like `await expect(locator).toBeVisible()`?", c: ["1 second", "5 seconds", "30 seconds", "No timeout"], a: 1, e: "`expect` retries for 5 s by default (configurable with `expect.timeout`)." },
    { t: "Playwright", q: "Default timeout for a whole test?", c: ["5 s", "30 s", "60 s", "Unlimited"], a: 1, e: "30 seconds, including hooks and fixtures. Change it with `timeout`, `test.setTimeout()` or `test.slow()` (×3)." },
    { t: "Playwright", q: "Which locator does Playwright recommend first?", c: ["`page.locator('xpath=…')`", "`page.getByRole()`", "`page.$()`", "A CSS class selector"], a: 1, e: "User-facing locators first: `getByRole`, then `getByLabel`, text, then `getByTestId`. CSS/XPath are a last resort." },
    { t: "Playwright", q: "A locator matches 3 elements and you call `click()`. What happens?", c: ["Clicks the first", "Clicks all three", "Throws a strict mode violation", "Clicks a random one"], a: 2, e: "Locators are strict for actions: they must match exactly one element. Narrow it with `filter`, chaining, or a better locator." },
    { t: "Playwright", q: "What does `await expect(page.getByText('Saved')).toBeVisible()` do?", c: ["Checks once", "Retries until visible or timeout", "Always waits a fixed 5 s", "Reloads the page until visible"], a: 1, e: "Web-first assertions poll until the condition is met or the expect timeout expires." },
    { t: "Playwright", q: "By default, each test gets a new…", c: ["browser process", "BrowserContext", "OS process", "Docker container"], a: 1, e: "Browsers are reused per worker, but every test gets a fresh, isolated BrowserContext (cookies, storage), which is cheap and fast." },
    { t: "Playwright", q: "Which setting lets tests INSIDE one file run in parallel?", c: ["`workers: 1`", "`fullyParallel: true`", "`retries: 2`", "`mode: 'serial'`"], a: 1, e: "By default files run in parallel but tests within a file run in order. `fullyParallel` (or describe mode 'parallel') spreads individual tests." },
    { t: "Playwright", q: "Best way to log in once and reuse the session in all tests?", c: ["`storageState` saved by a setup project", "`page.pause()`", "`test.slow()`", "codegen"], a: 0, e: "A setup project logs in and saves cookies/localStorage with `storageState`; other projects load it and start logged in." },
    { t: "Playwright", q: "How do you mock an API response for the UI?", c: ["`page.route()` + `route.fulfill()`", "`page.evaluate()`", "`request.get()`", "`expect.poll()`"], a: 0, e: "`page.route` intercepts matching requests; `fulfill` returns your status/body, `abort` blocks, `fetch` lets you modify a real response." },
    { t: "Playwright", q: "`test.beforeAll` runs…", c: ["once for the entire run", "once per worker", "before every test", "only in CI"], a: 1, e: "Per worker. With several workers (or after a failure restarts a worker) it runs multiple times. Use a setup project for once-per-run work." },
    { t: "Playwright", q: "A good trace setting for CI?", c: ["`trace: 'off'`", "`trace: 'on'` for every test", "`trace: 'on-first-retry'`", "`screenshot: 'on'`"], a: 2, e: "`on-first-retry` (or `retain-on-failure`) records traces when they're useful without slowing every passing test." },
    { t: "Playwright", q: "How do you split a suite across 4 CI machines?", c: ["`--workers=4`", "`--shard=1/4` … `--shard=4/4`", "`--repeat-each=4`", "`--project=4`"], a: 1, e: "Sharding splits tests across machines; workers parallelise within one machine. Merge blob reports with `merge-reports`." },
    { t: "Playwright", q: "If you don't handle an `alert()`/`confirm()` dialog, Playwright…", c: ["accepts it", "dismisses it", "blocks forever", "throws an error"], a: 1, e: "Dialogs are auto-dismissed unless you register a `page.on('dialog')` handler before triggering them." },
    { t: "Playwright", q: "Which is TRUE about Playwright for Java?", c: ["It has its own runner with fixtures", "You use TestNG or JUnit as the runner", "It can't run Chromium", "It doesn't auto-wait"], a: 1, e: "The Java binding has the same engine and auto-waiting, but no built-in runner, fixtures, sharding or HTML report." },
    { t: "Playwright", q: "A test failed, then passed on retry. Playwright reports it as…", c: ["passed", "failed", "flaky", "skipped"], a: 2, e: "It's marked flaky, so instability stays visible instead of hiding as a pass." },
    { t: "Playwright", q: "Which command re-runs only the tests that failed last time?", c: ["`--last-failed`", "`--retry-failed`", "`--only-failed`", "`--rerun`"], a: 0, e: "`npx playwright test --last-failed`." },

    // ---------------- Selenium ----------------
    { t: "Selenium", q: "Selenium 4 talks to browser drivers using…", c: ["JSON Wire Protocol", "the W3C WebDriver protocol", "CDP only", "Selenium RC"], a: 1, e: "Selenium 4 is fully W3C WebDriver compliant; the JSON Wire Protocol was retired. CDP/BiDi are extras." },
    { t: "Selenium", q: "Which wait applies globally to every `findElement`?", c: ["Explicit", "Fluent", "Implicit", "`Thread.sleep`"], a: 2, e: "Implicit wait is set once on the driver and only waits for presence. Don't mix it with explicit waits." },
    { t: "Selenium", q: "You find an element, the page re-renders, then you click it. Which exception?", c: ["NoSuchElementException", "StaleElementReferenceException", "TimeoutException", "ElementClickInterceptedException"], a: 1, e: "The reference points to a DOM node that no longer exists. Find the element again after the refresh." },
    { t: "Selenium", q: "A loading overlay covers the button you click. Which exception?", c: ["ElementNotInteractableException", "ElementClickInterceptedException", "InvalidSelectorException", "NoSuchFrameException"], a: 1, e: "Another element would receive the click. Wait for the overlay to become invisible, then click." },
    { t: "Selenium", q: "`driver.close()` vs `driver.quit()`?", c: ["close ends the session", "quit closes only the current window", "close closes the current window; quit ends the session", "They are the same"], a: 2, e: "Always `quit()` in teardown so the driver process and all windows are closed." },
    { t: "Selenium", q: "`findElements()` with no matches returns…", c: ["null", "throws NoSuchElementException", "an empty list", "Optional.empty()"], a: 2, e: "An empty `List`, after waiting the implicit timeout. `findElement` (singular) throws." },
    { t: "Selenium", q: "What does Selenium Manager (4.6+) do?", c: ["Manages TestNG suites", "Downloads matching browser drivers automatically", "Replaces Selenium Grid", "Records tests"], a: 1, e: "It resolves and downloads the right driver (and browser if needed), so WebDriverManager or system properties aren't required." },
    { t: "Selenium", q: "Selenoid runs each browser session…", c: ["in one shared browser", "in a fresh Docker container", "only on the developer's laptop", "in a VM snapshot"], a: 1, e: "Each session gets a clean container that is removed afterwards. It supports VNC live view and video recording." },
    { t: "Selenium", q: "Which class handles a native `<select>` dropdown?", c: ["`Actions`", "`Select`", "`JavascriptExecutor`", "`Alert`"], a: 1, e: "`new Select(element).selectByVisibleText/Value/Index`. Custom div-based dropdowns need clicks instead." },
    { t: "Selenium", q: "How do you usually upload a file in Selenium?", c: ["Click Browse and use Robot", "`sendKeys(absolutePath)` on `input[type=file]`", "Use a JavaScript alert", "It's impossible"], a: 1, e: "Send the file path to the file input. On a remote grid, set a `LocalFileDetector`." },

    // ---------------- TestNG ----------------
    { t: "TestNG", q: "Which order is correct?", c: ["BeforeMethod → BeforeClass → BeforeTest", "BeforeSuite → BeforeTest → BeforeClass → BeforeMethod", "BeforeTest → BeforeSuite → BeforeClass → BeforeMethod", "BeforeClass → BeforeSuite → BeforeTest → BeforeMethod"], a: 1, e: "Suite → Test → Class → (Groups) → Method → @Test, then the After* hooks in reverse." },
    { t: "TestNG", q: "`@BeforeTest` runs before…", c: ["each @Test method", "each `<test>` tag in testng.xml", "each class", "the whole suite"], a: 1, e: "A classic trap: per-method setup is `@BeforeMethod`." },
    { t: "TestNG", q: "Default `priority`, and which runs first?", c: ["1; higher first", "0; lower first", "0; higher first", "none; random"], a: 1, e: "Default 0, lower numbers run first, negatives allowed; ties run alphabetically by method name." },
    { t: "TestNG", q: "What if you forget `softAssert.assertAll()`?", c: ["The test fails", "Failures are silently ignored", "Compile error", "Only the first failure is reported"], a: 1, e: "Soft assertions only report when `assertAll()` is called; without it the test passes even with failures." },
    { t: "TestNG", q: "If a method listed in `dependsOnMethods` fails, the dependent test is…", c: ["failed", "skipped", "run anyway", "retried"], a: 1, e: "Skipped, unless `alwaysRun = true`." },
    { t: "TestNG", q: "Which interface retries failed tests?", c: ["`ITestListener`", "`IRetryAnalyzer`", "`IReporter`", "`ISuiteListener`"], a: 1, e: "`IRetryAnalyzer.retry()` returns true to re-run. Apply it globally with an `IAnnotationTransformer`." },
    { t: "TestNG", q: "A `@DataProvider` method returns…", c: ["`String[]`", "`Object[][]`", "`List<String>`", "`Map`"], a: 1, e: "`Object[][]` (or `Iterator<Object[]>`). Each row becomes one test invocation." },

    // ---------------- XPath & CSS ----------------
    { t: "XPath & CSS", q: "Which XPath selects the input right after the label \"Email\" (same parent)?", c: ["`//label[text()='Email']/parent::input`", "`//label[text()='Email']/following-sibling::input`", "`//input/preceding::label`", "`//label[@for]/child::input`"], a: 1, e: "`following-sibling::` moves to later siblings under the same parent." },
    { t: "XPath & CSS", q: "`//div//a[2]` vs `(//div//a)[2]`?", c: ["Same thing", "First = every a that is the 2nd a under its parent (can match many); second = the 2nd match overall", "The first is invalid", "The second is invalid"], a: 1, e: "Brackets apply the index to the whole result set. Without them the index applies per parent." },
    { t: "XPath & CSS", q: "For `<button><span>Login</span></button>`, which XPath finds the button?", c: ["`//button[text()='Login']`", "`//button[normalize-space()='Login']`", "`//button[@text='Login']`", "`//span[@value='Login']`"], a: 1, e: "`text()` only checks the button's own text node (empty here). `normalize-space()` uses the full string value including descendants." },
    { t: "XPath & CSS", q: "CSS for an input whose id STARTS with \"user_\"?", c: ["`input[id$='user_']`", "`input[id^='user_']`", "`input[id~='user_']`", "`#user_*`"], a: 1, e: "`^=` starts with, `$=` ends with, `*=` contains." },
    { t: "XPath & CSS", q: "What can XPath do that classic CSS selectors cannot?", c: ["Select by id", "Match by visible text", "Select by class", "Select by attribute"], a: 1, e: "XPath can match text and walk up the tree (ancestor/parent). CSS can't match text (only modern `:has()` gives limited upward selection)." },
    { t: "XPath & CSS", q: "Which axis goes up ANY number of levels?", c: ["`parent::`", "`ancestor::`", "`preceding::`", "`descendant::`"], a: 1, e: "`parent::` is one level; `ancestor::` is any level up, e.g. `//span[text()='Delete']/ancestor::tr`." },

    // ---------------- API ----------------
    { t: "API", q: "401 vs 403?", c: ["401 = not authenticated; 403 = authenticated but not allowed", "401 = not allowed; 403 = not authenticated", "They mean the same", "403 = not found"], a: 0, e: "401: no or invalid credentials. 403: we know who you are, but you lack permission." },
    { t: "API", q: "Which method is NOT idempotent?", c: ["GET", "PUT", "DELETE", "POST"], a: 3, e: "Repeating a POST typically creates another resource. GET, PUT and DELETE leave the same end state." },
    { t: "API", q: "PATCH is used to…", c: ["replace the whole resource", "partially update a resource", "delete a resource", "read headers only"], a: 1, e: "PUT replaces; PATCH changes only the fields you send." },
    { t: "API", q: "A GraphQL query with a resolver error usually returns HTTP…", c: ["500", "400", "200 with an `errors` array", "404"], a: 2, e: "So asserting only the status code is useless in GraphQL. Always check that `errors` is absent and `data` is present." },
    { t: "API", q: "Status code for a successful resource creation?", c: ["200", "201", "204", "202"], a: 1, e: "201 Created, often with a `Location` header. 204 = success with no body; 202 = accepted for async processing." },
    { t: "API", q: "In REST Assured, which part holds the assertions?", c: ["`given()`", "`when()`", "`then()`", "`extract()`"], a: 2, e: "given = request setup, when = HTTP call, then = validations, extract = pull values out." },
    { t: "API", q: "Contract testing (e.g. Pact) mainly catches…", c: ["UI layout bugs", "breaking API changes between consumer and provider", "performance regressions", "security vulnerabilities"], a: 1, e: "The consumer's expectations are verified in the provider's pipeline, without a full integrated environment." },
    { t: "API", q: "Which OAuth 2.0 grant is typical for service-to-service test automation?", c: ["Authorization code", "Implicit", "Client credentials", "Device code"], a: 2, e: "Client credentials: the client id and secret get a token directly; no user interaction." },
    { t: "API", q: "The `Content-Type` request header describes…", c: ["the format you want back", "the format of the body you're sending", "the auth type", "the cache policy"], a: 1, e: "`Accept` is the format you want back. Wrong Content-Type often gives 415." },

    // ---------------- TypeScript ----------------
    { t: "TypeScript", q: "What is the output order?", code: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');", c: ["1 2 3 4", "1 4 3 2", "1 4 2 3", "1 3 4 2"], a: 1, e: "Sync code first (1, 4), then microtasks (promise: 3), then macrotasks (timer: 2)." },
    { t: "TypeScript", q: "`[10, 9, 1, 100].sort()` returns…", c: ["[1, 9, 10, 100]", "[1, 10, 100, 9]", "[100, 10, 9, 1]", "an error"], a: 1, e: "Default sort compares as strings. Use `.sort((a, b) => a - b)` for numbers." },
    { t: "TypeScript", q: "`0 ?? 5` and `0 || 5` evaluate to…", c: ["0 and 5", "5 and 5", "0 and 0", "5 and 0"], a: 0, e: "`??` only falls back for null/undefined; `||` falls back for any falsy value, including 0." },
    { t: "TypeScript", q: "What's wrong with `items.forEach(async i => await page.fill('#q', i))`?", c: ["Nothing", "forEach doesn't wait for async callbacks", "fill can't take a variable", "Syntax error"], a: 1, e: "All callbacks start at once and the test continues without waiting. Use `for...of` with `await`." },
    { t: "TypeScript", q: "Safe alternative to `any` for data whose type you don't know yet?", c: ["`never`", "`unknown`", "`object`", "`void`"], a: 1, e: "`unknown` forces you to narrow (check) the type before using it." },
    { t: "TypeScript", q: "You forget `await` before `expect(locator).toBeVisible()`. Result?", c: ["The test always fails", "The assertion may never be checked, so the test can pass falsely", "Compile error always", "It's fine"], a: 1, e: "The promise floats. Use the ESLint rules `no-floating-promises` / eslint-plugin-playwright to catch it." },
    { t: "TypeScript", q: "`for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));` prints…", c: ["3 3 3", "0 1 2", "undefined ×3", "an error"], a: 1, e: "`let` creates a new binding per iteration. With `var` you'd get 3 3 3." },

    // ---------------- CI/CD & Tools ----------------
    { t: "CI/CD & Tools", q: "`npm ci` vs `npm install`?", c: ["ci updates the lockfile", "ci installs exact lockfile versions from a clean state, for CI", "They're identical", "ci skips devDependencies"], a: 1, e: "`npm ci` is reproducible and fails if package.json and the lockfile disagree." },
    { t: "CI/CD & Tools", q: "Correct Maven phase order?", c: ["compile → test → package → install", "test → compile → package → install", "package → test → install → compile", "install → compile → test → package"], a: 0, e: "validate → compile → test → package → verify → install → deploy." },
    { t: "CI/CD & Tools", q: "Safe way to undo a commit already pushed to a shared branch?", c: ["`git reset --hard`", "`git revert`", "`git rebase -i`", "Delete the branch"], a: 1, e: "Revert adds a new commit that undoes the change, without rewriting shared history." },
    { t: "CI/CD & Tools", q: "A SonarQube quality gate is…", c: ["a firewall rule", "pass/fail conditions on code-quality metrics", "a Jenkins retry plugin", "a Git hook"], a: 1, e: "For example: coverage on new code ≥ 80%, no new critical issues. The pipeline fails if the gate fails." },
    { t: "CI/CD & Tools", q: "ReportPortal's Auto-Analysis…", c: ["fixes failing tests", "uses ML to classify failures based on past triage", "generates test cases", "runs tests in parallel"], a: 1, e: "It suggests Product Bug / Automation Bug / System Issue by matching logs of previously triaged failures." },
    { t: "CI/CD & Tools", q: "Docker image vs container?", c: ["Same thing", "Image = template; container = running instance", "Container = template; image = running instance", "Image = a VM"], a: 1, e: "Images are read-only layered templates; containers are running instances of them." },
    { t: "CI/CD & Tools", q: "Which Jenkins declarative pipeline section always runs at the end (publish reports)?", c: ["`stages`", "`post { always { … } }`", "`triggers`", "`options`"], a: 1, e: "`post` has `always`, `success`, `failure`, `unstable` blocks." },
    { t: "CI/CD & Tools", q: "In GitHub Actions, a `matrix` is used to…", c: ["store secrets", "fan out the same job with different parameters (e.g. shards)", "cache npm", "define triggers"], a: 1, e: "For example `shardIndex: [1, 2, 3, 4]` runs four parallel jobs." },
    { t: "CI/CD & Tools", q: "Which Cucumber feature runs the same scenario once per data row?", c: ["Background", "Scenario Outline with Examples", "Hooks", "Tags"], a: 1, e: "Background runs before each scenario; hooks are code; tags filter." }
  ];

  /* ---------- helpers ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return "q" + (h >>> 0).toString(36); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function fmt(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; }

  QUESTIONS.forEach(function (q) { q.id = hash(q.t + "|" + q.q + "|" + (q.code || "")); });
  var TOPICS = [];
  QUESTIONS.forEach(function (q) { if (TOPICS.indexOf(q.t) === -1) TOPICS.push(q.t); });

  var root = document.getElementById("quiz-app");
  if (!root) return;

  var wrong = store.get("prep-quiz-wrong", {});
  var best = store.get("prep-quiz-best", {});
  var state = null;

  function start(mode) {
    var pool;
    if (mode === "Mixed") pool = shuffle(QUESTIONS).slice(0, 20);
    else if (mode === "Mistakes") pool = shuffle(QUESTIONS.filter(function (q) { return wrong[q.id]; }));
    else pool = shuffle(QUESTIONS.filter(function (q) { return q.t === mode; }));
    state = {
      mode: mode,
      list: pool.map(function (q) {
        var order = shuffle(q.c.map(function (_, i) { return i; }));
        return { q: q, order: order };
      }),
      idx: 0, picked: null, results: []
    };
    render();
  }

  function header() {
    var head = el("div", "quiz-head");
    var topics = el("div", "quiz-topics");
    var modes = ["Mixed"].concat(TOPICS).concat(["Mistakes"]);
    modes.forEach(function (m) {
      var n = m === "Mixed" ? 20 : m === "Mistakes" ? Object.keys(wrong).length : QUESTIONS.filter(function (q) { return q.t === m; }).length;
      var label = m === "Mixed" ? "Mixed round" : m === "Mistakes" ? "My mistakes" : m;
      var b = el("button", state && state.mode === m ? "on" : "", esc(label) + " <small>" + n + "</small>");
      b.type = "button";
      if (m === "Mistakes" && n === 0) b.disabled = true;
      b.addEventListener("click", function () { start(m); });
      topics.appendChild(b);
    });
    head.appendChild(topics);
    if (state) {
      var correct = state.results.filter(Boolean).length;
      var stats = el("div", "quiz-stats");
      var left = el("span", "", "Question <b>" + Math.min(state.idx + 1, state.list.length) + "</b> of " + state.list.length + " · score <b>" + correct + "</b>");
      var b = best[state.mode];
      var right = el("span", "", b !== undefined ? "Best in this mode: <b>" + b + "%</b>" : "No previous score in this mode");
      stats.appendChild(left); stats.appendChild(right);
      head.appendChild(stats);
      var bar = el("div", "bar"); var fill = document.createElement("i");
      fill.style.width = (state.list.length ? (state.idx / state.list.length) * 100 : 0) + "%";
      fill.style.background = "var(--accent)";
      bar.appendChild(fill); head.appendChild(bar);
    }
    return head;
  }

  function render() {
    root.innerHTML = "";
    root.appendChild(header());
    var body = el("div", "quiz-body");
    root.appendChild(body);

    if (!state) {
      body.innerHTML = "<p><b>" + QUESTIONS.length + " questions</b> in " + TOPICS.length + " topics. Choose a topic above, or start a mixed round of 20.</p>";
      var go = el("button", "btn", "Start mixed round"); go.type = "button";
      go.addEventListener("click", function () { start("Mixed"); });
      body.appendChild(go);
      return;
    }
    if (!state.list.length) { body.innerHTML = "<p>No questions here yet.</p>"; return; }
    if (state.idx >= state.list.length) { renderResult(body); return; }

    var item = state.list[state.idx], q = item.q;
    var tag = el("div", "", '<span class="t jd1">' + esc(q.t) + "</span>");
    tag.style.marginBottom = "10px";
    body.appendChild(tag);
    var qText = el("div", "quiz-q", fmt(q.q));
    body.appendChild(qText);
    if (q.code) {
      var pre = el("pre", "code"); pre.style.paddingTop = "14px";
      var code = el("code", q.t === "TypeScript" ? "language-typescript" : "language-java");
      code.textContent = q.code;
      pre.appendChild(code); qText.appendChild(pre);
      if (window.Prism && window.Prism.highlightElement) { try { window.Prism.highlightElement(code); } catch (e) { /* ignore */ } }
    }
    var opts = el("div", "quiz-opts");
    item.order.forEach(function (ci, k) {
      var b = el("button", "quiz-opt", '<span class="k">' + (k + 1) + "</span><span>" + fmt(q.c[ci]) + "</span>");
      b.type = "button";
      b.setAttribute("data-ci", ci);
      b.addEventListener("click", function () { answer(ci); });
      opts.appendChild(b);
    });
    body.appendChild(opts);
    var exp = el("div", "quiz-exp"); body.appendChild(exp);
    var nav = el("div", "quiz-nav");
    var quit = el("button", "btn ghost", "End round"); quit.type = "button";
    quit.addEventListener("click", function () { state.list = state.list.slice(0, state.results.length); state.idx = state.list.length; render(); });
    var next = el("button", "btn", state.idx === state.list.length - 1 ? "See result" : "Next →"); next.type = "button";
    next.disabled = true; next.className = "btn quiz-next";
    next.addEventListener("click", function () { state.idx++; state.picked = null; render(); scrollIntoQuiz(); });
    nav.appendChild(quit); nav.appendChild(next);
    body.appendChild(nav);
  }

  function answer(ci) {
    if (state.picked !== null) return;
    var item = state.list[state.idx], q = item.q;
    state.picked = ci;
    var ok = ci === q.a;
    state.results.push(ok);
    if (ok) delete wrong[q.id]; else wrong[q.id] = 1;
    store.set("prep-quiz-wrong", wrong);
    Array.prototype.forEach.call(root.querySelectorAll(".quiz-opt"), function (b) {
      var bci = Number(b.getAttribute("data-ci"));
      b.disabled = true;
      if (bci === q.a) b.classList.add("right");
      else if (bci === ci) b.classList.add("wrong");
    });
    var exp = root.querySelector(".quiz-exp");
    exp.innerHTML = "<b>" + (ok ? "✓ Correct" : "✗ Not quite") + "</b>" + fmt(q.e);
    exp.classList.add("show");
    var next = root.querySelector(".quiz-next"); next.disabled = false; next.focus({ preventScroll: true });
    var stats = root.querySelector(".quiz-stats span b:nth-of-type(2)");
    if (stats) stats.textContent = state.results.filter(Boolean).length;
  }

  function renderResult(body) {
    var total = state.results.length;
    var correct = state.results.filter(Boolean).length;
    var pct = total ? Math.round((correct / total) * 100) : 0;
    if (total && (best[state.mode] === undefined || pct > best[state.mode])) { best[state.mode] = pct; store.set("prep-quiz-best", best); }
    var verdict = pct >= 85 ? "Interview-ready on this set. Keep it warm with one more round tomorrow."
      : pct >= 70 ? "Good. Read the explanations for the misses, then retry your mistakes."
      : "Go back to the matching sections, then retry. Aim for 80%+.";
    var res = el("div", "quiz-result");
    res.innerHTML = '<div class="eyebrow">Round complete</div><div class="big">' + pct + '%</div><div class="verdict">' + correct + " of " + total + " correct. " + esc(verdict) + "</div>";
    body.appendChild(res);

    var byTopic = {};
    state.list.slice(0, total).forEach(function (it, i) {
      var t = it.q.t; byTopic[t] = byTopic[t] || { ok: 0, n: 0 };
      byTopic[t].n++; if (state.results[i]) byTopic[t].ok++;
    });
    var bd = el("div", "breakdown");
    Object.keys(byTopic).forEach(function (t) {
      var r = byTopic[t], p = Math.round((r.ok / r.n) * 100);
      var row = el("div", "row");
      row.innerHTML = "<span>" + esc(t) + '</span><div class="bar"><i style="width:' + p + "%;background:" + (p >= 80 ? "var(--good)" : p >= 60 ? "var(--warn)" : "var(--bad)") + '"></i></div><b>' + r.ok + "/" + r.n + "</b>";
      bd.appendChild(row);
    });
    body.appendChild(bd);

    var missed = state.list.slice(0, total).filter(function (_, i) { return !state.results[i]; });
    if (missed.length) {
      var h = el("h4", "", "Review your misses"); body.appendChild(h);
      missed.forEach(function (it) {
        var r = el("div", "review-item");
        r.innerHTML = "<div>" + fmt(it.q.q) + (it.q.code ? '<pre class="code" style="padding-top:14px"><code>' + esc(it.q.code) + "</code></pre>" : "") + '</div><div class="ans">Answer: ' + fmt(it.q.c[it.q.a]) + '</div><div style="color:var(--ink-2)">' + fmt(it.q.e) + "</div>";
        body.appendChild(r);
      });
    }
    var nav = el("div", "quiz-nav");
    var again = el("button", "btn", "New round (same mode)"); again.type = "button";
    again.addEventListener("click", function () { start(state.mode); });
    var mist = el("button", "btn ghost", "Retry my mistakes (" + Object.keys(wrong).length + ")"); mist.type = "button";
    mist.disabled = Object.keys(wrong).length === 0;
    mist.addEventListener("click", function () { start("Mistakes"); });
    nav.appendChild(mist); nav.appendChild(again);
    body.appendChild(nav);
  }

  function scrollIntoQuiz() {
    var r = root.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.5) root.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.addEventListener("keydown", function (e) {
    if (!state || state.idx >= state.list.length) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    var r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;           // quiz not on screen
    if (/^[1-4]$/.test(e.key) && state.picked === null) {
      var btn = root.querySelectorAll(".quiz-opt")[Number(e.key) - 1];
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (e.key === "Enter" && state.picked !== null) {
      var n = root.querySelector(".quiz-next"); if (n) { e.preventDefault(); n.click(); }
    }
  });

  render();
})();
