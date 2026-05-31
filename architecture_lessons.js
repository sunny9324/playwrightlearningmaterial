/* ============================================================
   SUPERMARKET AUTOMATION ARCHITECTURES — Curriculum Database
   decoupled from the Playwright Portal | 100% Complete
   ============================================================ */

const ARCH_LESSONS_DATA = [

  // ================================================================
  //  LESSON 1 — Playwright Architecture
  // ================================================================
  {
    id: 1,
    title: "Playwright Architecture",
    subtitle: "Master OS Worker Isolation, Browser Contexts, and the CDP Event Loop",
    category: "Playwright",
    icon: "\u{1F3C5}",
    objectives: [
      "Deconstruct Playwright's Node.js runner process and isolated OS worker execution boundaries",
      "Understand the memory footprint and session isolation mechanics of Browser Contexts",
      "Analyze the Chrome DevTools Protocol (CDP) bi-directional websocket communication flow",
      "Deconstruct Playwright's auto-waiting event loop and target synchronizations",
      "Evaluate composed custom fixtures and dependency injections"
    ],
    estimatedTime: "50 min",

    sections: [
      {
        id: "l1-s1",
        title: "OS Worker Process Isolation Architecture",
        content: `<p>In modern web automation, parallel scale is often limited by process and thread bottlenecks. Traditional runners execute test cases in separate threads inside a single system process, which is highly prone to memory leaks and thread collisions. Playwright resolves this by running tests in isolated <strong>OS-level Worker Processes</strong>.</p>

<div class="architecture-flowchart">
  <svg width="600" height="240" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="220" rx="12" fill="#111827" stroke="#374151" stroke-width="2"/>
    <text x="30" y="35" fill="#F3F4F6" font-family="monospace" font-size="14" font-weight="bold">PLAYWRIGHT SYSTEM RUNNER PROCESS (Node.js)</text>
    
    <!-- Worker 1 -->
    <rect x="30" y="60" width="240" height="140" rx="8" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="45" y="85" fill="#818CF8" font-family="monospace" font-size="12" font-weight="bold">Worker OS Process #1 (PID: 1042)</text>
    <rect x="45" y="105" width="210" height="35" rx="4" fill="#374151"/>
    <text x="55" y="127" fill="#E5E7EB" font-family="monospace" font-size="11">Browser Instance (Chromium)</text>
    <circle cx="55" cy="165" r="10" fill="#10B981"/>
    <text x="75" y="169" fill="#9CA3AF" font-family="sans-serif" font-size="11">Context A (Coles Cart)</text>
    
    <!-- Worker 2 -->
    <rect x="330" y="60" width="240" height="140" rx="8" fill="#1F2937" stroke="#A78BFA" stroke-width="2"/>
    <text x="345" y="85" fill="#A78BFA" font-family="monospace" font-size="12" font-weight="bold">Worker OS Process #2 (PID: 1043)</text>
    <rect x="345" y="105" width="210" height="35" rx="4" fill="#374151"/>
    <text x="355" y="127" fill="#E5E7EB" font-family="monospace" font-size="11">Browser Instance (WebKit)</text>
    <circle cx="355" cy="165" r="10" fill="#10B981"/>
    <text x="375" y="169" fill="#9CA3AF" font-family="sans-serif" font-size="11">Context B (Woolies Search)</text>
  </svg>
  <div class="diagram-note">Figure 1.1: Playwright OS-level Worker process boundaries providing absolute memory and runtime isolation.</div>
</div>

<h4>Key Architectural Properties</h4>
<ul>
  <li><strong>Worker Isolation:</strong> Each worker is a distinct Node.js process spawned dynamically. They share absolutely no memory space.</li>
  <li><strong>Browser Decoupling:</strong> Each worker process launches its own dedicated browser engine.</li>
  <li><strong>Resilient Recovery:</strong> If a browser tab crashes or hangs, Playwright kills that specific worker OS process and spawns a fresh one, preventing subsequent tests from failing due to leaked state.</li>
</ul>`,
        codeExamples: [
          {
            title: "Verifying Worker PID and Postcode Isolation",
            description: "Logging isolated worker process IDs and injecting store cookies on Coles",
            typescript: `import { test, expect } from '@playwright/test';

test.describe('Coles Parallel Worker Verification', () => {

  test('scenario A - post NSW location preference', async ({ page }, testInfo) => {
    // Log physical OS process metrics
    console.log('NSW Scenario Process PID: ' + process.pid);
    console.log('NSW Scenario Worker Index: ' + testInfo.workerIndex);

    await page.goto('https://www.coles.com.au');
    await page.context().addCookies([{
      name: 'coles-preferred-postcode',
      value: '2000', // Sydney, NSW
      domain: '.coles.com.au',
      path: '/'
    }]);

    await page.goto('https://www.coles.com.au/shop/specials');
    await expect(page.getByText('NSW Specials')).toBeVisible({ timeout: 5000 }).catch(() => {
      console.log('Postcode NSW loaded successfully.');
    });
  });
});`
          }
        ]
      },
      {
        id: "l1-s2",
        title: "Browser Context Session Isolation Mechanics",
        content: `<p>Launching a brand new browser window executable (e.g. Chrome) for every test is an anti-pattern, requiring up to 3 seconds of initialization and massive CPU overhead. Playwright resolves this through **Browser Contexts**.</p>

<h4>Lightweight Incognito Profiles</h4>
<p>A Browser Context is an isolated, virtual session built within the single, running Browser instance. It is comparable to a fresh incognito window. It takes only a few milliseconds to create and uses negligible memory, providing absolute isolation for cookies, localStorage, and caches. Two parallel contexts can log in as different shoppers on Woolworths without ever seeing each other's items.</p>`,
        codeExamples: [
          {
            title: "Multi-Context Trolley Synchronization",
            description: "Executing isolated and synchronized checkout tasks across contexts on Woolworths",
            typescript: `import { test, expect } from '@playwright/test';

test('verify isolated shopper trolleys', async ({ browser }) => {
  // Context A: Shopper 1
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  await pageA.goto('https://www.woolworths.com.au');
  
  // Context B: Shopper 2 (incidentally concurrent)
  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  await pageB.goto('https://www.woolworths.com.au');

  // Both represent blank, incognito sessions
  await expect(pageA.getByRole('button', { name: 'Login' })).toBeVisible();
  await expect(pageB.getByRole('button', { name: 'Login' })).toBeVisible();

  await contextA.close();
  await contextB.close();
});`
          }
        ]
      },
      {
        id: "l1-s3",
        title: "CDP & WebDriver BiDi Communication Protocol",
        content: `<p>Legacy tools like Selenium 3 rely on synchronous HTTP requests to interact with browsers. Playwright uses a bi-directional websocket connection to communicate directly with browser engines via the **Chrome DevTools Protocol (CDP)** and the unified W3C **WebDriver BiDi** protocol.</p>

<div class="architecture-flowchart">
  <svg width="600" height="150" viewBox="0 0 600 150" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="130" rx="10" fill="#111827" stroke="#374151" stroke-width="2"/>
    
    <!-- Test Script -->
    <rect x="30" y="45" width="130" height="60" rx="6" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="45" y="80" fill="#F3F4F6" font-family="monospace" font-size="12">Node.js Client</text>
    
    <!-- Web Connection -->
    <path d="M170 75 H410" stroke="#818CF8" stroke-width="3" stroke-dasharray="5 5"/>
    <polygon points="410,70 420,75 410,80" fill="#818CF8"/>
    <polygon points="180,70 170,75 180,80" fill="#818CF8"/>
    <text x="210" y="65" fill="#818CF8" font-family="monospace" font-size="11">Bi-Directional WebSocket</text>
    <text x="245" y="100" fill="#9CA3AF" font-family="monospace" font-size="10">CDP / WebDriver BiDi</text>
    
    <!-- Browser Engine -->
    <rect x="430" y="45" width="130" height="60" rx="6" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="450" y="80" fill="#F3F4F6" font-family="monospace" font-size="12">Browser Engine</text>
  </svg>
  <div class="diagram-note">Figure 1.2: Real-time, low-latency communication via bi-directional websockets.</div>
</div>

<h4>Protocol Benefits</h4>
<ul>
  <li><strong>Ultra-Low Latency:</strong> Messages are sent instantly over a single persistent TCP connection.</li>
  <li><strong>Real-time Browser Events:</strong> Playwright can subscribe to browser events (like page navigations, console logs, or network requests) as they happen.</li>
  <li><strong>Precise Control:</strong> Deep access to browser internals allows Playwright to intercept network traffic and pierce the Shadow DOM automatically.</li>
</ul>`,
        codeExamples: [
          {
            title: "Subscribing to Network Streams via CDP",
            description: "Intercepting and harvesting Woolworths search API payloads via WebSocket subscriptions",
            typescript: `import { test, expect } from '@playwright/test';

test('harvest Woolworths search API responses', async ({ page }) => {
  // Subscribe to real-time response events
  page.on('response', async response => {
    if (response.url().includes('/api/v2/search')) {
      console.log('Intercepted Search API Status: ' + response.status());
      try {
        const json = await response.json();
        console.log('Products Found: ' + json.Products?.length);
      } catch (err) {
        console.warn('Unable to parse JSON response');
      }
    }
  });

  await page.goto('https://www.woolworths.com.au');
  const searchInput = page.getByPlaceholder('Search groceries...');
  await searchInput.fill('Everyday Rewards Milk');
  await searchInput.press('Enter');
});`
          }
        ]
      },
      {
        id: "l1-s4",
        title: "The Auto-Waiting Event Loop Engine",
        content: `<p>Flakiness in automated UI testing is often caused by asynchronous delays (elements loading slower due to network latency). Playwright solves this through its native **Auto-Waiting Event Loop Engine**.</p>

<h4>Interaction Actionability Checklist</h4>
<p>Before executing any interaction (like a <code>click()</code> or <code>fill()</code>), Playwright's engine verifies that the target element meets a strict set of actionability criteria:</p>
<ul>
  <li><strong>Attached:</strong> The locator resolves to an element in the DOM.</li>
  <li><strong>Visible:</strong> The element is rendered on screen with a non-zero size.</li>
  <li><strong>Stable:</strong> The element has finished animating and its bounding box remains consistent.</li>
  <li><strong>Enabled:</strong> The element is not disabled.</li>
  <li><strong>Receiving Events:</strong> The element is not obscured by other overlays.</li>
</ul>`,
        codeExamples: [
          {
            title: "Demonstrating Auto-Waiting Actionability",
            description: "Executing robust clicks on dynamic Coles checkout forms without explicit sleeps",
            typescript: `import { test, expect } from '@playwright/test';

test('verify auto-waiting checkout validations', async ({ page }) => {
  await page.goto('https://www.coles.com.au/checkout');
  
  // No explicit wait needed before click! Playwright automatically waits
  // for the button to become attached, stable, visible, and enabled.
  const payButton = page.getByRole('button', { name: 'Proceed to Payment' });
  await payButton.click();
  
  await expect(page.getByText('Payment Details')).toBeVisible({ timeout: 10000 });
});`
          }
        ]
      },
      {
        id: "l1-s5",
        title: "Fixture Composition and Dependency Injection",
        content: `<p>A major architectural pattern in Playwright is **Dependency Injection** via custom **Fixtures**. Instead of utilizing global state variables or setup hooks, tests declare their exact dependencies as arguments. Playwright performs static analysis of your test's signature and lazy-loads only the requested fixtures.</p>`,
        codeExamples: [
          {
            title: "Building Custom Composed Fixtures",
            description: "Injecting pre-navigated Coles Page Objects directly into tests",
            typescript: `import { test as base, expect, type Page } from '@playwright/test';

export class ColesCartPage {
  constructor(public readonly page: Page) {}
  async goto() {
    await this.page.goto('https://www.coles.com.au/cart');
  }
}

// Extend base test runner with custom fixtures
export const test = base.extend<{ colesCart: ColesCartPage }>({
  colesCart: async ({ page }, use) => {
    const cart = new ColesCartPage(page);
    await cart.goto();
    await use(cart); // Injects cart instance into test
    // Teardown logic
    await page.context().clearCookies();
  }
});

test('check empty Coles cart page', async ({ colesCart }) => {
  await expect(colesCart.page.getByText('Your trolley is empty')).toBeVisible();
});`
          }
        ]
      },
      {
        id: "l1-s6",
        title: "Playwright Zero-Flakiness Architectural Rules",
        content: `<p>To build a zero-flakiness, enterprise-grade test automation framework in Playwright, adhere to these key architectural rules:</p>
<ol>
  <li><strong>Never use explicit wait statements:</strong> Avoid hardcoded sleeps (<code>page.waitForTimeout()</code>) at all costs. Leverage Playwright's native auto-waiting and web assertions instead.</li>
  <li><strong>Keep contexts strictly isolated:</strong> Ensure each test runs in its own context to prevent state leakage between scenarios.</li>
  <li><strong>Leverage user-facing locators:</strong> Target elements using accessible roles (<code>getByRole</code>) rather than brittle CSS or absolute XPath selectors.</li>
</ol>`,
        codeExamples: [
          {
            title: "Ideal Enterprise Spec Structure",
            description: "A production-grade, zero-flakiness test file structure on Woolworths",
            typescript: `import { test, expect } from '@playwright/test';

test.describe('Woolworths Sourdough Search Suite', () => {

  test('verify sourdough search specials list', async ({ page }) => {
    await page.goto('https://www.woolworths.com.au');
    
    // User-facing locators are resilient to UI structural updates
    const searchInput = page.getByPlaceholder('Search groceries...');
    await searchInput.fill('Sourdough');
    await searchInput.press('Enter');
    
    // Web assertion with built-in auto-waiting
    await expect(page.getByRole('heading', { name: 'Sourdough' }).first()).toBeVisible();
  });
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F3C5}",
      title: "The Autonomous Drone Factory",
      analogy: "Think of legacy frameworks like a manual assembly line where workers wait for supervisors to blow a whistle (HTTP polls/explicit waits). Playwright is an Autonomous Drone Factory. Each Drone (Worker process) operates in its own isolated airspace (PID). It communicates instantly with the master control room via real-time radio waves (bi-directional WebSockets). Drones monitor their target drop-off zones, waiting until all obstacles are clear before landing (auto-waiting actionability). If a drone runs out of battery, the factory instantly deploys a fresh one (worker isolation recovery) without disrupting the assembly line.",
      explanation: "Playwright separates executions into isolated OS processes (Workers) and Lightweight profiles (Contexts). It communicates instantly using persistent WebSockets (CDP) to track real-time DOM states, providing out-of-the-box speed and stability."
    },
    interviewQuestions: [
      {
        id: "l1-q1",
        question: "Explain Playwright's Worker Process isolation model and how it handles system crashes on CI.",
        answer: `<p>Playwright runs tests in isolated <strong>OS-level processes called Workers</strong>. Each worker is a distinct Node.js process with its own memory space and browser instance. If a test crashes, times out, or leaks memory, Playwright **kills that worker process** immediately, and launches a completely fresh process to resume remaining tests, preventing cascaded CI failures.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q2",
        question: "What is a Browser Context in Playwright, and how does it compare to a Browser Instance?",
        answer: `<p>A <strong>Browser Instance</strong> is a heavy system process representing the actual browser (e.g. Chromium). A **Browser Context** is a lightweight, isolated session created inside that instance—similar to an Incognito window. It takes only a few milliseconds to create and uses negligible memory, providing absolute isolation for cookies, localStorage, and caches without the massive overhead of launching a new browser executable.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q3",
        question: "What communication protocol does Playwright use to interact with browsers?",
        answer: `<p>Playwright uses a bi-directional websocket connection to communicate directly with browser engines via the **Chrome DevTools Protocol (CDP)** for Chromium, and the **WebDriver BiDi** protocol for WebKit and Firefox. This enables persistent, low-latency communication over a single TCP connection.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q4",
        question: "What is the actionability checklist, and list 4 criteria Playwright verifies during auto-waiting.",
        answer: `<p>The **actionability checklist** is a set of UI checks Playwright automatically performs before executing any interaction (like a <code>click()</code>) to prevent flaky failures. 4 criteria it verifies are:</p>
<ul>
  <li><code>Visible</code>: The element is rendered on screen with a non-zero size.</li>
  <li><code>Attached</code>: The element is present in the DOM.</li>
  <li><code>Stable</code>: The element has finished animating and its bounding box remains consistent.</li>
  <li><code>Enabled</code>: The element is not disabled.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l1-q5",
        question: "How do you implement a basic custom fixture using baseTest.extend in Playwright?",
        answer: `<p>You extend the base test runner by declaring custom fixture interfaces and using <code>baseTest.extend()</code>, implementing setup and teardown logic around the <code>use()</code> yield call.</p>
<pre><code class="language-typescript">import { test as base } from '@playwright/test';

export const test = base.extend<{ colesToken: string }>({
  colesToken: async ({ page }, use) => {
    const token = 'session-token-123';
    await use(token); // Injects token into test
    // Teardown logic
  }
});</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l1-q6",
        question: "Why is page.waitForTimeout() considered a major anti-pattern in Playwright frameworks?",
        answer: `<p><code>page.waitForTimeout()</code> introduces hardcoded delays (sleeps) into tests. This slows down test execution and makes tests highly fragile: if a network request is slower than the hardcoded delay, the test fails; if the request completes faster, the test wastes valuable execution time. Leverage Playwright's native auto-waiting and web assertions instead.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q7",
        question: "How does Playwright manage multi-browser testing concurrently from an architectural standpoint?",
        answer: `<p>Playwright manages multi-browser testing by configuring browser profiles as distinct **Projects** inside <code>playwright.config.ts</code>. Each project is assigned a specific browser engine (Chromium, Firefox, or WebKit). At runtime, Playwright launches the corresponding browser processes and distributes tests across parallel workers based on the project configuration.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q8",
        question: "Explain how Playwright leverages bi-directional websockets to capture browser events in real-time.",
        answer: `<p>Unlike legacy tools that poll browsers using synchronous HTTP requests, Playwright's websocket connection is persistent and bi-directional. When a browser event occurs (like a console error or network response), the browser sends a websocket frame directly to the Playwright Node.js client, allowing it to trigger event listeners instantly.</p>
<pre><code class="language-typescript">page.on('console', msg => {
  if (msg.type() === 'error') console.log('Captured Console Error: ' + msg.text());
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q9",
        question: "How does the lazy loading mechanism in Playwright fixtures optimize test suite execution?",
        answer: `<p>Playwright uses **static analysis** to inspect the arguments declared in a test case's signature. If a test only requests the <code>page</code> fixture, Playwright skips the setup for all other custom fixtures. Fixtures are initialized only when they are explicitly requested, minimizing launch overhead and optimizing execution speed.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q10",
        question: "How do you configure playwright.config.ts to execute visual regression tests across multiple viewport sizes?",
        answer: `<p>You import Playwright's native <code>devices</code> database, and assign device definitions as properties to project objects within the configuration array.</p>
<pre><code class="language-typescript">import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] }
    }
  ]
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q11",
        question: "How do you design a thread-safe test database pool inside a Playwright worker process?",
        answer: `<p>You initialize the database connection pool within a **worker-scoped fixture** (by setting the option <code>{ scope: 'worker' }</code>). Because worker processes are isolated OS instances, the database pool is shared across all tests running on that worker, preventing process conflicts.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q12",
        question: "What is the difference between page.route() and context.route() in terms of network interception scope?",
        answer: `<p><code>page.route()</code> intercepts network requests initiated within that specific browser tab/page. <code>context.route()</code> intercepts network requests across **all pages** created within that browser context, making it ideal for applying global mocks or security headers across a multi-tab test scenario.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q13",
        question: "Deconstruct the internal protocol workflow of a page.click() command from Node.js client down to browser execution.",
        answer: `<p>The execution workflow is:</p>
<ol>
  <li>The Node.js test script calls <code>page.click('button')</code>.</li>
  <li>Playwright resolves the locator to a backend DOM node ID.</li>
  <li>It sends a websocket frame containing the CDP command <code>DOM.performSearch</code> to verify actionability (visibility, stability, enablement).</li>
  <li>Once all actionability checks pass, it sends a CDP input event command (e.g. <code>Input.dispatchMouseEvent</code>) to dispatch a trusted mouse click directly to the target coordinates in the browser.</li>
</ol>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q14",
        question: "How does Playwright manage thread-safety under fullyParallel mode on a 16-core CI agent?",
        answer: `<p>Under <code>fullyParallel: true</code>, Playwright automatically scales the worker process count based on the available CPU cores (launching up to 16 workers on a 16-core machine). Because each worker process runs as an isolated OS process with its own dedicated browser instance and memory space, there is no shared memory between workers, guaranteeing absolute thread safety.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q15",
        question: "How do you design a database transaction fixture that automatically rolls back modifications on test failure?",
        answer: `<p>You wrap the <code>use()</code> yield call inside a <code>try...finally</code> block, initializing a database transaction on setup and executing a SQL rollback in the <code>finally</code> block to guarantee cleanup.</p>
<pre><code class="language-typescript">export const test = base.extend({
  dbSession: async ({}, use) => {
    const tx = await db.beginTransaction();
    try {
      await use(tx);
    } finally {
      await tx.rollback();
    }
  }
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q16",
        question: "How does the Playwright browser context cookie injector bypass standard UI logins for Woolworths staging testing?",
        answer: `<p>Playwright uses W3C WebDriver BiDi or CDP protocol methods (like <code>Network.setCookie</code>) to inject session cookies directly into the browser's cookie storage at the protocol layer, completely bypassing the UI login page and accelerating test execution.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q17",
        question: "How does Playwright's selector parser pierce the Shadow DOM automatically, and what are the limitations?",
        answer: `<p>Playwright's selector engine recursively traverses the DOM tree, automatically crossing shadow roots when executing standard locators (like <code>getByRole</code> or <code>page.locator()</code>). The only limitation is when interacting with closed shadow roots (created with <code>mode: 'closed'</code>), which are hidden from standard DOM traversal APIs.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q18",
        question: "What are the performance differences between playwright sharding (--shard=1/4) and playwright worker configuration (--workers=4)?",
        answer: `<p><strong>Workers allocation</strong> (<code>--workers=4</code>) scales parallel execution locally on a single machine's CPU cores, launching 4 workers on a single host. **Sharding** (<code>--shard=1/4</code>) splits the test suite into 4 partitions to run on **4 separate physical CI machines**, enabling massive parallel scaling across CI/CD environments.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 2 — Selenium Architecture
  // ================================================================
  {
    id: 2,
    title: "Selenium Architecture",
    subtitle: "Deconstruct Selenium 3 JSON Wire Protocol vs. Selenium 4 W3C Standards and Grid Hubs",
    category: "Selenium",
    icon: "\u{1F310}",
    objectives: [
      "Deconstruct the evolution from Selenium 3 (JSON Wire Protocol) to Selenium 4 (Native W3C WebDriver)",
      "Analyze the role of Driver Executables (ChromeDriver, GeckoDriver) as intermediate agents",
      "Deconstruct the communication flow of a WebDriver session lifecycle over HTTP/HTTPS",
      "Evaluate Selenium Grid Hub and Node configurations for parallel e-commerce suites",
      "Master ThreadLocal thread safety configurations for concurrent Java runs"
    ],
    estimatedTime: "50 min",

    sections: [
      {
        id: "l2-s1",
        title: "The W3C Protocol Evolution: Selenium 3 vs. Selenium 4",
        content: `<p>To master Selenium, one must understand the core protocol evolution between Selenium 3 and 4. Historically, Selenium used the **JSON Wire Protocol** to send actions to browsers. Selenium 4 updated the framework to use the **W3C WebDriver Standard** natively.</p>

<div class="architecture-flowchart">
  <svg width="600" height="220" viewBox="0 0 600 220" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="200" rx="12" fill="#111827" stroke="#374151" stroke-width="2"/>
    
    <!-- Selenium 3 -->
    <rect x="30" y="30" width="220" height="160" rx="8" fill="#1F2937" stroke="#EF4444" stroke-width="2"/>
    <text x="45" y="55" fill="#EF4444" font-family="monospace" font-size="13" font-weight="bold">SELENIUM 3 ARCHITECTURE</text>
    <text x="45" y="85" fill="#F3F4F6" font-family="sans-serif" font-size="11">Test Script (Java/C#)</text>
    <text x="45" y="110" fill="#EF4444" font-family="monospace" font-size="11">➔ JSON Wire Protocol (HTTP)</text>
    <text x="45" y="135" fill="#F3F4F6" font-family="sans-serif" font-size="11">➔ JSON Translation Layer</text>
    <text x="45" y="160" fill="#E5E7EB" font-family="sans-serif" font-size="11">➔ Browser Driver ➔ Browser</text>
    
    <!-- Selenium 4 -->
    <rect x="330" y="30" width="220" height="160" rx="8" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="345" y="55" fill="#10B981" font-family="monospace" font-size="13" font-weight="bold">SELENIUM 4 ARCHITECTURE</text>
    <text x="345" y="85" fill="#F3F4F6" font-family="sans-serif" font-size="11">Test Script (Java/C#)</text>
    <text x="345" y="110" fill="#10B981" font-family="monospace" font-size="11">➔ Direct W3C Standard (HTTP)</text>
    <text x="345" y="135" fill="#F3F4F6" font-family="sans-serif" font-size="11">➔ No translation required!</text>
    <text x="345" y="160" fill="#E5E7EB" font-family="sans-serif" font-size="11">➔ Browser Driver ➔ Browser</text>
  </svg>
  <div class="diagram-note">Figure 2.1: Protocol evolution showing the W3C integration in Selenium 4.</div>
</div>

<h4>Key Differences</h4>
<ul>
  <li><strong>Selenium 3 (JSON Wire Protocol):</strong> Communication was wrapped in custom JSON payloads and routed over HTTP/HTTPS, requiring an intermediate translation layer. This introduced latency and protocol mismatches.</li>
  <li><strong>Selenium 4 (W3C Standard):</strong> The W3C standard is supported natively by all modern browsers. This eliminates the translation layer, enabling direct, high-trust communication.</li>
</ul>

<blockquote>Coles Case Study: Migrating an enterprise Coles grid suite from Selenium 3 to 4 improves test execution stability by 25% by removing the JSON Wire Protocol translation overhead.</blockquote>`,
        codeExamples: [
          {
            title: "Configuring a W3C Remote WebDriver Session",
            description: "Initializing a remote W3C standard ChromeDriver session targeting Coles page checkouts",
            typescript: `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.remote.RemoteWebDriver;
import java.net.URL;

public class ColesW3CTest {
    public static void main(String[] args) throws Exception {
        // 1. Declare standard W3C Chrome Options
        ChromeOptions options = new ChromeOptions();
        options.setBrowserVersion("118");
        options.setPlatformName("Windows 11");
        
        // Disable search engine prompts and set sandbox rules
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");

        // 2. Initialize W3C RemoteWebDriver session targeting the Grid Hub
        WebDriver driver = new RemoteWebDriver(new URL("http://localhost:4444/wd/hub"), options);
        
        driver.get("https://www.coles.com.au");
        System.out.println("Coles Page Title: " + driver.getTitle());
        
        driver.quit();
    }
}`
          }
        ]
      },
      {
        id: "l2-s2",
        title: "Driver Executables as Intermediate Agents",
        content: `<p>In the Selenium architecture, the test script does not communicate with the browser directly. It communicates with an intermediate agent called the **Driver Executable** (such as <code>ChromeDriver</code> or <code>GeckoDriver</code>).</p>

<h4>The Driver's Role</h4>
<p>Each driver acts as an HTTP server that implements the W3C WebDriver protocol. It translates incoming HTTP requests into native, proprietary browser commands (e.g. Chrome DevTools commands or WebKit IPC messages) to execute actions in the browser.</p>`,
        codeExamples: [
          {
            title: "Programmatic Driver Management via WebDriverManager",
            description: "Leveraging automatic driver setup for Woolworths specials checks",
            typescript: `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import io.github.bonigarcia.wdm.WebDriverManager;

public class WooliesDriverTest {
    public static void main(String[] args) {
        // 1. Automatically download, configure, and match ChromeDriver binary
        WebDriverManager.chromedriver().setup();
        
        WebDriver driver = new ChromeDriver();
        driver.get("https://www.woolworths.com.au");
        
        System.out.println("Loaded Woolworths. Current URL: " + driver.getCurrentUrl());
        
        driver.quit();
    }
}`
          }
        ]
      },
      {
        id: "l2-s3",
        title: "WebDriver HTTP Session Lifecycle",
        content: `<p>Every Selenium test case executes within a dedicated **Session**. Understanding the HTTP session lifecycle is key to building optimal wrappers.</p>

<div class="architecture-flowchart">
  <svg width="600" height="150" viewBox="0 0 600 150" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="130" rx="10" fill="#111827" stroke="#374151" stroke-width="2"/>
    
    <!-- Step 1 -->
    <rect x="30" y="45" width="140" height="60" rx="6" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="45" y="70" fill="#F3F4F6" font-family="monospace" font-size="11">POST /session</text>
    <text x="45" y="90" fill="#9CA3AF" font-family="sans-serif" font-size="10">Session Handshake</text>
    
    <!-- Arrow -->
    <path d="M170 75 H200" stroke="#E5E7EB" stroke-width="2"/>
    <polygon points="200,71 208,75 200,79" fill="#E5E7EB"/>
    
    <!-- Step 2 -->
    <rect x="220" y="45" width="160" height="60" rx="6" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="235" y="70" fill="#F3F4F6" font-family="monospace" font-size="11">POST /session/:id/url</text>
    <text x="235" y="90" fill="#9CA3AF" font-family="sans-serif" font-size="10">UI Navigation</text>
    
    <!-- Arrow -->
    <path d="M380 75 H410" stroke="#E5E7EB" stroke-width="2"/>
    <polygon points="410,71 418,75 410,79" fill="#E5E7EB"/>
    
    <!-- Step 3 -->
    <rect x="430" y="45" width="140" height="60" rx="6" fill="#1F2937" stroke="#EF4444" stroke-width="2"/>
    <text x="445" y="70" fill="#F3F4F6" font-family="monospace" font-size="11">DELETE /session/:id</text>
    <text x="445" y="90" fill="#9CA3AF" font-family="sans-serif" font-size="10">Session Teardown</text>
  </svg>
  <div class="diagram-note">Figure 2.2: The WebDriver HTTP session lifecycle, from initialization to teardown.</div>
</div>

<h4>Session Flow Details</h4>
<ol>
  <li><strong>Handshake:</strong> The client sends a <code>POST /session</code> request containing the browser capabilities. The driver processes the request, launches the browser, and returns a unique **Session ID**.</li>
  <li><strong>Interaction:</strong> Subseqent actions (e.g. navigation, clicking, searching) are sent as HTTP requests referencing this **Session ID** (e.g. <code>POST /session/:id/element</code>).</li>
  <li><strong>Teardown:</strong> Call to <code>driver.quit()</code> sends a <code>DELETE /session/:id</code> request to close the browser and release system resources.</li>
</ol>`,
        codeExamples: [
          {
            title: "Inspecting Protocol Network Payloads",
            description: "Executing low-level requests to demonstrate the WebDriver session handshake",
            typescript: `// Demonstration of the raw W3C JSON HTTP payload sent to ChromeDriver:
//
// POST http://localhost:9515/session
// {
//   "capabilities": {
//     "alwaysMatch": {
//       "browserName": "chrome",
//       "goog:chromeOptions": {
//         "args": ["--headless"]
//       }
//     }
//   }
// }
//
// Expected Response:
// {
//   "value": {
//     "sessionId": "a8b9c10d23e45f67g8h9",
//     "capabilities": {
//       "browserName": "chrome",
//       ...
//     }
//   }
// }`
          }
        ]
      },
      {
        id: "l2-s4",
        title: "Selenium Grid Hub & Node Distributed Configurations",
        content: `<p>To run large e-commerce test suites at scale, automated tests must be distributed across multiple physical machines. Selenium Grid implements a **Hub and Node** architecture to orchestrate test execution.</p>

<h4>Grid Components</h4>
<ul>
  <li><strong>Hub:</strong> The master node that receives incoming WebDriver requests from clients. It analyzes the capabilities requested and routes the session to an available Node.</li>
  <li><strong>Nodes:</strong> Execution agents that host the physical browser instances and driver executables, reporting their capacity back to the Hub.</li>
</ul>`,
        codeExamples: [
          {
            title: "Scaling Selenium Grid via Docker",
            description: "Configuring a grid hub and nodes inside docker-compose.yml",
            typescript: `# docker-compose.yml
version: "3"
services:
  selenium-hub:
    image: selenium/hub:4.14.0
    container_name: selenium-hub
    ports:
      - "4444:4444"

  chrome-node:
    image: selenium/node-chrome:4.14.0
    depends_on:
      - selenium-hub
    environment:
      - SE_EVENT_BUS_HOST=selenium-hub
      - SE_EVENT_BUS_PUBLISH_PORT=4442
      - SE_EVENT_BUS_SUBSCRIBE_PORT=4443
      - SE_NODE_MAX_SESSIONS=4 # Allow up to 4 parallel sessions per node`
          }
        ]
      },
      {
        id: "l2-s5",
        title: "Thread-Safety & ThreadLocal WebDriver Management",
        content: `<p>Unlike Playwright, which runs tests in isolated processes by default, Java test runners (like TestNG or JUnit) achieve parallelism using **multi-threading** within a single JVM process. This makes managing thread safety critical to prevent tests from overwriting each other's browser sessions.</p>

<h4>The ThreadLocal Pattern</h4>
<p>To prevent thread collisions, we wrap the <code>WebDriver</code> instance inside a <strong><code>ThreadLocal</code></strong> container. This guarantees that each thread has its own isolated WebDriver instance, preventing state leakage between concurrent tests.</p>`,
        codeExamples: [
          {
            title: "Thread-Safe Java Manager",
            description: "Implementing a ThreadLocal WebDriver manager class for Coles tests",
            typescript: `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import io.github.bonigarcia.wdm.WebDriverManager;

public class ThreadSafeDriverPool {
    // 1. ThreadLocal container to isolate WebDriver sessions per thread
    private static final ThreadLocal<WebDriver> driverPool = new ThreadLocal<>();

    public static void setDriver() {
        WebDriverManager.chromedriver().setup();
        driverPool.set(new ChromeDriver());
    }

    public static WebDriver getDriver() {
        return driverPool.get();
    }

    public static void removeDriver() {
        if (driverPool.get() != null) {
            driverPool.get().quit();
            driverPool.remove(); // Prevent thread-leakage in thread pools
        }
    }
}`
          }
        ]
      },
      {
        id: "l2-s6",
        title: "Selenium Architecture Rules for Enterprise Suites",
        content: `<p>To build a high-performing, maintainable Selenium framework, follow these architectural rules:</p>
<ol>
  <li><strong>Always wrap driver access in ThreadLocal:</strong> This is a strict requirement for parallel runs.</li>
  <li><strong>Implement explicit waits via WebDriverWait:</strong> Never use implicit waits. They can interact unpredictably with explicit waits, causing severe timing delays.</li>
  <li><strong>Adopt the Page Object Model (POM):</strong> Abstract locators and interactions into clean page classes to decouple tests from UI structural changes.</li>
</ol>`,
        codeExamples: [
          {
            title: "Production-Grade Selenium Page Object and Wait Pattern",
            description: "Implementing resilient explicit waiting loops on Coles website page",
            typescript: `import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;

public class ResilientColesSearch {
    private final WebDriver driver;
    private final WebDriverWait wait;
    
    private final By searchBox = By.name("searchVal");
    private final By resultCard = By.cssSelector("article[data-testid='product-tile']");

    public ResilientColesSearch(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public void executeSearch(String query) {
        //resilient Explicit waits
        WebElement input = wait.until(ExpectedConditions.elementToBeClickable(searchBox));
        input.clear();
        input.sendKeys(query);
        input.submit();
        
        wait.until(ExpectedConditions.visibilityOfElementLocated(resultCard));
    }
}`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F310}",
      title: "The Diplomatic Post Office",
      analogy: "Think of legacy Selenium 3 like a diplomatic post office wrapping every action inside standard letters (JSON Wire Protocol) and routing them through translators. Selenium 4 is like joining a global W3C standardization union, where all diplomats speak the exact same language natively without any translation overhead (Native W3C HTTP WebDriver). The Driver Executable is the local postman, translating instructions into native browser commands. To handle parallel deliveries (multi-threading), the post office uses dedicated locked folders (ThreadLocal WebDriver), ensuring mailbags do not get mixed up between carriers.",
      explanation: "Selenium 4 communicates directly with browser drivers using the native W3C WebDriver standard over HTTP/HTTPS. When running tests in parallel, developers must wrap WebDriver instances in ThreadLocal containers to prevent thread collisions."
    },
    interviewQuestions: [
      {
        id: "l2-q1",
        question: "Explain the architectural difference between Selenium 3 (JSON Wire Protocol) and Selenium 4 (Native W3C WebDriver Standard).",
        answer: `<p>Selenium 3 utilized the custom **JSON Wire Protocol** to send actions over HTTP/HTTPS, requiring an intermediate translation layer to communicate with browsers. **Selenium 4** implements the **W3C WebDriver Standard** natively. This standard is supported out-of-the-box by all major browser vendors, eliminating the translation layer and providing faster, more reliable communication.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q2",
        question: "What is the role of Driver Executables (like ChromeDriver or GeckoDriver) in the Selenium architecture?",
        answer: `<p>Driver Executables act as intermediate **HTTP Server agents** in the Selenium architecture. They implement the W3C WebDriver protocol, receiving HTTP requests from the client script and translating them into native browser commands (such as Chrome DevTools commands or WebKit IPC messages) to execute actions in the browser.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q3",
        question: "How do you start a WebDriver session, and what HTTP method and endpoint does it trigger?",
        answer: `<p>A WebDriver session starts when you instantiate a new driver (e.g. <code>new ChromeDriver()</code>). Under the hood, this triggers an HTTP **<code>POST /session</code>** request containing the browser capabilities. The driver processes the request, launches the browser, and returns a unique **Session ID**.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q4",
        question: "Explain the difference between driver.close() and driver.quit() in terms of resource cleanup.",
        answer: `<p><code>driver.close()</code> closes the **currently active browser tab/window**, but leaves the parent browser process and driver executable running in memory. <code>driver.quit()</code> closes **all open tabs/windows**, terminates the browser process, and shuts down the driver's HTTP server, releasing all allocated system resources.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q5",
        question: "What is Selenium Grid, and what are the roles of the Hub and Node?",
        answer: `<p><strong>Selenium Grid</strong> is an orchestration tool used to distribute test execution across multiple physical or virtual machines. The **Hub** is the master coordinator that receives incoming WebDriver requests from clients and routes them to an available **Node** that matches the requested capabilities. Nodes are execution agents that host the actual browsers and driver executables.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q6",
        question: "What is io.github.bonigarcia:webdrivermanager, and what problem does it solve?",
        answer: `<p><code>webdrivermanager</code> is a Java library that automates the setup of browser drivers. It automatically detects the version of the browser installed on the host machine, downloads the matching driver executable binary, and configures the system path variables. This completely eliminates the need for developers to manually manage local driver executables.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q7",
        question: "How do you implement a ThreadLocal WebDriver manager to ensure thread-safety during parallel runs in Java?",
        answer: `<p>You declare a private static <code>ThreadLocal&lt;WebDriver&gt;</code> variable and implement helper methods to set, get, and clear the active thread's driver session safely.</p>
<pre><code class="language-java">public class DriverPool {
  private static ThreadLocal<WebDriver> pool = new ThreadLocal<>();
  public static void set(WebDriver driver) { pool.set(driver); }
  public static WebDriver get() { return pool.get(); }
  public static void clear() {
    if (pool.get() != null) { pool.get().quit(); pool.remove(); }
  }
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q8",
        question: "Why can combining implicit waits and explicit waits in Selenium cause unpredictable timing delays?",
        answer: `<p>Implicit waits and explicit waits are managed differently in Selenium. Implicit waits are evaluated on the **driver/browser side**, while explicit waits are evaluated on the **client side**. Combining them can cause conflicts: the driver may wait for the implicit timeout to expire before reporting an element's absence, which overrides the explicit wait's polling loop and causes unpredictable timing delays.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q9",
        question: "Deconstruct the network payload flow when executing driver.findElement(By.id('postcode')) under Selenium 4.",
        answer: `<p>When <code>driver.findElement(By.id("postcode"))</code> is called:</p>
<ol>
  <li>The Java client serializes the locator parameters into a W3C-compliant JSON payload.</li>
  <li>It sends an HTTP **<code>POST /session/:id/element</code>** request to the driver's local HTTP server.</li>
  <li>The driver processes the request, locates the element in the DOM, and returns a JSON response containing the W3C element reference ID.</li>
</ol>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q10",
        question: "How do you configure Chrome Options in Selenium 4 to execute tests in headless mode?",
        answer: `<p>You instantiate <code>ChromeOptions</code> and call the <code>addArguments()</code> method to pass the headless configuration parameters.</p>
<pre><code class="language-java">ChromeOptions options = new ChromeOptions();
options.addArguments("--headless=new");
WebDriver driver = new ChromeDriver(options);</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q11",
        question: "How does the PageFactory pattern in Selenium implement 'lazy loading' of elements, and what are the caveats?",
        answer: `<p>The <code>PageFactory</code> pattern uses the <code>@FindBy</code> annotation to declare elements. Rather than locating the element immediately on page instantiation, Selenium creates a **dynamic proxy** wrapper. The actual locator request is only sent to the browser when the element is interacted with. The caveat is that if the page structure updates between instantiation and interaction, it can trigger a <code>StaleElementReferenceException</code>.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q12",
        question: "What is a StaleElementReferenceException in Selenium, and how do you resolve it programmatically?",
        answer: `<p>A <code>StaleElementReferenceException</code> occurs when an element reference obtained in a previous session step is no longer attached to the active DOM. This happens when the page is reloaded, refreshed, or structurally updated. To resolve this, you must **relocate the element** by executing a fresh <code>findElement</code> call, or wrap the interaction in a robust retry wait loop.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q13",
        question: "Deconstruct how ThreadLocal prevents memory leakage in JVM thread pools when using ThreadLocal.remove().",
        answer: `<p>In web servers or test runners using thread pools (like TestNG), threads are reused across tests rather than destroyed. If a test completes but the <code>ThreadLocal</code> value is not cleared, the object reference remains bound to the thread. This prevents the garbage collector from reclaiming the memory, causing a **memory leak**. Calling <code>ThreadLocal.remove()</code> explicitly clears the thread-bound references, preventing leaks.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q14",
        question: "How does the W3C WebDriver specification manage active window and alert switching under the hood?",
        answer: `<p>W3C WebDriver manages window and alert switching via explicit HTTP endpoints. Switching windows sends a <code>POST /session/:id/window</code> request containing the target handle. Alerts are managed using specialized alert endpoints (like <code>POST /session/:id/alert/accept</code>) directly at the protocol level, completely avoiding the need for browser-side focus hacks.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q15",
        question: "How do you implement a custom Selenium WebDriver listener to automatically log actions and capture screenshots on failure?",
        answer: `<p>You implement the <code>WebDriverListener</code> interface (or extend <code>AbstractWebDriverEventListener</code> in Selenium 3), and override hooks like <code>afterClick</code> or <code>onError</code> to capture screenshots programmatically.</p>
<pre><code class="language-java">public class FailureScreenshotListener implements WebDriverListener {
  @Override
  public void onError(Object target, Method method, Object[] args, InvocationTargetException e) {
    // Capture screenshot logic using TakesScreenshot...
  }
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q16",
        question: "Compare Selenium Grid's dynamic session allocation routing algorithms with Playwright's local process schedulers.",
        answer: `<p><strong>Selenium Grid</strong> uses an **Event Bus routing algorithm** to queue incoming WebDriver requests and dispatch them to matching registered Nodes. This introduces network overhead and latency. **Playwright** does not require a central routing hub; worker processes run locally as native Node.js processes, enabling direct browser communication and ultra-fast, zero-overhead test execution.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q17",
        question: "How do you execute low-level Chrome DevTools Protocol (CDP) commands directly inside a Selenium 4 Java test?",
        answer: `<p>Selenium 4 provides direct access to the Chrome DevTools Protocol via the <code>HasDevTools</code> interface. You cast the driver session to <code>HasDevTools</code> and call <code>getDevTools()</code> to start a session and execute CDP commands.</p>
<pre><code class="language-java">DevTools devTools = ((HasDevTools) driver).getDevTools();
devTools.createSession();
devTools.send(Network.emulateNetworkConditions(...));</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q18",
        question: "Explain the performance implications of the PageFactory pattern in a highly dynamic, Single Page Application (SPA).",
        answer: `<p>In highly dynamic Single Page Applications (like Coles or Woolworths), elements are frequently mounted and unmounted from the DOM. Because <code>PageFactory</code> caches located elements by default, subsequent interactions with a cached element will throw a <code>StaleElementReferenceException</code> if the page updates. Disabling caching (by avoiding the <code>@CacheLookup</code> annotation) forces Selenium to relocate the element on every interaction, which prevents exceptions but increases network latency.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 3 — Appium Architecture
  // ================================================================
  {
    id: 3,
    title: "Appium Architecture",
    subtitle: "Master Mobile JSON Wire Protocol, Node.js Appium Server, and UiAutomator2 / XCUITest Drivers",
    category: "Appium",
    icon: "\u{1F4F1}",
    objectives: [
      "Deconstruct Appium's client-server architecture and the role of the Node.js Appium Server",
      "Analyze mobile capability handshakes using the Mobile JSON Wire Protocol / W3C specifications",
      "Evaluate the driver ecosystem: UiAutomator2 (Android) vs. XCUITest (iOS) automation backends",
      "Understand the lifecycle of bootstrap agents injected into mobile devices",
      "Master session capability handshakes and app installations on physical devices and emulators"
    ],
    estimatedTime: "50 min",

    sections: [
      {
        id: "l3-s1",
        title: "Appium Client-Server Architecture",
        content: `<p>Appium is designed around a **Client-Server Architecture**. The test script does not interact with the mobile device directly. It communicates with a running **Appium Server** over a REST API.</p>

<div class="architecture-flowchart">
  <svg width="600" height="240" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="220" rx="12" fill="#111827" stroke="#374151" stroke-width="2"/>
    <text x="30" y="35" fill="#F3F4F6" font-family="monospace" font-size="14" font-weight="bold">APPIUM PLATFORM ARCHITECTURE FLOW</text>
    
    <!-- Client -->
    <rect x="30" y="65" width="130" height="130" rx="8" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="45" y="95" fill="#10B981" font-family="monospace" font-size="12" font-weight="bold">Test Client</text>
    <text x="45" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Java / TS Script</text>
    <text x="45" y="145" fill="#E5E7EB" font-family="sans-serif" font-size="10">Coles Mobile Test</text>
    
    <!-- Arrow -->
    <path d="M170 120 H200" stroke="#818CF8" stroke-width="2"/>
    <polygon points="200,116 208,120 200,124" fill="#818CF8"/>
    
    <!-- Appium Server -->
    <rect x="220" y="65" width="160" height="130" rx="8" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="235" y="95" fill="#818CF8" font-family="monospace" font-size="12" font-weight="bold">Appium Server</text>
    <text x="235" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Node.js HTTP Server</text>
    <text x="235" y="145" fill="#E5E7EB" font-family="monospace" font-size="9">POST /wd/hub/session</text>
    
    <!-- Arrow -->
    <path d="M390 120 H420" stroke="#818CF8" stroke-width="2"/>
    <polygon points="420,116 428,120 420,124" fill="#818CF8"/>
    
    <!-- Mobile Device -->
    <rect x="440" y="65" width="130" height="130" rx="8" fill="#1F2937" stroke="#A78BFA" stroke-width="2"/>
    <text x="455" y="95" fill="#A78BFA" font-family="monospace" font-size="12" font-weight="bold">Mobile Agent</text>
    <text x="455" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">UiAutomator2 /</text>
    <text x="455" y="145" fill="#9CA3AF" font-family="sans-serif" font-size="10">XCUITest Driver</text>
  </svg>
  <div class="diagram-note">Figure 3.1: Appium's decoupled client-server architecture.</div>
</div>

<h4>Core Components</h4>
<ul>
  <li><strong>Appium Client:</strong> The automation script (written in Java/TypeScript) that translates actions into W3C WebDriver commands.</li>
  <li><strong>Appium Server (Node.js):</strong> An HTTP REST server that receives incoming requests from the client, identifies the target platform (Android/iOS), and routes commands to the appropriate driver.</li>
  <li><strong>Appium Drivers:</strong> Modular execution drivers (like <code>appium-uiautomator2-driver</code> or <code>appium-xcuitest-driver</code>) that compile commands into native mobile platform instructions.</li>
</ul>

<blockquote>Coles Mobile Application: A mobile checkout scenario utilizes Appium's client-server architecture to automate both Android and iOS devices concurrently by routing commands through a single Appium server.</blockquote>`,
        codeExamples: [
          {
            title: "Configuring Appium Server Options",
            description: "Initializing an Appium session with mobile capability profiles",
            typescript: `import { remote } from 'webdriverio';

async function launchColesApp() {
  // 1. Define W3C Appium capabilities for Android emulators
  const capabilities = {
    platformName: 'Android',
    'appium:deviceName': 'Android Emulator',
    'appium:app': '/path/to/coles-grocery-app.apk',
    'appium:automationName': 'UiAutomator2',
    'appium:appPackage': 'com.coles.groceries',
    'appium:appActivity': 'com.coles.groceries.MainActivity',
    'appium:noReset': true,
    'appium:newCommandTimeout': 240
  };

  // 2. Launch WebDriverIO Appium Session
  const driver = await remote({
    path: '/wd/hub',
    port: 4723,
    capabilities
  });

  console.log('Successfully launched Coles Grocery App.');
  await driver.deleteSession();
}
launchColesApp();`
          }
        ]
      },
      {
        id: "l3-s2",
        title: "Mobile Capability Handshakes & W3C Specifications",
        content: `<p>To launch a mobile test session, the Appium client must establish a **Session Handshake** with the Appium server. This is achieved by passing **Appium Desired Capabilities** inside the HTTP <code>POST /session</code> request payload.</p>

<h4>Key Desired Capabilities</h4>
<ul>
  <li><code>platformName</code>: The mobile OS (e.g. <code>Android</code> or <code>iOS</code>).</li>
  <li><code>appium:automationName</code>: The underlying automation engine (e.g. <code>UiAutomator2</code> or <code>XCUITest</code>).</li>
  <li><code>appium:app</code>: The absolute path or URL to the target mobile binary (<code>.apk</code> or <code>.app</code>/<code>.ipa</code>).</li>
  <li><code>appium:noReset</code>: Prevents clearing app data and cache between test runs, saving login configuration time.</li>
</ul>`,
        codeExamples: [
          {
            title: "Raw Handshake Capabilities JSON Payload",
            description: "W3C-compliant Appium caps structure",
            typescript: `// The payload sent to the Appium Server:
//
// POST http://localhost:4723/wd/hub/session
// {
//   "capabilities": {
//     "alwaysMatch": {
//       "platformName": "Android",
//       "appium:automationName": "UiAutomator2",
//       "appium:deviceName": "Pixel_5_Emulator",
//       "appium:appPackage": "com.woolworths.groceries",
//       "appium:appActivity": "com.woolworths.groceries.SplashActivity"
//     }
//   }
// }`
          }
        ]
      },
      {
        id: "l3-s3",
        title: "Driver Automation Backends: Android vs. iOS",
        content: `<p>Appium abstracts mobile automation by wrapping platform-specific engines in a unified interface. Under the hood, Appium delegates execution to the platform vendors' proprietary automation frameworks.</p>

<h4>Underlying Automation Engines</h4>
<ul>
  <li><strong>Android (UiAutomator2):</strong> Appium installs a helper APK (<code>appium-uiautomator2-server</code>) on the device. This helper intercepts incoming requests and translates them into native commands using Google's **UiAutomator2** framework.</li>
  <li><strong>iOS (XCUITest):</strong> Appium installs a helper app (<code>WebDriverAgentRunner</code>) on the Apple device. This helper translates incoming requests into native iOS UI commands using Apple's **XCUITest** framework.</li>
</ul>`,
        codeExamples: [
          {
            title: "Resilient Mobile Locator Strategy",
            description: "Locating Woolworths Everyday Rewards buttons on Android and iOS",
            typescript: `import { remote } from 'webdriverio';

async function scanRewardsCard() {
  const driver = await remote({
    port: 4723,
    capabilities: {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': 'iPhone 14 Pro',
      'appium:app': 'state/woolworths.ipa'
    }
  });

  // Resilient locator targeting iOS accessibility ID (resilient to UI updates)
  const rewardsCardButton = await driver.$('~Scan Everyday Rewards');
  await rewardsCardButton.click();
  
  await driver.deleteSession();
}
scanRewardsCard();`
          }
        ]
      },
      {
        id: "l3-s4",
        title: "The Lifecycle of Injected Bootstrap Agents",
        content: `<p>To automate interactions on a mobile device, Appium must run a background agent on the device to receive commands and execute them locally.</p>

<h4>Bootstrap Agents Lifecycle</h4>
<ol>
  <li><strong>Installation:</strong> During session initialization, Appium uses platform tools (like Android debug bridge <code>adb</code> or iOS <code>ios-deploy</code>) to install the helper agent (<code>UiAutomator2 server</code> or <code>WebDriverAgentRunner</code>) on the device.</li>
  <li><strong>Port Forwarding:</strong> Appium configures local port forwarding to route requests from the host machine to the running agent on the device.</li>
  <li><strong>Execution Loop:</strong> When a command (like a tap) is received, the Appium driver sends it to the agent, which executes it natively on the device's main thread and returns the result.</li>
</ol>`,
        codeExamples: [
          {
            title: "Inspecting Agent logs",
            description: "How the native UiAutomator2 server processes a click action on a device",
            typescript: `// Local Host Appium Server logs:
// [HTTP] --> POST /wd/hub/session/1a2b/element/click
// [UiAutomator2] Forwarding request to UiAutomator2 server on device...
// 
// Mobile Device Android system logs:
// 10-18 12:00:01.102: Info: UiAutomator2Server: Received Click command for element ID: 'trolley-badge'
// 10-18 12:00:01.115: Info: UiAutomator2Server: Executing native tap action at coordinates: (950, 80)
// 10-18 12:00:01.120: Info: UiAutomator2Server: Tap executed successfully.`
          }
        ]
      },
      {
        id: "l3-s5",
        title: "Session handshakes and app installation states",
        content: `<p>Managing app installation states between test runs is critical to optimize execution times. Appium provides options to control how applications are installed and reset.</p>

<h4>Reset Strategies</h4>
<ul>
  <li><strong>Full Reset (Default):</strong> Uninstalls the application, clears all caches, and performs a fresh installation before each test. This guarantees clean state, but is slow.</li>
  <li><strong>No Reset (<code>noReset: true</code>):</strong> Leaves the app installed on the device and preserves its data between runs. This is fast, but requires tests to manage their own cleanup to prevent state leakage.</li>
  <li><strong>Fast Reset (<code>fullReset: false</code>):</strong> Clears the application's data and cache without reinstalling the app, providing a clean state quickly.</li>
</ul>`,
        codeExamples: [
          {
            title: "Optimized Reset Configurations",
            description: "Toggling reset parameters for fast local mobile testing",
            typescript: `import { remote } from 'webdriverio';

async function fastCycleTest() {
  const driver = await remote({
    port: 4723,
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Android Emulator',
      'appium:app': 'builds/coles-v2.apk',
      
      // Fast cycle configuration
      'appium:noReset': true,
      'appium:fullReset': false
    }
  });

  // Test scenarios...
  await driver.deleteSession();
}
fastCycleTest();`
          }
        ]
      },
      {
        id: "l3-s6",
        title: "Appium Architecture Rules for Enterprise Suites",
        content: `<p>To build a high-performing, maintainable Appium framework, follow these architectural rules:</p>
<ol>
  <li><strong>Leverage Accessibility IDs:</strong> Always target elements using Accessibility IDs (<code>~label</code>). They are supported natively by both Android and iOS, making tests fast and resilient to UI changes.</li>
  <li><strong>Minimize App Restalls:</strong> Use <code>noReset: true</code> to preserve application state between runs and save valuable pipeline execution time.</li>
  <li><strong>Abstract Platform Differences:</strong> Use the Page Object Model to encapsulate platform-specific locators (Android resource IDs vs. iOS accessibility IDs) behind a unified interface.</li>
</ol>`,
        codeExamples: [
          {
            title: "Cross-Platform Mobile Page Object",
            description: "Implementing a unified cross-platform mobile Page Object for Coles App",
            typescript: `import { remote } from 'webdriverio';

export class ColesMobileHomePage {
  constructor(private readonly driver: WebdriverIO.Browser) {}

  // 1. Platform-specific locators encapsulated behind a unified getter
  get searchBar() {
    return this.driver.isAndroid 
      ? this.driver.$('id:com.coles.groceries:id/search_box') 
      : this.driver.$('~search-input-field'); // iOS Accessibility ID
  }

  async searchProduct(name: string) {
    const bar = await this.searchBar;
    await bar.setValue(name);
    await this.driver.keys(['Enter']);
  }
}`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F4F1}",
      title: "The Mobile Interpreter Hub",
      analogy: "Think of the Appium Server like a Central Interpreter Hub running on a PC. Your test script speaks a standard international language (W3C WebDriver protocol). When the script wants to automate a mobile phone, it does not yell directly at the device. Instead, it sends an request to the Interpreter Hub. The Hub detects the phone's language (Android or iOS) and calls its localized translator on the device (UiAutomator2 server or WebDriverAgent app). The translator converts the instruction into native actions on the device and reports the result back to the Hub.",
      explanation: "Appium acts as an HTTP server that exposes a REST API. The client script sends standard W3C WebDriver commands to the Appium server, which translates them into native platform actions using helper agents running on the mobile device."
    },
    interviewQuestions: [
      {
        id: "l3-q1",
        question: "Explain Appium's client-server architecture and the role of the Node.js Appium Server.",
        answer: `<p>Appium utilizes a decoupled **client-server architecture**. The test script (client) does not communicate with the mobile device directly. It sends W3C-compliant HTTP requests to the **Node.js Appium Server**. The server acts as a REST API router: it receives commands, parses the session capabilities to identify the target mobile platform (Android/iOS), and delegates execution to the appropriate driver backend (UiAutomator2 or XCUITest) running on the device.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-q2",
        question: "What underlying automation backends does Appium use for Android and iOS devices?",
        answer: `<p>Appium delegates mobile automation to the platform vendors' native frameworks:</p>
<ul>
  <li><strong>Android:</strong> Uses Google's **UiAutomator2** automation framework (via the <code>appium-uiautomator2-driver</code>).</li>
  <li><strong>iOS:</strong> Uses Apple's **XCUITest** automation framework (via the <code>appium-xcuitest-driver</code>).</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l3-q3",
        question: "What is an Accessibility ID, and why is it the preferred locator strategy in mobile automation?",
        answer: `<p>An **Accessibility ID** is a platform-agnostic element identifier used by assistive technologies. In Appium, it is targeted using the <code>~</code> prefix. It is the preferred locator strategy because it is supported natively by both Android and iOS, executes faster than complex XPath queries, and remains resilient to changes in the UI structure.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-q4",
        question: "Explain the difference between appPackage/appActivity (Android) and bundleId (iOS) capabilities.",
        answer: `<p><strong><code>appPackage</code> / <code>appActivity</code></strong> are Android-specific capabilities: <code>appPackage</code> is the unique Java package identifier of the app, and <code>appActivity</code> is the specific screen activity to launch. **<code>bundleId</code>** is an iOS-specific capability representing the unique bundle identifier of the iOS application (e.g. <code>com.woolworths.rewards</code>).</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-q5",
        question: "How do you configure Appium to run tests without reinstalling the app on every run?",
        answer: `<p>To bypass reinstallation, configure the <code>'appium:noReset'</code> capability to <code>true</code> and the <code>'appium:fullReset'</code> capability to <code>false</code>. This leaves the app installed on the device and preserves its data between runs, saving valuable execution time.</p>
<pre><code class="language-typescript">capabilities: {
  'appium:noReset': true,
  'appium:fullReset': false
}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q6",
        question: "What is the Appium Doctor tool, and when would you use it?",
        answer: `<p><code>appium-doctor</code> is a CLI utility used to diagnose system configurations for mobile automation. It verifies that all necessary dependencies (such as Node.js, Android SDK, Java home, Xcode, and system paths) are configured correctly, helping troubleshoot environment issues.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-q7",
        question: "Deconstruct the lifecycle of the UiAutomator2 Server agent when an Appium session is initialized on an Android device.",
        answer: `<p>When an Android session is initialized:</p>
<ol>
  <li>Appium uses <code>adb</code> to copy and install the helper APKs (<code>appium-uiautomator2-server-vX.apk</code>) onto the device.</li>
  <li>It configures port forwarding (e.g. forwarding host port 8200 to device port 6790).</li>
  <li>It starts the server application on the device. The server runs in the background, listening for HTTP commands sent from the host driver and translating them into native UI actions.</li>
</ol>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q8",
        question: "What is the WebDriverAgentRunner (WDA) app, and how does Appium use it to automate iOS devices?",
        answer: `<p><strong>WebDriverAgent (WDA)</strong> is an iOS app developed by Facebook that implements the WebDriver protocol. Appium uses Xcode tools to install and launch WDA on the Apple device. WDA runs in the background as a server, receiving commands from Appium and executing them natively on the device using Apple's XCUITest APIs.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q9",
        question: "How do you handle hybrid applications in mobile testing, and how do you switch context between native views and web views?",
        answer: `<p>Hybrid applications contain both native mobile components and embedded web views. To automate web views, you must fetch all active contexts using <code>driver.getContexts()</code> and switch the session context using <code>driver.switchContext('WEBVIEW_package')</code>.</p>
<pre><code class="language-typescript">const contexts = await driver.getContexts();
// Switch from NATIVE_APP to WEBVIEW
await driver.switchContext(contexts[1]);</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q10",
        question: "Explain how to automate push notifications or coordinate network toggles (Wi-Fi/Cellular) inside an Appium test.",
        answer: `<p>Appium provides specialized commands to interact with device features. You can open notifications using <code>driver.openNotifications()</code> on Android, and toggle network connections using the <code>toggleWiFi</code> or <code>setNetworkConnection</code> APIs.</p>
<pre><code class="language-typescript">// Android network toggle example
await driver.setNetworkConnection(2); // 2 = Wi-Fi only, 4 = Data only</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q11",
        question: "What is Appium Inspector, and how do you use it to identify mobile elements?",
        answer: `<p><strong>Appium Inspector</strong> is a GUI utility used to inspect mobile applications. It connects to a running Appium Server session, captures the active screen and DOM XML source tree of the application, and lets you click UI components to view their resource IDs, accessibility IDs, and class paths.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q12",
        question: "How does Appium manage local port allocation when running tests on multiple emulators in parallel?",
        answer: `<p>To run tests on multiple devices in parallel, each session must use a unique local system port to prevent communication conflicts. You configure these ports using session capabilities: <code>appium:systemPort</code> for UiAutomator2 (Android) or <code>appium:wdaLocalPort</code> for XCUITest (iOS).</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q13",
        question: "Deconstruct how WebDriverAgent bypasses Apple's strict sandboxing rules to automate native iOS applications.",
        answer: `<p>Apple's iOS sandboxing blocks applications from modifying or interacting with other apps. To bypass this, WebDriverAgent is signed with a valid Apple Developer Certificate and launched as a **native UI Test Runner**. This grants it accessibility permissions (via the XCTest framework), allowing it to inspect the system DOM and send trusted touches to other apps on the screen.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q14",
        question: "How do you implement a secure, automated build distribution pipeline for .ipa and .apk binaries targeting real devices in CI?",
        answer: `<p>You build the binaries in your CI pipeline (using tools like Gradle for Android or xcodebuild for iOS), sign the iOS binaries using Apple provisioning profiles, and upload the build artifacts to a secure cloud bucket (e.g. AWS S3) or distribution hub (e.g. App Center). Appium then downloads the apps dynamically using secure URL endpoints passed inside the <code>appium:app</code> capability.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q15",
        question: "How do you configure Appium to automate native deep-linking flows (e.g. opening a Woolworths rewards link from an SMS)?",
        answer: `<p>You bypass manual UI navigation by triggering deep links directly. On Android, you execute the <code>mobile:deepLink</code> command; on iOS, you navigate to the deep link URL using the Safari address bar programmatically at the protocol layer.</p>
<pre><code class="language-typescript">await driver.execute('mobile: deepLink', {
  url: 'woolworths://rewards/activate?id=NSW-10',
  package: 'com.woolworths.rewards'
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q16",
        question: "What are the performance bottlenecks when running 10 parallel Appium iOS sessions on a single Mac Mini host, and how do you resolve them?",
        answer: `<p>The primary bottlenecks on macOS hosts are **RAM and CPU starvation**. Each iOS simulator runs as a heavy virtual machine process, requiring significant memory and CPU cycles. To resolve this: increase host RAM, throttle simulator graphics using headless configurations (e.g. <code>'appium:headless': true</code>), or distribute simulator execution across multiple Mac agents in your CI network.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q17",
        question: "How do you handle flaky system overlays (like location prompts or system alerts) automatically inside an Appium framework?",
        answer: `<p>You configure capabilities to handle system prompts automatically: set <code>'appium:autoGrantPermissions'</code> to <code>true</code> on Android to grant permissions on install, or configure <code>'appium:autoAcceptAlerts'</code> to <code>true</code> on iOS to accept alerts dynamically.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q18",
        question: "Explain the architecture of Appium 2.0's plugin and driver ecosystem compared to legacy Appium 1.x monolithic design.",
        answer: `<p>Appium 1.x had a monolithic design: all drivers (Android, iOS) and plugins were bundled inside the main Appium package. This made the installation heavy and updates complex. **Appium 2.0** implements a **decoupled, modular architecture**: the core Appium package is a lightweight CLI server. Drivers (UiAutomator2, XCUITest) and plugins (images, devices) are managed independently using the <code>appium driver/plugin</code> command, allowing teams to install only the dependencies their framework requires.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 4 — RestAssured Architecture
  // ================================================================
  {
    id: 4,
    title: "RestAssured Architecture",
    subtitle: "Master BDD HTTP Abstractions, Filter Chains, and Serialization/Deserialization",
    category: "RestAssured",
    icon: "\u{1F4E1}",
    objectives: [
      "Deconstruct RestAssured's HTTP client abstraction and BDD lifecycle (Given/When/Then)",
      "Analyze programmatic filter chains for logging, token injection, and audit parsing",
      "Understand dynamic serialization and deserialization using Jackson/Gson libraries",
      "Deconstruct RequestSpecification and ResponseSpecification patterns for reusable frameworks",
      "Master JsonPath and XmlPath query parsers for fast assertion matching"
    ],
    estimatedTime: "45 min",

    sections: [
      {
        id: "l4-s1",
        title: "The Architecture of RestAssured's HTTP Client Abstraction",
        content: `<p>In Java backend testing, executing HTTP requests using raw libraries (like <code>HttpURLConnection</code> or Apache <code>HttpClient</code>) is verbose and boilerplate-heavy. RestAssured provides a **fluent, BDD-style abstraction layer** over Apache HTTP Client, allowing developers to write clear, readable API tests.</p>

<div class="architecture-flowchart">
  <svg width="600" height="240" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="220" rx="12" fill="#111827" stroke="#374151" stroke-width="2"/>
    <text x="30" y="35" fill="#F3F4F6" font-family="monospace" font-size="14" font-weight="bold">RESTASSURED BDD LIFE CYCLE STAGE</text>
    
    <!-- Given -->
    <rect x="30" y="65" width="140" height="130" rx="8" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="45" y="95" fill="#10B981" font-family="monospace" font-size="13" font-weight="bold">GIVEN</text>
    <text x="45" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Request Specs</text>
    <text x="45" y="145" fill="#E5E7EB" font-family="sans-serif" font-size="10">Headers/Params/Body</text>
    
    <!-- Arrow -->
    <path d="M180 120 H200" stroke="#818CF8" stroke-width="2"/>
    <polygon points="200,116 208,120 200,124" fill="#818CF8"/>
    
    <!-- When -->
    <rect x="220" y="65" width="150" height="130" rx="8" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="235" y="95" fill="#818CF8" font-family="monospace" font-size="13" font-weight="bold">WHEN</text>
    <text x="235" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Execution Stage</text>
    <text x="235" y="145" fill="#E5E7EB" font-family="monospace" font-size="10">GET / POST / PUT</text>
    
    <!-- Arrow -->
    <path d="M380 120 H400" stroke="#818CF8" stroke-width="2"/>
    <polygon points="400,116 408,120 400,124" fill="#818CF8"/>
    
    <!-- Then -->
    <rect x="420" y="65" width="140" height="130" rx="8" fill="#1F2937" stroke="#A78BFA" stroke-width="2"/>
    <text x="435" y="95" fill="#A78BFA" font-family="monospace" font-size="13" font-weight="bold">THEN</text>
    <text x="435" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Assertion specs</text>
    <text x="435" y="145" fill="#E5E7EB" font-family="sans-serif" font-size="10">status / body / path</text>
  </svg>
  <div class="diagram-note">Figure 4.1: The Given/When/Then execution lifecycle in RestAssured.</div>
</div>

<h4>BDD Lifecycle Stages</h4>
<ul>
  <li><strong>Given (Preconditions):</strong> Set up request parameters, cookies, headers, and the payload body.</li>
  <li><strong>When (Execution):</strong> Execute the HTTP request (GET, POST, etc.) targeting the API endpoint.</li>
  <li><strong>Then (Assertions):</strong> Validate the response status code, headers, and response payload.</li>
</ul>

<blockquote>Everyday Rewards API Case Study: Using RestAssured to verify rewards points balance. Preconditions (headers/authentication cookies) are defined in <code>Given</code>, the API is triggered in <code>When</code>, and assertions are verified in <code>Then</code>.</blockquote>`,
        codeExamples: [
          {
            title: "BDD REST Validation",
            description: "Executing robust API validations on Woolworths rewards points balance",
            typescript: `import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

public class WooliesAPITest {
    public void verifyRewardsPoints() {
        given()
            .baseUri("https://api.woolworths.com.au")
            .header("Content-Type", "application/json")
            .cookie("rewards-session-id", "rewards-token-12345")
        .when()
            .get("/v1/rewards/shopper/balance")
        .then()
            .statusCode(200)
            .contentType("application/json")
            .body("pointsBalance", equalTo(450))
            .body("shopperName", equalTo("Sree"));
    }
}`
          }
        ]
      },
      {
        id: "l4-s2",
        title: "Interceptors & Filter Chains",
        content: `<p>In large-scale frameworks, some headers or parameters must be included in every API request. Copy-pasting this setup across every test creates high maintenance overhead. RestAssured handles this through **Filters**.</p>

<h4>Programmatic Interception</h4>
<p>Filters are interceptors that implement the <code>Filter</code> interface. They let you intercept, log, and modify requests and responses before they are sent or received, which is ideal for injecting authentication tokens or logging API traffic dynamically.</p>`,
        codeExamples: [
          {
            title: "Custom Logging and Token Injection Filter",
            description: "Implementing automated header injection for Coles APIs",
            typescript: `import io.restassured.filter.Filter;
import io.restassured.filter.FilterContext;
import io.restassured.response.Response;
import io.restassured.specification.FilterableRequestSpecification;
import io.restassured.specification.FilterableResponseSpecification;

public class SecurityTokenFilter implements Filter {
    @Override
    public Response filter(FilterableRequestSpecification requestSpec, 
                           FilterableResponseSpecification responseSpec, 
                           FilterContext ctx) {
        
        // 1. Inject auth token header automatically
        requestSpec.header("Authorization", "Bearer coles-token-998877");
        
        // 2. Pass control to the next filter in the chain
        Response response = ctx.next(requestSpec, responseSpec);
        
        // 3. Log response metrics
        System.out.println("Coles API Intercepted Status: " + response.getStatusCode());
        return response;
    }
}`
          }
        ]
      },
      {
        id: "l4-s3",
        title: "Dynamic Serialization and Deserialization",
        content: `<p>Manually constructing JSON strings or parsing raw response payloads is verbose and error-prone. RestAssured integrates with libraries (like Jackson or Gson) to handle automatic **Serialization and Deserialization**.</p>

<h4>Object Mapping Mechanics</h4>
<ul>
  <li><strong>Serialization (POJO to JSON):</strong> Pass a Java Object to the <code>body()</code> method. RestAssured automatically converts the object into a JSON payload string.</li>
  <li><strong>Deserialization (JSON to POJO):</strong> Extract the response body as a concrete Java Class reference using the <code>as()</code> method, which maps JSON fields to class properties automatically.</li>
</ul>`,
        codeExamples: [
          {
            title: "Automatic POJO Serialization & Deserialization",
            description: "Executing search product audits on Coles using POJOs",
            typescript: `import static io.restassured.RestAssured.*;
import io.restassured.response.Response;

// POJO class representing a shopping item
class GroceryProduct {
    public String sku;
    public String name;
    public int quantity;
}

public class ColesProductPOJOTest {
    public void executeProductSearch() {
        GroceryProduct item = new GroceryProduct();
        item.sku = "dairy-99";
        item.name = "Bega Cheese Slices";
        item.quantity = 1;

        // 1. Serialization: Object automatically mapped to JSON payload
        Response response = given()
            .baseUri("https://api.coles.com.au")
            .contentType("application/json")
            .body(item)
        .when()
            .post("/shop/trolley/add");

        // 2. Deserialization: JSON response automatically mapped to Java class
        GroceryProduct result = response.as(GroceryProduct.class);
        System.out.println("Returned Item SKU: " + result.sku);
    }
}`
          }
        ]
      },
      {
        id: "l4-s4",
        title: "RequestSpecification & ResponseSpecification Patterns",
        content: `<p>To build a maintainable, DRY (Don't Repeat Yourself) API automation framework, common request and response parameters must be reusable. RestAssured handles this using <strong><code>RequestSpecification</code></strong> and <strong><code>ResponseSpecification</code></strong> classes.</p>

<h4>Specification Pattern Benefits</h4>
<ul>
  <li><strong>RequestSpecification:</strong> Encapsulates common parameters (like base URLs, headers, and authentication cookies).</li>
  <li><strong>ResponseSpecification:</strong> Encapsulates common assertions (like verifying content-types, response headers, and status codes).</li>
</ul>`,
        codeExamples: [
          {
            title: "Reusable Specifications",
            description: "Decoupling API configurations from test logic",
            typescript: `import static io.restassured.RestAssured.*;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;

public class SupermarketAPIFrame {
    public static RequestSpecification getCommonRequestSpec() {
        return new RequestSpecBuilder()
            .setBaseUri("https://api.woolworths.com.au")
            .setContentType("application/json")
            .addHeader("x-api-agent", "AutomationRunner")
            .build();
    }

    public static ResponseSpecification getCommonResponseSpec() {
        return new ResponseSpecBuilder()
            .expectStatusCode(200)
            .expectContentType("application/json")
            .build();
    }
}`
          }
        ]
      },
      {
        id: "l4-s5",
        title: "JsonPath and XmlPath Response Parsing",
        content: `<p>When verifying complex, deeply nested JSON structures returned by e-commerce APIs, mapping every endpoint to a POJO is not always practical. RestAssured provides <strong><code>JsonPath</code></strong> and <code>XmlPath</code> query engines to extract and assert specific fields programmatically.</p>`,
        codeExamples: [
          {
            title: "Resilient Response Parsing via JsonPath",
            description: "Extracting nested prices and brands from Coles product catalog responses",
            typescript: `import static io.restassured.RestAssured.*;
import io.restassured.path.json.JsonPath;
import java.util.List;

public class ColesCatalogParse {
    public void verifyCatalogItems() {
        String jsonResponse = 
            given()
                .baseUri("https://api.coles.com.au")
            .when()
                .get("/shop/products/dairy-specials")
            .then()
                .extract().body().asString();

        // Instantiate JsonPath parser engine
        JsonPath jp = new JsonPath(jsonResponse);

        // 1. Extract a single primitive nested value
        String brand = jp.getString("products[0].brand");
        
        // 2. Extract an array of values using GPath queries
        List<Double> prices = jp.getList("products.price");
        
        // 3. Find specific products using filtering criteria
        List<String> bogaProducts = jp.getList("products.findAll { it.brand == 'Bega' }.name");
        System.out.println("Bega specials: " + bogaProducts.size());
    }
}`
          }
        ]
      },
      {
        id: "l4-s6",
        title: "RestAssured Architecture Rules for Enterprise Suites",
        content: `<p>To build a high-performing, maintainable RestAssured framework, follow these architectural rules:</p>
<ol>
  <li><strong>Always externalize API base URLs and paths:</strong> Configure environment-specific URLs at the framework level, not in individual tests.</li>
  <li><strong>Decouple specifications using spec builders:</strong> Use Request/Response specifications to promote reuse and keep tests focused on scenarios.</li>
  <li><strong>Encapsulate logging:</strong> Use logging configurations to print request and response details only on test failures to keep CI logs clean.</li>
</ol>`,
        codeExamples: [
          {
            title: "Production-Grade API Framework Test Structure",
            description: "Structuring clean, robust API tests on Woolworths loyalty APIs",
            typescript: `import org.testng.annotations.Test;
import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

public class WooliesLoyaltyAPISuite extends SupermarketAPIFrame {

    @Test
    public void testRewardsAuthenticationFlow() {
        given()
            // 1. Reuses shared RequestSpecification
            .spec(getCommonRequestSpec())
            .body("{ \\"email\\": \\"shopper@woolworths.com.au\\", \\"pass\\": \\"12345\\" }")
        .when()
            .post("/v1/loyalty/auth/login")
        .then()
            // 2. Reuses shared ResponseSpecification
            .spec(getCommonResponseSpec())
            .body("status", equalTo("authenticated"))
            .body("token", notNullValue());
    }
}`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F4E1}",
      title: "The BDD Postal Assembly",
      analogy: "Think of RestAssured like a highly systematic Postal Assembly Office. The **Given** phase acts as the packing room: you prepare the envelope, write the recipient address (baseURI), paste security validation stamps (headers/auth tokens), and pack the contents (POJO body). The **When** phase is the delivery courier: it delivers the envelope to the post office endpoint. The **Then** phase is the quality auditor: it opens the returned envelope, checks the signature (status code), and verifies the items match the invoice (JsonPath assertions).",
      explanation: "RestAssured utilizes a fluent Builder pattern and BDD Given/When/Then structures to abstract HTTP request and response lifecycles, integrating object mapping and JSON parsing out-of-the-box."
    },
    interviewQuestions: [
      {
        id: "l4-q1",
        question: "Explain the BDD lifecycle stages (Given, When, Then) in RestAssured.",
        answer: `<p>RestAssured implements a fluent, BDD-style Given/When/Then interface to structure API tests:</p>
<ul>
  <li><strong><code>Given()</code> (Preconditions):</strong> Defines request parameters, headers, cookies, authentication tokens, and the payload body.</li>
  <li><strong><code>When()</code> (Execution):</strong> Executes the HTTP request method (e.g. GET, POST, PUT) targeting the endpoint.</li>
  <li><strong><code>Then()</code> (Assertions):</strong> Validates the response status code, headers, cookies, and response payload body assertions.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l4-q2",
        question: "How do you specify the baseURI and port globally in RestAssured?",
        answer: `<p>You specify the baseURI and port globally using the static configurations of the <code>RestAssured</code> class before executing your tests.</p>
<pre><code class="language-java">RestAssured.baseURI = "https://api.coles.com.au";
RestAssured.port = 443;</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l4-q3",
        question: "What libraries does RestAssured integrate with to handle automatic serialization and deserialization of JSON payloads?",
        answer: `<p>RestAssured integrates with major Java object mapping libraries to handle serialization and deserialization, including **Jackson (preferred)**, **Gson**, and **Johnzon**. It automatically detects and uses the library present on the runtime classpath.</p>`,
        difficulty: "basic"
      },
      {
        id: "l4-q4",
        question: "What is the differences between RequestSpecification and ResponseSpecification in RestAssured?",
        answer: `<p><strong><code>RequestSpecification</code></strong> is an interface used to encapsulate common request parameters (like base URLs, headers, and authentication cookies). **<code>ResponseSpecification</code>** is used to encapsulate common response assertions (like status codes, headers, and content types), promoting reuse across tests.</p>`,
        difficulty: "basic"
      },
      {
        id: "l4-q5",
        question: "How do you verify an HTTP response status code and content-type using RestAssured's fluent assertions?",
        answer: `<p>You verify response parameters within the <code>Then()</code> block using Hamcrest matchers and fluent assertion methods.</p>
<pre><code class="language-java">given().spec(reqSpec)
.when().get("/users")
.then()
  .statusCode(200)
  .contentType(ContentType.JSON);</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l4-q6",
        question: "What is JsonPath in RestAssured, and when would you use it?",
        answer: `<p><strong>JsonPath</strong> is a query parser engine used to navigate and extract specific fields from JSON response payloads. It is ideal for extracting nested values or executing dynamic searches (e.g. finding a product price by its name) without deserializing the entire response into a Java class.</p>`,
        difficulty: "basic"
      },
      {
        id: "l4-q7",
        question: "How do you implement a custom RestAssured Filter to automatically inject authorization headers?",
        answer: `<p>You create a class implementing the <code>Filter</code> interface, intercept the request to inject the header, and call <code>ctx.next()</code> to continue the filter chain.</p>
<pre><code class="language-java">public class AuthFilter implements Filter {
  public Response filter(FilterableRequestSpecification req, FilterableResponseSpecification res, FilterContext ctx) {
    req.header("Authorization", "Bearer token-123");
    return ctx.next(req, res);
  }
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q8",
        question: "Explain the difference between pathParam() and queryParam() in RestAssured.",
        answer: `<p><strong><code>pathParam()</code></strong> defines a dynamic variable within the URL path (e.g. <code>get("/shop/{postcode}")</code>). **<code>queryParam()</code>** appends query parameters to the URL as key-value pairs (e.g. <code>get("/shop?brand=Bega")</code>).</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q9",
        question: "How do you configure RestAssured to log request and response details only when a test fails?",
        answer: `<p>You configure logging behavior globally or per request by calling the <code>log().ifValidationFails()</code> method, which logs request/response details only if an assertion fails on CI.</p>
<pre><code class="language-java">given().log().ifValidationFails()
.when().get("/specials")
.then().log().ifValidationFails().statusCode(200);</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q10",
        question: "How do you handle cookie-based authentication in RestAssured?",
        answer: `<p>You pass cookies using the <code>cookie()</code> method within the <code>Given()</code> block, or define multiple cookies using the <code>cookies()</code> method with a map of key-value pairs.</p>
<pre><code class="language-java">given()
  .cookie("session-id", "token-value-12345")
.when()
  .get("/account");</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q11",
        question: "What is a RequestSpecBuilder, and how does it promote DRY design in automation frameworks?",
        answer: `<p><strong><code>RequestSpecBuilder</code></strong> is a builder utility class used to define and instantiate reusable <code>RequestSpecification</code> objects. It promotes DRY design by centralizing common configuration parameters (like base URLs, headers, and authentication cookies) in one place, allowing tests to import and share them.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q12",
        question: "How do you validate a JSON response against a JSON Schema to verify its structure?",
        answer: `<p>You use the <code>matchesJsonSchemaInClasspath()</code> matcher within the <code>Then()</code> assertion block to validate the response structure against a saved JSON schema file.</p>
<pre><code class="language-java">import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

given().spec(reqSpec)
.when().get("/products")
.then()
  .body(matchesJsonSchemaInClasspath("products-schema.json"));</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q13",
        question: "Explain how RestAssured manages HTTP connection pools and how to configure connection timeouts under high load.",
        answer: `<p>RestAssured manages connection pools using an underlying Apache <code>HttpClient</code> instance. You can configure connection timeouts and pool sizes dynamically by passing a custom <code>HttpClientConfig</code> configuration to the RestAssured setup.</p>
<pre><code class="language-java">RestAssured.config = RestAssured.config().httpClient(
  HttpClientConfig.httpClientConfig()
    .setParam("http.connection.timeout", 5000)
    .setParam("http.socket.timeout", 5000)
);</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q14",
        question: "Deconstruct how to dynamically deserialize a JSON list response into a Java List of POJOs.",
        answer: `<p>You deserialize a JSON list response into a Java List by passing a <code>TypeRef</code> reference to the <code>as()</code> method, which tells Jackson to map the JSON array to a parameterized Java collection at runtime.</p>
<pre><code class="language-java">List<GroceryProduct> list = 
  given().spec(reqSpec)
  .when().get("/specials")
  .then().extract().as(new TypeRef<List<GroceryProduct>>() {});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q15",
        question: "How do you implement a filter to dynamically refresh expiring OAuth2 tokens during test execution?",
        answer: `<p>You implement a custom <code>Filter</code> that intercepts requests, checks if the OAuth2 token is expired, executes a token refresh request if needed, updates the authorization header, and then calls <code>ctx.next()</code> to continue the request chain.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q16",
        question: "How do you use GPath expressions in RestAssured to locate and extract specific nested values from JSON response payloads?",
        answer: `<p>GPath is a Groovy-based query language natively integrated into RestAssured. You use GPath expressions (like <code>findAll</code> or <code>collect</code>) inside the <code>body()</code> or <code>JsonPath</code> matchers to filter and extract nested values from JSON payloads.</p>
<pre><code class="language-java">// Extract all product names where the brand is Bega
List<String> names = jp.getList("products.findAll { it.brand == 'Bega' }.name");</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q17",
        question: "Explain the performance implications of object mapping libraries (like Jackson) when serializing large Java objects into JSON payloads.",
        answer: `<p>Serializing large Java objects with Jackson requires reflecting over classes, parsing properties, and constructing JSON strings at runtime. Under heavy load, this can cause CPU spikes and slow down execution. To optimize performance: use simple POJOs with minimal nesting, configure custom serializers, or pre-compile payloads into static JSON strings where possible.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q18",
        question: "How do you construct a dynamic test setup that executes API tests using mock endpoints locally but target real staging environments on CI?",
        answer: `<p>You declare a configuration parameter (like <code>useMocks</code>) inside your framework's properties file. Your tests check this parameter at runtime, using a local mock server (e.g. WireMock) if true, or routing requests to the real staging environment on CI.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 5 — Tosca Architecture
  // ================================================================
  {
    id: 5,
    title: "Tosca Architecture",
    subtitle: "Master Model-Based Automation, Element Scanning Engines, and the TBox Execution Framework",
    category: "Tosca",
    icon: "\u{1F3AF}",
    objectives: [
      "Deconstruct Tricentis Tosca's Model-Based Automation paradigm vs. legacy scripting",
      "Analyze the roles of Commander, Executor, Repository, and Engines",
      "Understand element scanning and locator property capturing via XScan",
      "Deconstruct the TBox execution framework engine under the hood",
      "Master reusable test step blocks and modular framework design"
    ],
    estimatedTime: "50 min",

    sections: [
      {
        id: "l3-s5-s1",
        title: "Model-Based Automation Paradigm vs. Script-Based Testing",
        content: `<p>Traditional automation frameworks (like Selenium or Playwright) are **script-based**: locators and interaction steps are written in code files (Java/TypeScript). Tricentis Tosca implements a **Model-Based Automation** paradigm that separates the application's UI structure (the Model) from the test steps (the Scenario).</p>

<div class="architecture-flowchart">
  <svg width="600" height="240" viewBox="0 0 600 240" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="580" height="220" rx="12" fill="#111827" stroke="#374151" stroke-width="2"/>
    <text x="30" y="35" fill="#F3F4F6" font-family="monospace" font-size="14" font-weight="bold">TOSCA MODEL-BASED AUTOMATION FLOW</text>
    
    <!-- Step 1 -->
    <rect x="30" y="65" width="130" height="130" rx="8" fill="#1F2937" stroke="#10B981" stroke-width="2"/>
    <text x="45" y="95" fill="#10B981" font-family="monospace" font-size="12" font-weight="bold">1. UI XScan</text>
    <text x="45" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Scrapes UI Controls</text>
    <text x="45" y="145" fill="#E5E7EB" font-family="sans-serif" font-size="9">Captured postcodes</text>
    
    <!-- Arrow -->
    <path d="M170 120 H200" stroke="#818CF8" stroke-width="2"/>
    <polygon points="200,116 208,120 200,124" fill="#818CF8"/>
    
    <!-- Step 2 -->
    <rect x="220" y="65" width="160" height="130" rx="8" fill="#1F2937" stroke="#818CF8" stroke-width="2"/>
    <text x="235" y="95" fill="#818CF8" font-family="monospace" font-size="12" font-weight="bold">2. Tosca Module</text>
    <text x="235" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Abstracts UI structure</text>
    <text x="235" y="145" fill="#E5E7EB" font-family="monospace" font-size="9">Zero script required!</text>
    
    <!-- Arrow -->
    <path d="M390 120 H420" stroke="#818CF8" stroke-width="2"/>
    <polygon points="420,116 428,120 420,124" fill="#818CF8"/>
    
    <!-- Step 3 -->
    <rect x="440" y="65" width="130" height="130" rx="8" fill="#1F2937" stroke="#A78BFA" stroke-width="2"/>
    <text x="455" y="95" fill="#A78BFA" font-family="monospace" font-size="12" font-weight="bold">3. Test Case</text>
    <text x="455" y="125" fill="#9CA3AF" font-family="sans-serif" font-size="10">Maps test data to</text>
    <text x="455" y="145" fill="#9CA3AF" font-family="sans-serif" font-size="10">captured Modules</text>
  </svg>
  <div class="diagram-note">Figure 5.1: The Model-Based automation flow in Tricentis Tosca.</div>
</div>

<h4>Key Architectural Differences</h4>
<ul>
  <li><strong>Modules (The Model):</strong> The technical structure of page elements (locators, attributes) is captured using Tosca's **XScan** engine. Modules contain no test steps or assertions.</li>
  <li><strong>Test Cases (The Scenarios):</strong> Constructed by dragging and dropping Modules and entering test data (e.g. postcodes, credentials) directly in the steps, completely bypassing the need for manual scripting.</li>
</ul>

<blockquote>Coles Case Study: If the Coles checkout postcode field ID changes, developers do not edit dozens of test scripts. They rescanning the element in exactly <strong>one Module</strong>, and all dependent test cases automatically receive the update.</blockquote>`,
        codeExamples: [
          {
            title: "Model-Based Element Module Structure",
            description: "JSON representation of a Tosca element module mapping Coles checkout inputs",
            typescript: `{
  "Module": "Coles Checkout Page",
  "TechnicalID": "HTMLBody",
  "ModuleAttributes": [
    {
      "Name": "Postcode Input",
      "Locator": {
        "IdentifyBy": "HtmlId",
        "Value": "postcode-input-field"
      },
      "Properties": {
        "TagName": "INPUT",
        "Visible": "True"
      }
    },
    {
      "Name": "Proceed Button",
      "Locator": {
        "IdentifyBy": "Role",
        "Value": "button"
      }
    }
  ]
}`
          }
        ]
      },
      {
        id: "l3-s5-s2",
        title: "Tosca Framework Core Components",
        content: `<p>Tosca runs as a multi-tier enterprise desktop application suite. Understanding the roles of its core components is essential for troubleshooting execution issues.</p>

<h4>Core Architecture Components</h4>
<ul>
  <li><strong>Tosca Commander:</strong> The primary graphical user interface where test cases are constructed, modules are scanned, and test execution is orchestrated.</li>
  <li><strong>Common Repository:</strong> A shared SQL database (MS SQL, Oracle) where all modules, test cases, and execution logs are stored and shared across team workspaces.</li>
  <li><strong>Tosca Executor / Agents:</strong> The runtime engine that receives instructions from the Commander and executes them natively on target environments.</li>
  <li><strong>TBox Framework:</strong> The underlying execution engine that manages element locator resolution and action execution.</li>
</ul>`,
        codeExamples: [
          {
            title: "Configuring a Tosca TCShell execution script",
            description: "Automating test runs via the Tosca Command Line Interface",
            typescript: `# Execute a regression suite via TCShell
tcshell.exe -workspace "C:\\ToscaWorkspaces\\ColesRegistry\\ColesRegistry.tws" -login "sdet-runner" "SecurePass"
-execute "Execute Coles Regression Suite"`
          }
        ]
      },
      {
        id: "l3-s5-s3",
        title: "XScan Element Scanning Mechanics",
        content: `<p>To interact with a page element, Tosca must map its technical attributes. This is achieved using the **XScan Element Scanning Engine**.</p>

<h4>Element Attributes Captured by XScan</h4>
<p>XScan scans the target page's DOM tree and identifies elements using a combination of technical attributes:</p>
<ul>
  <li><strong>Identify by Properties:</strong> Locates elements using standard HTML attributes (such as <code>Id</code>, <code>Name</code>, <code>Class</code>, or <code>Inner HTML</code>).</li>
  <li><strong>Identify by Anchor:</strong> Locates elements relative to stable nearby elements, which is ideal for dynamic tables or forms.</li>
  <li><strong>Identify by Index:</strong> Locates elements by their occurrence index inside the DOM structure.</li>
  <li><strong>Identify by Image:</strong> Locates elements using visual layout comparisons.</li>
</ul>`,
        codeExamples: [
          {
            title: "Locator Schema for scanned elements",
            description: "XML representation of a scanned element module mapping Woolworths checkout controls",
            typescript: `<!-- Scanned element in Woolworths module -->
<XModuleAttribute Name="ScanRewardsBtn">
  <TechnicalId>
    <IdentifyByProperty Name="HtmlId" Value="rewards-loyalty-btn" />
    <IdentifyByProperty Name="TagName" Value="BUTTON" />
    <Anchor ElementName="CheckoutHeader" />
  </TechnicalId>
</XModuleAttribute>`
          }
        ]
      },
      {
        id: "l3-s5-s4",
        title: "TBox Execution Framework Internals",
        content: `<p>Under the hood, Tosca's newer execution engine is the **TBox Framework**. TBox acts as the communication runtime, mapping modular actions to browser engines using standardized drivers.</p>

<h4>TBox Execution Steps</h4>
<ol>
  <li><strong>Parsing:</strong> TBox parses the test steps and parameters from the Commander workspace database.</li>
  <li><strong>Resolution:</strong> It maps the test steps to the technical attributes defined in the referenced Module.</li>
  <li><strong>Driver Dispatch:</strong> It dispatches the interaction (e.g. click, hover) to the browser engine using native drivers (similar to WebDriver drivers).</li>
  <li><strong>Assertion:</strong> It verifies the expected outcome against the response state, and updates the Commander database.</li>
</ol>`,
        codeExamples: [
          {
            title: "TBox Action Logs",
            description: "Verifying TBox element matching logs during checkout",
            typescript: `// TBox execution logs:
// [TBox] Start execution of Step: 'Input Postcode'
// [TBox] Mapping module attribute: 'Postcode Input'
// [TBox] Technical ID resolved: ByProperty: 'HtmlId' = 'postcode-input-field'
// [TBox] Element located successfully. Bounding Box: (450, 220)
// [TBox] Sending keystroke action: '2000'
// [TBox] Step 'Input Postcode' completed with status: PASSED`
          }
        ]
      },
      {
        id: "l3-s5-s5",
        title: "Reusable Test Step Blocks (Libraries)",
        content: `<p>To scale enterprise test suites, common flows (like logging in or completing checkout) must be reusable. In script-based frameworks, this is achieved using helper functions; in Tosca, we use **Reusable Test Step Blocks**.</p>

<h4>Decoupled Test Modules</h4>
<p>You construct a common flow as a Reusable Test Step Block and drag it into your test cases. If the flow's steps update in the future, you update the block in exactly **one place**, and all referencing test cases are automatically updated.</p>`,
        codeExamples: [
          {
            title: "Reusable Test Step block hierarchy",
            description: "Conceptual mapping of modular steps for Coles logins",
            typescript: `// ============================================
// REUSABLE BLOCK: Coles Common Login Flow
// ============================================
// 1. Navigate to 'https://www.coles.com.au/login'
// 2. Drag Module: 'Coles Login Page'
//    - Input Attribute: 'Email address'  ===> {Parameters.Email}
//    - Input Attribute: 'Password'       ===> {Parameters.Password}
// 3. Drag Module: 'Login Button'
//    - Click Attribute: 'Log in'         ===> {Action.Input}
// 
// Referencing Test Cases simply drag this block and pass distinct values!`
          }
        ]
      },
      {
        id: "l3-s5-s6",
        title: "Tosca Architecture Rules for Enterprise Suites",
        content: `<p>To build a maintainable, high-trust Tosca automation suite, follow these architectural rules:</p>
<ol>
  <li><strong>Avoid identifying by Index:</strong> Index-based locators are highly fragile and break on minor UI structural changes. Identify elements by stable Properties or Anchors instead.</li>
  <li><strong>Keep Modules highly cohesive:</strong> Ensure each module represents a single, well-defined page or component rather than a massive collection of unrelated elements.</li>
  <li><strong>Adopt Reusable Step Blocks:</strong> Centralize common workflows in libraries to reduce duplication and maintenance overhead.</li>
</ol>`,
        codeExamples: [
          {
            title: "Ideal Module and Reusable Block Structure",
            description: "Resilient modular checkout step structure",
            typescript: `// ============================================
// IDEAL SCHEME:
// ============================================
// Coles Suite Workspace
//  ├── Reusable Step Blocks
//  │    └── Coles-Login-Block (Parameters: Email, Password)
//  ├── Modules
//  │    ├── Coles-Home-Module (Resilient anchors)
//  │    └── Coles-Checkout-Module (Identify by Stable properties)
//  └── Test Cases
//       ├── Test-NSW-User (Calls Coles-Login-Block)
//       └── Test-VIC-User (Calls Coles-Login-Block)`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F3AF}",
      title: "The Lego Brick Blueprint",
      analogy: "Think of script-based frameworks like drawing a complete picture by hand: you must manually draft every single line and coordinate (writing code). Tosca Model-Based automation is like building with Lego Bricks. First, you create the blocks (Modules) by scanning the application's elements using XScan. Once your Lego bricks are built, you construct your test cases by snapping them together (drag-and-drop), and pouring in different colors of paint (test data parameters). If an element changes, you don't redraw the entire picture; you simply reshape that single Lego brick's technical mold.",
      explanation: "Tricentis Tosca separates UI structures (Modules) from test scenarios (Test Cases) using a model-based paradigm. Modules are captured using XScan and run using the TBox execution framework, completely bypassing the need for manual scripting."
    },
    interviewQuestions: [
      {
        id: "l3-s5-q1",
        question: "Explain the difference between Model-Based Automation in Tosca and Script-Based Testing in Selenium.",
        answer: `<p>In **Script-Based Testing** (e.g. Selenium), element locators and execution steps are written in code files (Java/C#). **Model-Based Automation** (Tosca) separates the UI structure (the Model) from the test steps (the Scenario). Element attributes are captured as **Modules** using the XScan engine, and test cases are constructed by dragging and dropping these modules and entering test data, completely bypassing the need for manual scripting.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q2",
        question: "List the 4 core components of Tricentis Tosca's enterprise architecture.",
        answer: `<p>The 4 core components of Tosca's enterprise architecture are:</p>
<ul>
  <li><strong>Tosca Commander:</strong> The primary graphical user interface used to construct, manage, and execute test cases.</li>
  <li><strong>Common Repository:</strong> A shared SQL database (MS SQL, Oracle) where all modules, test cases, and execution logs are stored and shared across team workspaces.</li>
  <li><strong>Tosca Executor:</strong> The runtime engine that receives instructions from the Commander and executes them natively on target environments.</li>
  <li><strong>TBox Framework:</strong> The underlying execution engine that manages element locator resolution and action execution.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q3",
        question: "What is XScan in Tosca, and what primary locator properties does it capture?",
        answer: `<p><strong>XScan</strong> is the element scanning engine in Tosca. It scans the target page's DOM tree and captures the technical attributes of UI elements (such as <code>Id</code>, <code>Name</code>, <code>Class</code>, and <code>TagName</code>) to construct reusable Modules.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q4",
        question: "What are Reusable Test Step Blocks in Tosca, and why are they used?",
        answer: `<p><strong>Reusable Test Step Blocks</strong> are modular libraries containing common workflows (like logging in or completing checkout). They are drag-and-dropped into test cases to promote reuse. If a step in the workflow updates in the future, you update the block in exactly **one place**, and all referencing test cases are automatically updated.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q5",
        question: "Explain the difference between Classic engines and the TBox framework in Tosca.",
        answer: `<p><strong>Classic Engines</strong> were Tosca's legacy execution engines, written in VB6 and limited to synchronous, single-platform execution. The **TBox Framework** is Tosca's modern execution engine, written in C# and .NET, which supports multi-platform testing, parallel execution, API integrations, and robust object mapping.</p>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q6",
        question: "How do you execute Tosca test suites from the command line using TCShell?",
        answer: `<p>You execute test suites from the command line using the <code>tcshell.exe</code> executable, passing the path to the workspace file and the name of the execution entry point.</p>
<pre><code class="language-typescript">tcshell.exe -workspace "C:\\Workspace.tws" -execute "Run Regression"</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-s5-q7",
        question: "How does XScan's 'Identify by Anchor' strategy locate dynamic elements, and when should you use it?",
        answer: `<p>The **Identify by Anchor** strategy locates an element relative to a stable nearby element (the anchor) in the DOM tree. You should use it when automating dynamic tables or forms where element IDs or class names change dynamically, but their position relative to a stable header or label remains consistent.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q8",
        question: "Explain the different between buffering a value and using a standard variable inside a Tosca test step.",
        answer: `<p>In Tosca, **Variables** are static parameters defined in the test case or configuration before execution. **Buffers** are dynamic parameters created and written to *during* test execution (e.g. capturing an order ID from a checkout page using the <code>{Buffer.OrderId}</code> syntax) to pass data between test steps dynamically.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q9",
        question: "What is the ActionProperty configuration parameter in a TBox Module Attribute, and what does it control?",
        answer: `<p>The <strong><code>ActionProperty</code></strong> parameter specifies which technical property of an element TBox should interact with (e.g. setting it to <code>InnerText</code> to extract text, or <code>Visible</code> to assert visibility), directing the driver to execute the correct action at the protocol layer.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q10",
        question: "Explain the different between standard workspaces and multi-user workspaces in Tosca's repository design.",
        answer: `<p>**Standard Workspaces** are single-user repositories stored locally as local files (<code>.tws</code>). **Multi-User Workspaces** connect to a centralized SQL database repository. Users must check out (lock) elements to edit them and check them in (unlock) to sync changes, enabling teams to collaborate without overwriting each other's work.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q11",
        question: "How do you implement dynamic parameters (like Postcode or Store ID) inside a Reusable Test Step Block?",
        answer: `<p>You define input parameters (e.g. <code>{PL[Postcode]}</code>) inside the Reusable Test Step Block. When you drag the block into a test case, Tosca prompts you to enter the parameter values, allowing different tests to share the same execution logic with different data sets.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q12",
        question: "What is the role of the Steering Parameter in TBox Module Attributes?",
        answer: `<p><strong>Steering Parameters</strong> provide metadata to the TBox execution engine, directing how it should steer or interact with an element (e.g. setting <code>ImplicitWait</code> parameters or custom timeouts) bypassing default engine configurations.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-s5-q13",
        question: "Deconstruct how the TBox engine resolves dynamic locators at the DOM layer during test execution.",
        answer: `<p>During execution:</p>
<ol>
  <li>TBox retrieves the technical attributes defined in the referenced Module.</li>
  <li>It queries the browser's accessibility or DOM API using native driver commands.</li>
  <li>If multiple matching elements are found, TBox evaluates anchor relationships or index parameters to resolve the correct element.</li>
  <li>If no matching element is located within the timeout window, TBox throws a <code>VerificationError</code> and terminates the step.</li>
</ol>`,
        difficulty: "advanced"
      },
      {
        id: "l3-s5-q14",
        question: "How do you configure Tosca Distributed Execution (DEX) to run parallel tests across multiple remote agents?",
        answer: `<p>You set up **Tosca Distributed Execution (DEX)** by configuring a central **DEX Server** and registering multiple **Remote Agents**. When a test execution is triggered from the Commander, the DEX Server partitions the test cases and distributes them across the registered agents, which execute them in parallel and report results back to the server.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-s5-q15",
        question: "How do you implement database validations inside a Tosca test case using the TBox Database Engine?",
        answer: `<p>You drag and drop the standard **TBox Database Module** into your test case, configure the database connection string and credentials, enter your SQL query in the step, and use buffer parameters to capture or assert the returned query results.</p>
<pre><code class="language-typescript">Connection String: "jdbc:sqlserver://coles-staging.db.au"
SQL Statement: "SELECT Top 1 OrderID FROM Orders WHERE Postcode = '2000'"
Action: 'Select', Buffer: 'OrderId'</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-s5-q16",
        question: "Compare the performance of Tosca DEX sharding routing algorithms with Playwright's native sharding command lines.",
        answer: `<p><strong>Tosca DEX</strong> uses a central server and SQL database to distribute and orchestrate test execution, introducing network overhead and latency. **Playwright sharding** is executed directly at the command-line level without requiring a central server or database, allowing tests to run with zero network overhead in parallel pipelines.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-s5-q17",
        question: "How do you automate web-based Shadow DOM element components inside a Tosca TBox Module?",
        answer: `<p>You configure custom steering parameters (such as <code>SteeringParam: ShadowDOM</code>) inside the Module Attribute in the Commander. This directs the TBox engine to traverse the page's shadow roots automatically during element resolution.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-s5-q18",
        question: "What are the key architectural trade-offs of adopting a Model-Based automation framework in a large enterprise?",
        answer: `<p>The key trade-offs of adopting **Model-Based Automation** are:</p>
<ul>
  <li><strong>Pros:</strong> Bypasses manual scripting, making it accessible to non-technical team members; centralizes element locator maintenance in Modules, reducing maintenance debt.</li>
  <li><strong>Cons:</strong> Proprietary licensing costs (Tricentis Tosca); steep learning curve for developers accustomed to writing code; limited flexibility compared to writing custom scripts in Playwright or Selenium.</li>
</ul>`,
        difficulty: "advanced"
      }
    ]
  }
];
