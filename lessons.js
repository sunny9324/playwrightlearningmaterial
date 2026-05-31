/* ============================================================
   PLAYWRIGHT LEARNING PORTAL — Curriculum Database
   100% Playwright-Focused | TypeScript
   Full content: Lessons 1-10
   ============================================================ */

const LESSONS_DATA = [

  // ================================================================
  //  LESSON 1 — Mastering Playwright Locators
  // ================================================================
  {
    id: 1,
    title: "Mastering Playwright Locators",
    subtitle: "Find Any Element with Precision, Resilience, and Accessibility",
    category: "basics",
    icon: "\u{1F3AF}",
    objectives: [
      "Understand the Playwright locator reliability pyramid and why user-facing locators are preferred",
      "Master getByRole, getByText, getByLabel, getByTestId, and other built-in locator APIs",
      "Use Playwright\u2019s CSS extensions like :has-text(), :has(), :visible, and the >> piercing combinator",
      "Apply locator composition with filter(), nth(), first(), last(), and has/hasNot options",
      "Pierce Shadow DOMs automatically and handle dynamic elements without explicit waits",
      "Identify and eliminate anti-pattern locators that cause test fragility"
    ],
    estimatedTime: "60 min",

    sections: [

      // --- Section 1 ---
      {
        id: "l1-s1",
        title: "The Locator Reliability Pyramid",
        content: `<p>Every interaction your Playwright test performs \u2014 clicking, typing, asserting \u2014 begins with <strong>finding the right element</strong>. Your locator strategy determines whether your test suite is rock-solid or a flaky nightmare. Playwright\u2019s documentation explicitly recommends a hierarchy of locator reliability:</p>

<h4>The Pyramid (Most Reliable \u2192 Least Reliable)</h4>
<ul>
  <li><strong>1. User-Facing Locators</strong> (<code>getByRole</code>, <code>getByLabel</code>, <code>getByText</code>) \u2014 Mirror how real users and assistive technologies find elements. Tied to <em>semantics</em>, not implementation.</li>
  <li><strong>2. Test IDs</strong> (<code>getByTestId</code>) \u2014 Explicit hooks added for automation. Decoupled from styling, content, and structure. The gold standard when user-facing locators aren\u2019t sufficient.</li>
  <li><strong>3. CSS Selectors</strong> (<code>page.locator('css=...')</code>) \u2014 Flexible but can be coupled to styling. Use attribute selectors (<code>[data-state="active"]</code>) over class names.</li>
  <li><strong>4. XPath</strong> (<code>page.locator('xpath=...')</code>) \u2014 Most powerful for complex DOM traversals but most fragile when used as absolute paths.</li>
</ul>

<blockquote>Playwright Principle: "Query elements the way a user would." If a user finds a button by its visible text "Sign In", your test should too \u2014 via <code>getByRole('button', { name: 'Sign In' })</code>. This makes tests resilient to implementation changes and also validates your app\u2019s accessibility.</blockquote>

<h4>Why This Matters</h4>
<p>Fragile locators (auto-generated classes like <code>.css-1a2b3c</code>, absolute XPaths like <code>/html/body/div[3]/form/input[2]</code>) are the <strong>#1 cause of test maintenance burden</strong>. Studies show that 80% of test maintenance effort is spent fixing broken locators after UI refactors that have zero impact on functionality.</p>

<p>Playwright\u2019s user-facing locators solve this by targeting elements through their <strong>accessible role and name</strong> \u2014 attributes that only change when the actual user experience changes. If your locator breaks, it means something a real user would notice changed too.</p>`,

        codeExamples: [
          {
            title: "Fragile vs. Resilient Locators in Playwright",
            description: "Replacing anti-pattern locators with production-grade alternatives",
            typescript: `import { test, expect } from '@playwright/test';

test('demonstrate locator reliability levels', async ({ page }) => {
  await page.goto('https://app.example.com/login');

  // \u274C FRAGILE: Auto-generated CSS class (breaks on every build)
  await page.locator('.css-1a2b3c').click();

  // \u274C FRAGILE: Absolute XPath (breaks on any DOM restructuring)
  await page.locator('xpath=/html/body/div[3]/form/div[2]/button').click();

  // \u274C FRAGILE: Styling class (changes when designer updates theme)
  await page.locator('.btn-primary.mt-4').click();

  // \u2705 GOOD: Test ID (stable, explicit, decoupled from UI)
  await page.getByTestId('submit-login-btn').click();

  // \u2705 BETTER: User-facing role locator (semantic, accessible)
  await page.getByRole('button', { name: 'Sign In' }).click();

  // \u2705 BEST: Label-based locator (mirrors user behavior)
  await page.getByLabel('Email Address').fill('user@example.com');
  await page.getByLabel('Password').fill('SecurePass123!');
  await page.getByRole('button', { name: 'Sign In' }).click();

  // \u2705 Verify success using heading role
  await expect(
    page.getByRole('heading', { name: 'Welcome back!' })
  ).toBeVisible();
});`
          }
        ]
      },

      // --- Section 2 ---
      {
        id: "l1-s2",
        title: "User-Facing Locators: The Playwright Way",
        content: `<p>Playwright\u2019s <strong>user-facing locators</strong> are the crown jewel of its API. They locate elements the way a user or screen reader would \u2014 by role, text, label, placeholder, or alt text. This is not just a convenience feature; it\u2019s an architectural philosophy that makes tests <em>inherently resilient</em>.</p>

<h4>The Core User-Facing Locators</h4>
<ul>
  <li><code>page.getByRole(role, { name })</code> \u2014 The <strong>#1 recommended locator</strong>. Matches by ARIA role and accessible name. Works with buttons, links, headings, textboxes, checkboxes, comboboxes, dialogs, and more.</li>
  <li><code>page.getByText(text, { exact? })</code> \u2014 Matches by visible text content. Supports substring matching (default) or exact matching.</li>
  <li><code>page.getByLabel(label)</code> \u2014 Targets form controls by their associated <code>&lt;label&gt;</code> text. Perfect for forms.</li>
  <li><code>page.getByPlaceholder(text)</code> \u2014 Uses the placeholder attribute. Best for inputs without visible labels.</li>
  <li><code>page.getByTestId(testId)</code> \u2014 Uses the <code>data-testid</code> attribute (configurable via <code>testIdAttribute</code> in config). The fallback when no user-facing locator works.</li>
  <li><code>page.getByAltText(text)</code> \u2014 Finds images by their alt text. Essential for image-heavy UIs.</li>
  <li><code>page.getByTitle(text)</code> \u2014 Locates elements by their <code>title</code> attribute.</li>
</ul>

<h4>ARIA Roles Cheat Sheet</h4>
<p>Common roles for <code>getByRole()</code>:</p>
<ul>
  <li><code>'button'</code> \u2014 <code>&lt;button&gt;</code>, <code>&lt;input type="submit"&gt;</code>, elements with <code>role="button"</code></li>
  <li><code>'link'</code> \u2014 <code>&lt;a href="..."&gt;</code> elements</li>
  <li><code>'textbox'</code> \u2014 <code>&lt;input type="text"&gt;</code>, <code>&lt;textarea&gt;</code></li>
  <li><code>'checkbox'</code> / <code>'radio'</code> \u2014 Toggle controls</li>
  <li><code>'combobox'</code> \u2014 <code>&lt;select&gt;</code> and custom dropdowns</li>
  <li><code>'heading'</code> \u2014 <code>&lt;h1&gt;</code> through <code>&lt;h6&gt;</code> (filter with <code>{ level: 2 }</code>)</li>
  <li><code>'listitem'</code> \u2014 <code>&lt;li&gt;</code> elements</li>
  <li><code>'dialog'</code> \u2014 Modal dialogs</li>
  <li><code>'navigation'</code> \u2014 <code>&lt;nav&gt;</code> elements</li>
  <li><code>'row'</code> / <code>'cell'</code> \u2014 Table rows and cells</li>
</ul>

<h4>Why getByRole() is King</h4>
<p><code>getByRole()</code> is recommended as the <strong>primary locator</strong> because it simultaneously validates two things: (1) your test finds the right element, and (2) your application has correct accessibility semantics. If <code>getByRole('button', { name: 'Submit' })</code> fails, it might mean the element isn\u2019t accessible to screen readers either \u2014 catching an accessibility bug for free.</p>`,

        codeExamples: [
          {
            title: "Complete Registration Form with User-Facing Locators",
            description: "Production-grade form interaction using every user-facing locator type",
            typescript: `import { test, expect } from '@playwright/test';

test('complete user registration with all locator types', async ({ page }) => {
  await page.goto('https://app.example.com/register');

  // getByLabel \u2014 form inputs associated with <label> elements
  await page.getByLabel('Full Name').fill('Jane Doe');
  await page.getByLabel('Email Address').fill('jane@company.com');
  await page.getByLabel('Password').fill('SecureP@ss2024!');
  await page.getByLabel('Confirm Password').fill('SecureP@ss2024!');

  // getByPlaceholder \u2014 inputs without labels
  await page.getByPlaceholder('Enter referral code').fill('FRIEND2024');

  // getByRole('combobox') \u2014 select dropdown by accessible name
  await page.getByRole('combobox', { name: 'Account Type' }).selectOption('business');

  // getByRole('checkbox') \u2014 check a checkbox
  await page.getByRole('checkbox', { name: /terms and conditions/i }).check();

  // getByRole('button') \u2014 click submit
  await page.getByRole('button', { name: 'Create Account' }).click();

  // getByRole('heading') with level \u2014 verify success heading
  await expect(
    page.getByRole('heading', { name: 'Welcome, Jane!', level: 1 })
  ).toBeVisible();

  // getByText \u2014 verify confirmation message
  await expect(
    page.getByText('Your account has been created successfully')
  ).toBeVisible();

  // getByTestId \u2014 verify internal data that has no user-facing text
  await expect(page.getByTestId('account-id')).not.toBeEmpty();

  // getByAltText \u2014 verify profile avatar
  await expect(page.getByAltText('Jane Doe profile picture')).toBeVisible();
});`
          },
          {
            title: "getByRole() Advanced Options",
            description: "Using role locator options: exact, checked, disabled, expanded, pressed, selected, level",
            typescript: `import { test, expect } from '@playwright/test';

test('getByRole advanced filtering options', async ({ page }) => {
  await page.goto('https://app.example.com/settings');

  // Filter by checked state \u2014 find only checked checkboxes
  const enabledNotifications = page.getByRole('checkbox', {
    name: 'Email Notifications',
    checked: true,
  });
  await expect(enabledNotifications).toBeVisible();

  // Filter by disabled state \u2014 find disabled buttons
  const disabledBtn = page.getByRole('button', {
    name: 'Delete Account',
    disabled: true,
  });
  await expect(disabledBtn).toBeVisible();

  // Filter by expanded state \u2014 find open accordion
  const expandedSection = page.getByRole('button', {
    name: 'Privacy Settings',
    expanded: true,
  });
  await expect(expandedSection).toBeVisible();

  // Exact name matching \u2014 distinguish "Log In" from "Log In with Google"
  await page.getByRole('button', { name: 'Log In', exact: true }).click();

  // Heading with specific level
  await expect(
    page.getByRole('heading', { level: 2, name: 'Account Settings' })
  ).toBeVisible();

  // Find a specific tab in a tablist
  await page.getByRole('tab', { name: 'Security', selected: false }).click();
});`
          }
        ]
      },

      // --- Section 3 ---
      {
        id: "l1-s3",
        title: "CSS Selectors & Playwright Extensions",
        content: `<p>While user-facing locators should be your first choice, CSS selectors remain essential for targeting elements by their technical attributes, structure, or state. Playwright extends standard CSS with powerful <strong>custom pseudo-classes</strong> that are unavailable in browsers or other testing tools.</p>

<h4>Standard CSS Selectors for Testing</h4>
<ul>
  <li><strong>Attribute selectors</strong>: <code>[data-state="active"]</code>, <code>[aria-expanded="true"]</code>, <code>[href*="checkout"]</code></li>
  <li><strong>Combinators</strong>: <code>A > B</code> (child), <code>A + B</code> (adjacent sibling), <code>A ~ B</code> (general sibling)</li>
  <li><strong>Pseudo-classes</strong>: <code>:nth-child(n)</code>, <code>:first-child</code>, <code>:last-child</code>, <code>:not(.disabled)</code>, <code>:checked</code></li>
</ul>

<h4>Playwright\u2019s Custom CSS Extensions</h4>
<p>These are <strong>Playwright-only</strong> extensions that do not work in browser DevTools:</p>
<ul>
  <li><code>:has-text("Submit")</code> \u2014 Matches elements containing the specified text (including descendants)</li>
  <li><code>:has(selector)</code> \u2014 Matches elements that contain a descendant matching the inner selector</li>
  <li><code>:is(selector1, selector2)</code> \u2014 Matches elements that match any of the listed selectors</li>
  <li><code>:visible</code> \u2014 Matches only visible elements (non-zero bounding box)</li>
  <li><code>>></code> (piercing combinator) \u2014 Crosses Shadow DOM boundaries</li>
  <li><code>:text("Submit")</code> \u2014 Matches elements whose direct text content matches</li>
  <li><code>:text-is("Submit")</code> \u2014 Exact text match variant</li>
</ul>

<h4>The Layout Pseudo-Classes</h4>
<p>Playwright also provides <strong>layout-based selectors</strong> for visual positioning (Playwright 1.33+):</p>
<ul>
  <li><code>:left-of(selector)</code> \u2014 Elements to the left of the target</li>
  <li><code>:right-of(selector)</code> \u2014 Elements to the right</li>
  <li><code>:above(selector)</code> \u2014 Elements above the target</li>
  <li><code>:below(selector)</code> \u2014 Elements below the target</li>
  <li><code>:near(selector)</code> \u2014 Elements within 50px of the target</li>
</ul>

<blockquote>Pro Tip: You can combine Playwright\u2019s custom pseudo-classes with standard CSS. For example: <code>div.card:has-text("MacBook"):visible</code> finds only visible cards containing "MacBook".</blockquote>`,

        codeExamples: [
          {
            title: "Playwright CSS Extensions in Action",
            description: "Using :has-text, :has, :visible, and layout pseudo-classes",
            typescript: `import { test, expect } from '@playwright/test';

test('CSS extensions for complex element targeting', async ({ page }) => {
  await page.goto('https://shop.example.com/products');

  // :has-text() \u2014 find a card containing specific text
  const macbookCard = page.locator('.product-card:has-text("MacBook Pro")');
  await expect(macbookCard).toBeVisible();

  // :has() \u2014 find cards that contain an "In Stock" badge
  const inStockCards = page.locator('.product-card:has(.badge:has-text("In Stock"))');
  console.log('In stock products:', await inStockCards.count());

  // :visible \u2014 only target visible elements (ignore hidden ones)
  const visibleErrors = page.locator('.error-message:visible');
  await expect(visibleErrors).toHaveCount(0);

  // Combine :has-text with :visible for precision
  const visibleMacbook = page.locator('.product-card:has-text("MacBook"):visible');
  await visibleMacbook.getByRole('button', { name: 'Add to Cart' }).click();

  // Attribute selectors for state-driven elements
  const activeTab = page.locator('[role="tab"][aria-selected="true"]');
  await expect(activeTab).toHaveText('Featured');

  // :nth-child for positional selection in lists
  const thirdProduct = page.locator('.product-card:nth-child(3)');
  await expect(thirdProduct.locator('.product-title')).toBeVisible();

  // Adjacent sibling combinator: label + input pattern
  const passwordInput = page.locator('label:has-text("Password") + input');
  await passwordInput.fill('SecurePass!');

  // Layout pseudo: find price to the right of product name
  const price = page.locator(':right-of(:text("MacBook Pro"))').locator('.price').first();
  await expect(price).toContainText('$');
});`
          }
        ]
      },

      // --- Section 4 ---
      {
        id: "l1-s4",
        title: "XPath in Playwright: When You Need It",
        content: `<p>While Playwright recommends user-facing and CSS locators for most cases, <strong>XPath</strong> remains valuable for one specific scenario: when you need to <strong>traverse the DOM upward</strong> (to ancestors) or <strong>sideways</strong> (to siblings). CSS can only go downward; XPath can go in any direction.</p>

<h4>When to Use XPath in Playwright</h4>
<ul>
  <li><strong>Ancestor traversal</strong>: "Find the table row that contains this specific cell"</li>
  <li><strong>Sibling navigation</strong>: "Find the price in the column next to the product name"</li>
  <li><strong>Complex text predicates</strong>: <code>normalize-space()</code>, <code>contains()</code>, <code>starts-with()</code></li>
  <li><strong>Legacy DOM structures</strong> without semantic HTML or test IDs</li>
</ul>

<h4>Essential XPath Axes</h4>
<ul>
  <li><code>ancestor::</code> \u2014 Travel up (parent, grandparent, etc.)</li>
  <li><code>following-sibling::</code> \u2014 Siblings after the current node</li>
  <li><code>preceding-sibling::</code> \u2014 Siblings before the current node</li>
  <li><code>parent::</code> \u2014 Direct parent only</li>
</ul>

<h4>Essential XPath Functions</h4>
<ul>
  <li><code>contains(text(), 'partial')</code> \u2014 Partial text matching</li>
  <li><code>normalize-space()</code> \u2014 Strips whitespace for clean comparisons</li>
  <li><code>starts-with(@attr, 'prefix')</code> \u2014 Prefix matching for dynamic attributes</li>
  <li><code>not()</code> \u2014 Boolean negation</li>
</ul>

<blockquote>Rule of Thumb: If you can express it with <code>getByRole()</code>, <code>getByText()</code>, or Playwright CSS extensions, prefer those. Use XPath only when you need directional traversal that CSS cannot express. In Playwright, XPath locators still benefit from auto-waiting.</blockquote>`,

        codeExamples: [
          {
            title: "XPath for Table Data Extraction",
            description: "Using XPath axes to navigate relationships between table cells",
            typescript: `import { test, expect } from '@playwright/test';

test('XPath axes for navigating data tables', async ({ page }) => {
  await page.goto('https://admin.example.com/orders');

  // Find the price in the column NEXT TO "MacBook Pro"
  const price = page.locator(
    '//td[normalize-space()="MacBook Pro"]/following-sibling::td[1]'
  );
  await expect(price).toContainText('$2,499');

  // Find the "Edit" button in the SAME ROW as "MacBook Pro"
  const editBtn = page.locator(
    '//td[contains(text(),"MacBook Pro")]/ancestor::tr//button[text()="Edit"]'
  );
  await editBtn.click();

  // Find error message near a specific input field
  const emailError = page.locator(
    '//input[@name="email"]/following-sibling::span[contains(@class,"error")]'
  );
  await expect(emailError).toHaveText('Invalid email format');

  // Use starts-with for dynamically generated IDs
  const dynamicDropdown = page.locator(
    '//select[starts-with(@id,"category-")]'
  );
  await dynamicDropdown.selectOption('Electronics');

  // However, the PREFERRED Playwright approach for most of these:
  // Instead of XPath, use getByRole + filter composition:
  const row = page.getByRole('row').filter({ hasText: 'MacBook Pro' });
  await row.getByRole('button', { name: 'Edit' }).click();
  // ^ This is more readable and equally reliable!
});`
          }
        ]
      },

      // --- Section 5 ---
      {
        id: "l1-s5",
        title: "Locator Composition: Chaining, Filtering & nth-Selection",
        content: `<p>Real-world UIs rarely have a unique identifier for every element. <strong>Locator composition</strong> \u2014 narrowing down results by chaining, filtering, and combining locators \u2014 is what separates a junior from a senior Playwright engineer.</p>

<h4>Playwright\u2019s Composition API</h4>
<ul>
  <li><code>locator.filter({ hasText: '...' })</code> \u2014 Narrows to elements containing specific text (in self or descendants).</li>
  <li><code>locator.filter({ has: page.getByRole(...) })</code> \u2014 Narrows to elements that <em>contain</em> a child matching another locator.</li>
  <li><code>locator.filter({ hasNot: ... })</code> \u2014 Excludes elements containing a specific child.</li>
  <li><code>locator.filter({ hasNotText: '...' })</code> \u2014 Excludes elements containing specific text.</li>
  <li><code>locator.nth(index)</code> \u2014 Zero-based index from the matched set.</li>
  <li><code>locator.first()</code> / <code>locator.last()</code> \u2014 Shorthand for <code>.nth(0)</code> and last element.</li>
  <li><code>locator.locator(child)</code> \u2014 Scope a search within another locator\u2019s subtree.</li>
  <li><code>locator.and(otherLocator)</code> \u2014 Match elements that satisfy BOTH locators (intersection).</li>
  <li><code>locator.or(otherLocator)</code> \u2014 Match elements that satisfy EITHER locator (union).</li>
</ul>

<h4>The Power of filter() + has</h4>
<p>The <code>filter({ has: ... })</code> pattern is incredibly powerful because it lets you identify a <strong>parent container</strong> by the presence of a <strong>specific child element</strong>, then interact with a <em>different</em> child. This is the Playwright-idiomatic replacement for XPath ancestor traversal.</p>

<blockquote>Key Insight: All composed locators participate in Playwright\u2019s auto-waiting and auto-retry engine. This means filter conditions are re-evaluated on each retry, making compositions inherently resilient to dynamic DOM changes.</blockquote>`,

        codeExamples: [
          {
            title: "Locator Composition for a Product Catalog",
            description: "Filtering, chaining, and scoping to target specific product cards",
            typescript: `import { test, expect } from '@playwright/test';

test('locator composition for product catalog', async ({ page }) => {
  await page.goto('https://shop.example.com/products');

  // Get ALL product cards
  const allCards = page.locator('.product-card');

  // filter({ hasText }) \u2014 narrow to card containing "Wireless Mouse"
  const mouseCard = allCards.filter({ hasText: 'Wireless Mouse' });

  // filter({ has }) \u2014 further narrow to cards with "In Stock" badge
  const inStockMouse = mouseCard.filter({
    has: page.locator('.badge', { hasText: 'In Stock' }),
  });

  // Scope a locator WITHIN the filtered card
  await inStockMouse.getByRole('button', { name: 'Add to Cart' }).click();

  // filter({ hasNot }) \u2014 exclude out-of-stock cards
  const availableCards = allCards.filter({
    hasNot: page.locator('.badge', { hasText: 'Out of Stock' }),
  });
  console.log('Available products:', await availableCards.count());

  // filter({ hasNotText }) \u2014 exclude cards mentioning "Refurbished"
  const newProducts = allCards.filter({ hasNotText: 'Refurbished' });

  // nth() \u2014 select by position (0-indexed)
  const secondProduct = allCards.nth(1);
  await expect(secondProduct.locator('.product-title')).toBeVisible();

  // first() / last() \u2014 boundary selection
  await expect(allCards.first()).toBeVisible();
  const lastProduct = allCards.last();
  await expect(lastProduct).toBeVisible();

  // and() \u2014 intersection: visible AND containing specific text
  const visibleMouse = page.locator('.product-card')
    .and(page.locator(':has-text("Wireless Mouse")'));
  await expect(visibleMouse).toBeVisible();

  // or() \u2014 union: find either the success OR error banner
  const banner = page.locator('.success-banner').or(page.locator('.error-banner'));
  await expect(banner).toBeVisible();

  // Chaining pattern: parent.locator(child) for scoped search
  const cartSection = page.locator('#shopping-cart');
  const cartItems = cartSection.getByRole('listitem');
  await expect(cartItems).toHaveCount(1);
});`
          }
        ]
      },

      // --- Section 6 ---
      {
        id: "l1-s6",
        title: "Shadow DOM, Dynamic Elements & Anti-Patterns",
        content: `<p>Playwright handles several historically painful scenarios with elegant, built-in solutions. Understanding these capabilities is critical for both real-world testing and interviews.</p>

<h4>Shadow DOM: Automatic Piercing</h4>
<p>Unlike other tools, Playwright\u2019s locators <strong>pierce Shadow DOM by default</strong>. You don\u2019t need any special syntax \u2014 <code>getByRole()</code>, <code>getByText()</code>, and CSS locators all look inside shadow roots automatically.</p>
<p>For cases where you need explicit shadow piercing in CSS, use the <code>>></code> combinator: <code>page.locator('my-component >> .internal-button')</code>.</p>

<h4>Dynamic Elements: No Problem</h4>
<p>Playwright locators are <strong>lazy</strong> \u2014 they don\u2019t resolve the element until you perform an action. This means:</p>
<ul>
  <li><strong>No StaleElementReferenceException</strong> \u2014 This Selenium-era problem does not exist in Playwright. Every action re-queries the DOM.</li>
  <li><strong>Auto-generated IDs</strong> \u2014 Use <code>getByRole()</code>, <code>getByLabel()</code>, or partial attribute matching <code>[id*="stable-part"]</code>.</li>
  <li><strong>Conditional elements</strong> \u2014 Use <code>waitFor()</code> for elements that appear/disappear based on app state.</li>
</ul>

<h4>Anti-Patterns to Avoid</h4>
<ul>
  <li><strong>\u274C page.waitForTimeout()</strong> \u2014 Never use hardcoded delays. Use auto-waiting actions or <code>expect()</code> assertions.</li>
  <li><strong>\u274C Absolute XPaths</strong> \u2014 <code>/html/body/div[1]/div/form/input</code> breaks on any DOM change.</li>
  <li><strong>\u274C Styling-dependent selectors</strong> \u2014 Classes like <code>.btn-primary</code>, <code>.text-red-500</code> are for styling, not identification.</li>
  <li><strong>\u274C Over-complex locators</strong> \u2014 If your locator is 100+ characters, simplify it or add a <code>data-testid</code>.</li>
  <li><strong>\u274C page.$()</strong> / <code>page.$$()</code> \u2014 These return ElementHandles (not Locators) and lose auto-waiting. Always prefer <code>page.locator()</code>.</li>
</ul>

<blockquote>Playwright Best Practice: Prefer <code>Locator</code> objects (from <code>page.locator()</code>, <code>page.getByRole()</code>, etc.) over <code>ElementHandle</code> objects (from <code>page.$()</code>). Locators are re-evaluated on every action; ElementHandles are static references that can go stale.</blockquote>`,

        codeExamples: [
          {
            title: "Shadow DOM, Dynamic Elements & Proper Patterns",
            description: "Handling modern web component challenges in Playwright",
            typescript: `import { test, expect } from '@playwright/test';

test('pierce Shadow DOM automatically', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Playwright locators pierce shadow roots by default!
  // If <my-header> has a shadow root containing <button>Settings</button>:
  await page.getByRole('button', { name: 'Settings' }).click();
  // \u2191 This works even though the button is inside a shadow root!

  // Explicit shadow piercing with CSS >> combinator
  const shadowBtn = page.locator('my-header >> button.settings');
  await shadowBtn.click();
});

test('handle dynamic and conditional elements', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Wait for a loading spinner to disappear
  await page.locator('.loading-spinner').waitFor({ state: 'hidden' });

  // Handle elements with dynamic IDs using partial attribute match
  await page.locator('[id*="user-profile"]').click();

  // Wait for a toast notification and verify it
  const toast = page.getByRole('alert');
  await expect(toast).toBeVisible({ timeout: 5000 });
  await expect(toast).toContainText('Settings saved');

  // Wait for toast to auto-dismiss
  await expect(toast).toBeHidden({ timeout: 8000 });

  // Handle lazy-loaded content (infinite scroll)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('.product-card').nth(19).waitFor();
});

test('Locator vs ElementHandle - why Locators win', async ({ page }) => {
  await page.goto('https://app.example.com/list');

  // \u274C ElementHandle: Static reference, can go stale
  const handle = await page.$('.item-title'); // Returns ElementHandle or null
  // If DOM re-renders, 'handle' is now invalid!

  // \u2705 Locator: Re-evaluated on every action, never stale
  const locator = page.locator('.item-title'); // Returns Locator (lazy)
  await expect(locator.first()).toBeVisible(); // Always fresh!
});`
          }
        ]
      }
    ],

    // ---- MEMORY HOOK ----
    memoryHook: {
      emoji: "\u{1F9ED}",
      title: "The GPS Navigation Analogy",
      analogy: "Playwright locators are like navigation systems. getByRole() is like exact GPS coordinates \u2014 precise, stable, and always correct. getByTestId() is like a street address \u2014 reliable and standardized. CSS selectors are like turn-by-turn directions \u2014 they work until a road is renamed. XPath is like describing a route using landmarks \u2014 powerful but fragile. And page.$() is like memorizing a single snapshot of the map \u2014 useless the moment anything changes.",
      explanation: "Use this in interviews when asked 'How do you choose locators?' Say: 'I follow the Playwright locator hierarchy. I always start with GPS-precision locators (getByRole, getByLabel) and only fall back to addresses (getByTestId) or directions (CSS/XPath) when needed. I never memorize snapshots (ElementHandles).'"
    },

    // ---- INTERVIEW QUESTIONS ----
    interviewQuestions: [
      {
        id: "l1-q1",
        question: "What is the recommended locator strategy in Playwright, and why?",
        answer: `<p>Playwright recommends <strong>user-facing locators</strong> as the primary strategy, with <code>getByRole()</code> being the #1 choice. This is recommended because user-facing locators (1) mirror how real users and assistive technologies find elements, (2) are inherently resilient to implementation changes like CSS refactors or DOM restructuring, and (3) simultaneously validate accessibility semantics. The full hierarchy is: <code>getByRole</code> > <code>getByLabel</code>/<code>getByText</code> > <code>getByTestId</code> > CSS selectors > XPath.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q2",
        question: "What is the difference between page.locator() and page.$() in Playwright?",
        answer: `<p><code>page.locator()</code> returns a <strong>Locator</strong> object that is lazy \u2014 it doesn\u2019t resolve the element until you perform an action. It re-queries the DOM on every interaction, participates in auto-waiting, and never goes stale. <code>page.$()</code> returns an <strong>ElementHandle</strong> (or null) that is a static reference to a DOM element at the moment of querying. ElementHandles can become stale if the DOM re-renders. The Playwright team strongly recommends always using <code>page.locator()</code> over <code>page.$()</code>.</p>
<pre><code class="language-typescript">// \u2705 Locator (recommended) \u2014 lazy, auto-waits, never stale
const btn = page.locator('.submit-btn');
await btn.click(); // re-queries DOM on each call

// \u274C ElementHandle \u2014 static snapshot, can go stale
const handle = await page.$('.submit-btn');
await handle?.click(); // may fail if DOM re-rendered</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l1-q3",
        question: "How does getByRole() work in Playwright? What arguments does it accept?",
        answer: `<p><code>getByRole(role, options)</code> locates elements by their ARIA role and accessible name. The <code>role</code> parameter is a string like <code>'button'</code>, <code>'link'</code>, <code>'textbox'</code>, <code>'heading'</code>, etc. The options object can include: <code>name</code> (accessible name, supports string or regex), <code>exact</code> (boolean for exact vs substring match), <code>checked</code>, <code>disabled</code>, <code>expanded</code>, <code>pressed</code>, <code>selected</code> (state filters), and <code>level</code> (for heading levels 1-6). It automatically considers implicit ARIA roles from HTML semantics (e.g., <code>&lt;button&gt;</code> has role <code>'button'</code>).</p>
<pre><code class="language-typescript">// Button by name
await page.getByRole('button', { name: 'Submit' }).click();
// Heading at level 2
await expect(page.getByRole('heading', { level: 2 })).toHaveText('Settings');
// Checked checkbox
const checked = page.getByRole('checkbox', { name: 'Newsletter', checked: true });</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l1-q4",
        question: "What is getByTestId() and how do you configure the attribute it uses?",
        answer: `<p><code>getByTestId()</code> locates elements by the <code>data-testid</code> attribute by default (e.g., <code>&lt;button data-testid="submit-btn"&gt;</code>). It\u2019s the recommended fallback when no user-facing locator is suitable. You can configure which attribute it uses via <code>testIdAttribute</code> in <code>playwright.config.ts</code>: <code>use: { testIdAttribute: 'data-qa' }</code>. This is useful when your team uses a different convention like <code>data-qa</code> or <code>data-cy</code>. The attribute is decoupled from styling, behavior, and content, making it extremely stable.</p>
<pre><code class="language-typescript">// Usage in test
await page.getByTestId('submit-login-btn').click();

// Configure custom attribute in playwright.config.ts
export default defineConfig({
  use: { testIdAttribute: 'data-qa' },
});</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l1-q5",
        question: "What is the difference between getByText() and getByLabel()?",
        answer: `<p><code>getByText()</code> matches any element by its <strong>visible text content</strong>, including buttons, paragraphs, divs \u2014 any element with text. It supports substring matching (default) and exact matching via <code>{ exact: true }</code>. <code>getByLabel()</code> specifically targets <strong>form controls</strong> associated with a <code>&lt;label&gt;</code> element, either via the <code>for</code> attribute or by nesting the input inside the label. Use <code>getByLabel()</code> for form fields (inputs, selects, textareas) and <code>getByText()</code> for non-form elements or when you need to match arbitrary visible text.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q6",
        question: "How does Playwright handle Shadow DOM for locators?",
        answer: `<p>Playwright locators <strong>pierce Shadow DOM boundaries by default</strong>. When you use <code>getByRole()</code>, <code>getByText()</code>, <code>getByTestId()</code>, or <code>page.locator()</code> with CSS, Playwright automatically looks inside shadow roots without any special syntax. For explicit CSS-based shadow piercing, you can use the <code>>></code> combinator: <code>page.locator('my-component >> .internal-button')</code>. This is a major advantage over browser-native <code>querySelectorAll()</code>, which cannot cross shadow boundaries. XPath locators in Playwright do NOT pierce shadow DOM \u2014 only CSS-based and built-in locators do.</p>`,
        difficulty: "basic"
      },
      {
        id: "l1-q7",
        question: "Explain the filter() method on Playwright locators. What options does it support?",
        answer: `<p><code>locator.filter()</code> narrows a locator\u2019s matched elements based on additional criteria. It accepts: <code>hasText</code> (string or regex \u2014 match elements containing this text), <code>hasNotText</code> (exclude elements containing text), <code>has</code> (another Locator \u2014 match elements containing a descendant matching this locator), and <code>hasNot</code> (exclude elements containing a matching descendant). Filters are <strong>chainable</strong> and participate in auto-waiting. The <code>has</code> option is particularly powerful for identifying parent containers by child content.</p>
<pre><code class="language-typescript">// Filter by text content
const card = page.locator('.card').filter({ hasText: 'Premium' });
// Filter by child element presence
const inStock = page.locator('.product').filter({
  has: page.locator('.badge', { hasText: 'In Stock' }),
});
// Exclude elements
const available = page.locator('.item').filter({ hasNotText: 'Sold Out' });</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q8",
        question: "What are the locator.and() and locator.or() methods? When would you use them?",
        answer: `<p><code>locator.and(otherLocator)</code> creates an <strong>intersection</strong> \u2014 it matches elements that satisfy BOTH the original locator AND the other locator. <code>locator.or(otherLocator)</code> creates a <strong>union</strong> \u2014 it matches elements satisfying EITHER locator. <code>.or()</code> is especially useful in assertions where multiple valid UI states exist, and <code>.and()</code> helps when no single selector is unique enough.</p>
<pre><code class="language-typescript">// and() \u2014 intersection: must be BOTH a button AND contain 'Submit'
const submitBtn = page.getByRole('button').and(page.getByText('Submit'));

// or() \u2014 union: wait for either success or error banner
const banner = page.locator('.success').or(page.locator('.error'));
await expect(banner).toBeVisible();</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q9",
        question: "What are Playwright's custom CSS pseudo-classes? Name at least five.",
        answer: `<p>Playwright extends CSS with pseudo-classes unavailable in browsers: (1) <code>:has-text("text")</code> \u2014 matches elements containing specified text in self or descendants; (2) <code>:has(selector)</code> \u2014 matches elements containing a descendant matching the selector; (3) <code>:visible</code> \u2014 matches only elements with non-zero bounding box; (4) <code>:text("text")</code> \u2014 matches elements with direct text nodes containing the text; (5) <code>:text-is("text")</code> \u2014 exact text match. Additionally, layout-based pseudo-classes like <code>:left-of()</code>, <code>:right-of()</code>, <code>:above()</code>, <code>:below()</code>, and <code>:near()</code> allow visual-position-based selection.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q10",
        question: "How would you locate elements inside an iframe in Playwright?",
        answer: `<p>Use <code>page.frameLocator(selector)</code> which returns a <code>FrameLocator</code> object. Chain any locator after it. For nested iframes, chain multiple <code>frameLocator()</code> calls. Unlike some tools that require switching context globally, Playwright\u2019s <code>FrameLocator</code> is scoped \u2014 you can interact with elements in multiple frames without switching back and forth. Frame locators also support all locator methods including <code>getByRole()</code>, <code>getByText()</code>, <code>filter()</code>, and participate fully in auto-waiting.</p>
<pre><code class="language-typescript">// Interact with element inside an iframe
await page.frameLocator('#payment-iframe')
  .getByRole('button', { name: 'Pay Now' })
  .click();

// Nested iframes
await page.frameLocator('#outer').frameLocator('#inner')
  .getByLabel('Card Number').fill('4111111111111111');</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q11",
        question: "How do you handle dynamically generated IDs or class names in Playwright?",
        answer: `<p>Several strategies: (1) <strong>Prefer user-facing locators</strong> that don\u2019t depend on IDs: <code>getByRole()</code>, <code>getByLabel()</code>, <code>getByText()</code>. (2) Use <strong>partial CSS attribute matching</strong>: <code>[id*="stable-part"]</code> or <code>[class*="product-card"]</code> to match the stable portion. (3) Use <code>getByTestId()</code> with stable <code>data-testid</code> attributes added by developers. (4) Use <strong>filter composition</strong> to identify elements by their relationships: <code>page.locator('.card').filter({ hasText: 'Expected Content' })</code>. Since Playwright locators are lazy and re-query the DOM on every action, dynamically changing attributes are handled gracefully without stale reference issues.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q12",
        question: "What is the difference between locator.first(), locator.nth(0), and locator.filter()?",
        answer: `<p><code>locator.first()</code> and <code>locator.nth(0)</code> are functionally identical \u2014 both select the first element from the matched set by position. <code>locator.last()</code> selects the last. <code>nth()</code> accepts a zero-based index for any position. <code>filter()</code> is fundamentally different: it narrows results by <strong>content or structure criteria</strong> (hasText, has child, etc.), not by position. Prefer <code>filter()</code> when possible because positional selection is fragile \u2014 if the order of elements changes, <code>nth(2)</code> breaks, but <code>filter({ hasText: 'Specific Item' })</code> remains correct.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l1-q13",
        question: "How does Playwright's locator auto-waiting work internally?",
        answer: `<p>When you call an action like <code>locator.click()</code>, Playwright performs <strong>actionability checks</strong> in a retry loop: (1) The element must be <strong>attached</strong> to the DOM. (2) It must be <strong>visible</strong> (non-zero bounding box, not hidden by CSS). (3) It must be <strong>stable</strong> (bounding box consistent across two animation frames \u2014 not animating). (4) It must be <strong>enabled</strong> (not disabled). (5) It must <strong>receive events</strong> (not obscured by a modal/overlay). If any check fails, Playwright re-queries the locator and retries from step 1 until the timeout. This is why locators are lazy \u2014 they resolve fresh on every retry attempt.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q14",
        question: "How would you create a custom selector engine in Playwright?",
        answer: `<p>Playwright supports custom selector engines via <code>selectors.register(name, script)</code>. You define a JavaScript object with <code>query(root, selector)</code> and optionally <code>queryAll(root, selector)</code> methods. For example, to create a <code>data-qa</code> engine: <code>await selectors.register('qa', { query: (root, selector) => root.querySelector(\`[data-qa="\${selector}"]\`) })</code>. Then use it as <code>page.locator('qa=submit-button')</code>. Custom engines are useful for organizations with non-standard attribute conventions. Register them in <code>globalSetup</code> or a fixture to make them available across all tests. Custom selectors also pierce shadow DOM by default.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q15",
        question: "Compare the performance characteristics of different Playwright locator types.",
        answer: `<p>User-facing locators (<code>getByRole</code>, <code>getByText</code>) involve <strong>accessibility tree computation</strong>, which is slightly more expensive than CSS/XPath DOM queries but provides richer semantic matching. CSS locators use the browser\u2019s native <code>querySelectorAll()</code> engine and are the fastest for simple queries. XPath requires a separate evaluation engine and is typically 10-30% slower than CSS for equivalent queries. However, in practice the performance difference is <strong>negligible</strong> for test automation \u2014 locator resolution takes microseconds compared to the milliseconds of browser interaction. Always prioritize <strong>reliability and readability</strong> over micro-performance. The real performance cost is flaky tests requiring reruns.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q16",
        question: "How do you handle locators in component-based frameworks (React, Vue, Angular) with Playwright?",
        answer: `<p>Component frameworks present specific challenges: (1) <strong>Virtual DOM diffing</strong> (React, Vue) can recreate DOM elements during re-renders. Playwright\u2019s lazy locators handle this automatically \u2014 they re-query on every action. (2) <strong>CSS-in-JS</strong> libraries (styled-components, CSS Modules) generate hashed class names. Avoid these for locators; use <code>getByRole()</code>, <code>getByTestId()</code>, or <code>[data-*]</code> attributes. (3) <strong>Angular\u2019s ngIf</strong> adds/removes elements dynamically; Playwright\u2019s auto-waiting handles the timing. (4) <strong>Web Components</strong> use Shadow DOM; Playwright pierces these automatically. The universal solution is establishing a <code>data-testid</code> convention and enforcing it via ESLint rules.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q17",
        question: "What is the Playwright Test Generator (codegen) and how does it help with locators?",
        answer: `<p>Playwright\u2019s <code>npx playwright codegen</code> launches a browser with a recording overlay that generates test code as you interact with the page. It automatically selects the <strong>most resilient locator</strong> for each element, preferring <code>getByRole()</code> and <code>getByLabel()</code> over CSS. The generated code serves as a starting point that you can refine. You can also use <code>npx playwright codegen --target javascript</code> or <code>--target python</code> to generate code in different languages. The Playwright Inspector (<code>PWDEBUG=1</code>) also provides a locator picker that highlights elements and suggests optimal locators as you hover, which is invaluable for debugging flaky locators.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l1-q18",
        question: "Design a locator strategy for a large Playwright test suite with 500+ tests. How would you ensure consistency?",
        answer: `<p>My enterprise strategy: (1) <strong>Establish a data-testid convention</strong> (e.g., <code>data-testid="module-component-action"</code>) and enforce via ESLint rules. (2) <strong>Use Page Object Model</strong> with component-level abstractions \u2014 reusable classes like <code>DataTable</code>, <code>Modal</code>, <code>NavigationBar</code> that encapsulate locators. (3) <strong>Default to getByRole()</strong> and getByLabel() in POM methods; fall back to getByTestId() only when needed. (4) <strong>Configure testIdAttribute</strong> in playwright.config.ts to match the team convention. (5) <strong>Run locator health checks</strong> in CI \u2014 a smoke test that validates all POM locators resolve correctly. (6) <strong>Use Playwright\u2019s codegen</strong> for initial locator discovery and the Inspector for debugging. (7) <strong>Ban ElementHandles</strong> via linting \u2014 all tests must use Locator objects.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 2 — Auto-Waiting, Assertions & Async Patterns
  // ================================================================
  {
    id: 2,
    title: "Auto-Waiting, Assertions & Async Patterns",
    subtitle: "Eliminate Flaky Tests Forever with Playwright\u2019s Built-In Intelligence",
    category: "basics",
    icon: "\u23F1\uFE0F",
    objectives: [
      "Understand why race conditions cause flaky tests and how Playwright eliminates them architecturally",
      "Master Playwright\u2019s actionability checks and how auto-waiting works at the protocol level",
      "Use web-first assertions with auto-retry to write bulletproof verification logic",
      "Apply async/await patterns correctly and avoid common pitfalls",
      "Implement network-aware waiting with waitForResponse, waitForRequest, and route interception",
      "Build custom wait conditions using expect.poll() for edge cases"
    ],
    estimatedTime: "55 min",

    sections: [

      // --- Section 1 ---
      {
        id: "l2-s1",
        title: "Why Playwright Tests Don\u2019t Flake",
        content: `<p>Test flakiness is the <strong>#1 credibility killer</strong> for automation teams. A test that passes 90% of the time is arguably <em>worse</em> than one that always fails, because it erodes trust. When teams stop trusting their tests, automation becomes shelf-ware.</p>

<h4>The Root Cause: Race Conditions</h4>
<p>Most flaky tests stem from a <strong>timing mismatch</strong> between two independent processes:</p>
<ul>
  <li><strong>Your test code</strong> executes at CPU speed (microseconds)</li>
  <li><strong>The browser</strong> renders at its own pace (network calls, JavaScript execution, CSS animations) which takes milliseconds to seconds</li>
</ul>
<p>When your test clicks a button that hasn\u2019t finished rendering, or asserts text that an AJAX call hasn\u2019t yet populated, you get a race condition.</p>

<h4>Playwright\u2019s Architectural Solution</h4>
<p>Instead of forcing developers to manually synchronize every interaction, Playwright builds waiting into <strong>every single action and assertion</strong>. This is not a feature you opt into \u2014 it\u2019s the fundamental architecture:</p>
<ul>
  <li><strong>Actions auto-wait</strong>: <code>click()</code>, <code>fill()</code>, <code>check()</code> all verify actionability before executing</li>
  <li><strong>Assertions auto-retry</strong>: <code>expect(locator).toBeVisible()</code> retries until true or timeout</li>
  <li><strong>Locators are lazy</strong>: They re-query the DOM on every interaction, never caching stale references</li>
  <li><strong>Navigation auto-waits</strong>: <code>goto()</code> waits for the page\u2019s load event by default</li>
</ul>

<h4>Why page.waitForTimeout() is Always Wrong</h4>
<p>Hardcoded delays like <code>await page.waitForTimeout(3000)</code> are <strong>always an anti-pattern</strong>:</p>
<ul>
  <li><strong>Too slow</strong>: If the element appears in 200ms, you waste 2800ms. Multiply by 500 tests = 23 minutes of wasted CI time.</li>
  <li><strong>Too fast</strong>: On a slow CI server, 3 seconds might not be enough \u2014 you\u2019ve traded deterministic failures for probabilistic ones.</li>
</ul>

<blockquote>The Golden Rule: Never wait for <em>time</em>. Always wait for a <em>condition</em>. Playwright makes this the default behavior.</blockquote>`,

        codeExamples: [
          {
            title: "Anti-Patterns vs. Playwright\u2019s Auto-Waiting",
            description: "Contrasting hardcoded waits with Playwright's built-in approach",
            typescript: `import { test, expect } from '@playwright/test';

// \u274C ANTI-PATTERN: Hardcoded timeout
test('bad: using waitForTimeout', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');
  await page.waitForTimeout(5000); // Wasting 5 seconds EVERY run!
  await page.locator('.dashboard-title').click();
});

// \u2705 CORRECT: Let Playwright auto-wait (zero extra code!)
test('good: auto-waiting just works', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');
  // click() auto-waits for the element to be:
  // attached, visible, stable, enabled, and not obscured
  await page.getByRole('heading', { name: 'Dashboard' }).click();
});

// \u2705 CORRECT: Use assertions for verification (auto-retries!)
test('good: web-first assertions auto-retry', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // This assertion auto-retries until text matches (up to 5s default)
  await expect(page.getByTestId('user-name')).toHaveText('Jane Doe');

  // No waitForTimeout needed! The expect will keep checking
  // until the AJAX call populates the data.
});

// \u2705 CORRECT: Explicit state waiting when needed
test('good: waitFor for specific states', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Wait for loading spinner to disappear
  await page.locator('.loading-spinner').waitFor({ state: 'hidden' });

  // Wait for a dynamically created element to exist
  await page.locator('.notification-badge').waitFor({ state: 'attached' });
});`
          }
        ]
      },

      // --- Section 2 ---
      {
        id: "l2-s2",
        title: "The Actionability Engine: Deep Dive",
        content: `<p>Playwright\u2019s actionability engine is its <strong>most important architectural innovation</strong>. Before executing ANY action, Playwright runs a series of <strong>checks in a retry loop</strong>. Understanding these checks is essential for debugging and interviews.</p>

<h4>The Five Actionability Checks</h4>
<p>When you call <code>locator.click()</code>, Playwright verifies <strong>all</strong> of these before proceeding:</p>
<ul>
  <li><strong>1. Attached</strong> \u2014 The element is present in the DOM (not detached by React re-render, route change, etc.)</li>
  <li><strong>2. Visible</strong> \u2014 The element has a non-zero bounding box and is not hidden via CSS (<code>display: none</code>, <code>visibility: hidden</code>, <code>opacity: 0</code>)</li>
  <li><strong>3. Stable</strong> \u2014 The element\u2019s bounding box is consistent across two consecutive animation frames. If it\u2019s still animating (CSS transition, entrance animation), Playwright waits for it to stop moving.</li>
  <li><strong>4. Enabled</strong> \u2014 The element is not disabled (<code>&lt;button disabled&gt;</code>)</li>
  <li><strong>5. Receives Events</strong> \u2014 The element is not obscured by another element. Playwright performs a hit test at the element\u2019s center point to verify no overlay (modal, toast, cookie banner) is blocking it.</li>
</ul>

<h4>Which Actions Check What</h4>
<p>Not all actions require all five checks:</p>
<ul>
  <li><code>click()</code>, <code>dblclick()</code>, <code>hover()</code> \u2014 All 5 checks</li>
  <li><code>fill()</code>, <code>selectOption()</code> \u2014 Attached + Visible + Enabled (no stability/event check needed)</li>
  <li><code>check()</code>, <code>uncheck()</code> \u2014 All 5 checks + verifies the element is checkable</li>
  <li><code>textContent()</code>, <code>getAttribute()</code> \u2014 Only Attached (they read, not interact)</li>
  <li><code>waitFor()</code> \u2014 Depends on the <code>state</code> option</li>
</ul>

<h4>The Retry Loop Mechanics</h4>
<p>If any check fails, Playwright <strong>re-queries the locator</strong> (re-executes the selector from scratch) and retries all checks. This continues until either all checks pass or the <code>actionTimeout</code> expires (default: 30 seconds). This re-querying is why locators are lazy and why stale element problems don\u2019t exist.</p>

<blockquote>Interview Answer: "Playwright\u2019s actionability engine eliminates entire categories of flakiness. Before any click, it verifies the element is attached, visible, stable, enabled, and not obscured \u2014 all in an automatic retry loop. This is fundamentally different from tools where you must manually add waits before every interaction."</blockquote>`,

        codeExamples: [
          {
            title: "Actionability in Practice: E-Commerce Checkout",
            description: "Seeing auto-waiting work through a realistic multi-step flow",
            typescript: `import { test, expect } from '@playwright/test';

test('complete checkout flow with zero explicit waits', async ({ page }) => {
  await page.goto('https://shop.example.com/products');

  // click() auto-waits for the button to be clickable
  // (visible, stable, enabled, not obscured by a cookie banner)
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();

  // Auto-waits for cart badge to update (AJAX completes in background)
  await expect(page.getByTestId('cart-badge')).toHaveText('1');

  // Navigate to cart
  await page.getByRole('link', { name: 'View Cart' }).click();

  // Auto-waits for cart page to render with product data
  await expect(
    page.getByRole('cell', { name: 'Wireless Mouse' })
  ).toBeVisible();

  // fill() auto-waits for input to be attached, visible, enabled
  await page.getByLabel('Discount Code').fill('SAVE20');
  await page.getByRole('button', { name: 'Apply' }).click();

  // Auto-retries until AJAX recalculates the total
  await expect(page.getByTestId('cart-total')).toHaveText('$23.99');

  // selectOption() auto-waits for the dropdown to be interactable
  await page.getByLabel('Quantity').selectOption('3');

  // Again, auto-retries until recalculation completes
  await expect(page.getByTestId('cart-total')).toHaveText('$71.97');

  // The entire flow had ZERO explicit waits!
  // Every action and assertion handles synchronization automatically.
});

test('understand when actions timeout', async ({ page }) => {
  await page.goto('https://shop.example.com/products');

  // This will fail with a CLEAR error message if the element
  // doesn't become actionable within the timeout:
  // "locator.click: Timeout 30000ms exceeded.
  //  Call log:
  //    - waiting for getByRole('button', { name: 'Checkout' })
  //    - element is not visible"

  // You can customize timeout per-action:
  await page.getByRole('button', { name: 'Checkout' }).click({
    timeout: 10000, // 10 seconds for this specific action
  });

  // Or force-click to bypass actionability checks (use sparingly!):
  await page.getByRole('button', { name: 'Hidden Menu' }).click({
    force: true, // Skips visibility and receives-events checks
  });
});`
          }
        ]
      },

      // --- Section 3 ---
      {
        id: "l2-s3",
        title: "Web-First Assertions with Auto-Retry",
        content: `<p>Playwright\u2019s <strong>web-first assertions</strong> are the second pillar of its anti-flakiness architecture. Unlike traditional assertions that check once and fail immediately, Playwright\u2019s <code>expect()</code> <strong>auto-retries</strong> until the condition is met or the timeout expires.</p>

<h4>Web-First vs. Generic Assertions</h4>
<ul>
  <li><strong>Web-first</strong> (auto-retrying): <code>await expect(locator).toBeVisible()</code> \u2014 keeps checking until visible or timeout. These accept a <code>Locator</code> and know how to re-query the DOM.</li>
  <li><strong>Generic</strong> (non-retrying): <code>expect(value).toBe(5)</code> \u2014 checks once immediately. Use for computed values, API responses, and non-DOM assertions.</li>
</ul>

<h4>Key Web-First Assertions</h4>
<ul>
  <li><code>toBeVisible()</code> / <code>toBeHidden()</code> \u2014 Visibility state</li>
  <li><code>toBeEnabled()</code> / <code>toBeDisabled()</code> \u2014 Enabled state</li>
  <li><code>toBeChecked()</code> \u2014 Checkbox/radio state</li>
  <li><code>toHaveText(expected)</code> \u2014 Element\u2019s text content (supports string, regex, array)</li>
  <li><code>toContainText(expected)</code> \u2014 Partial text match</li>
  <li><code>toHaveValue(expected)</code> \u2014 Input/select value</li>
  <li><code>toHaveAttribute(name, value)</code> \u2014 Element attribute</li>
  <li><code>toHaveClass(expected)</code> \u2014 CSS class presence</li>
  <li><code>toHaveCSS(property, value)</code> \u2014 Computed CSS value</li>
  <li><code>toHaveCount(n)</code> \u2014 Number of matched elements</li>
  <li><code>toHaveURL(url)</code> / <code>toHaveTitle(title)</code> \u2014 Page-level assertions</li>
  <li><code>toHaveScreenshot()</code> \u2014 Visual regression comparison</li>
</ul>

<h4>Soft Assertions</h4>
<p>Use <code>expect.soft()</code> for non-fatal assertions that collect failures without stopping the test. The test continues running and reports all soft assertion failures at the end. This is perfect for data validation tests where you want to check many fields.</p>

<blockquote>Critical Difference: <code>await expect(locator).toHaveText('Hello')</code> (web-first, auto-retries) is fundamentally different from <code>expect(await locator.textContent()).toBe('Hello')</code> (generic, checks once). Always prefer the web-first version for DOM assertions.</blockquote>`,

        codeExamples: [
          {
            title: "Web-First Assertions vs. Generic Assertions",
            description: "Understanding the auto-retry difference and using soft assertions",
            typescript: `import { test, expect } from '@playwright/test';

test('web-first assertions auto-retry', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // \u2705 WEB-FIRST: Auto-retries until text matches (up to 5s)
  await expect(page.getByTestId('user-count')).toHaveText('42 users');

  // \u274C GENERIC: Checks ONCE, fails immediately if AJAX hasn't completed
  const text = await page.getByTestId('user-count').textContent();
  expect(text).toBe('42 users'); // FLAKY! Might run before AJAX completes

  // \u2705 WEB-FIRST: Auto-retries visibility check
  await expect(page.getByRole('alert')).toBeVisible();

  // \u2705 WEB-FIRST: Auto-retries count check
  await expect(page.getByRole('listitem')).toHaveCount(10);

  // \u2705 WEB-FIRST: Regex matching with auto-retry
  await expect(page.getByTestId('total')).toHaveText(/\\$\\d+\\.\\d{2}/);

  // \u2705 WEB-FIRST: Negation also auto-retries!
  await expect(page.locator('.error-banner')).not.toBeVisible();

  // Custom timeout for slow operations
  await expect(page.getByTestId('report-status'))
    .toHaveText('Complete', { timeout: 30000 });
});

test('soft assertions collect all failures', async ({ page }) => {
  await page.goto('https://app.example.com/profile');

  // Soft assertions don't stop the test on failure
  await expect.soft(page.getByLabel('Name')).toHaveValue('Jane Doe');
  await expect.soft(page.getByLabel('Email')).toHaveValue('jane@example.com');
  await expect.soft(page.getByLabel('Role')).toHaveValue('Admin');
  await expect.soft(page.getByLabel('Status')).toHaveValue('Active');

  // All soft assertion failures are reported at the end
  // The test continues even if some fields have wrong values

  // You can also check if any soft assertions failed:
  expect(test.info().errors).toHaveLength(0);
});

test('page-level assertions', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // URL assertion (auto-retries, handles redirects)
  await expect(page).toHaveURL(/\\/dashboard/);

  // Title assertion
  await expect(page).toHaveTitle('Dashboard - MyApp');

  // Screenshot assertion (visual regression)
  await expect(page).toHaveScreenshot('dashboard.png', {
    maxDiffPixelRatio: 0.01,
  });
});`
          }
        ]
      },

      // --- Section 4 ---
      {
        id: "l2-s4",
        title: "Async/Await Mastery for Playwright",
        content: `<p>Every Playwright action returns a <code>Promise</code>. Understanding async/await is <strong>non-negotiable</strong> for writing reliable Playwright tests. The most common cause of mysterious test failures is a <strong>missing <code>await</code></strong>.</p>

<h4>How Async/Await Works with Playwright</h4>
<p>When you write <code>await page.click()</code>, you\u2019re telling JavaScript to:</p>
<ul>
  <li><strong>Suspend</strong> the current test function at this line</li>
  <li><strong>Send</strong> the click command to the browser via WebSocket (CDP)</li>
  <li><strong>Wait</strong> for the browser to complete all actionability checks and perform the click</li>
  <li><strong>Resume</strong> the test function at the next line</li>
</ul>
<p>Without <code>await</code>, the click command fires but the test <strong>immediately continues</strong> to the next line without waiting for completion. This causes race conditions.</p>

<h4>The JavaScript Event Loop (Simplified)</h4>
<p>JavaScript is <strong>single-threaded but non-blocking</strong>:</p>
<ul>
  <li><strong>Call Stack</strong>: Executes synchronous code, one frame at a time</li>
  <li><strong>Microtask Queue</strong>: Resolved Promises (including <code>await</code> continuations) are queued here with highest priority</li>
  <li><strong>Macrotask Queue</strong>: Callbacks from <code>setTimeout</code>, <code>setInterval</code></li>
</ul>
<p>When you <code>await</code> a Playwright action, the test function suspends and the event loop processes browser CDP responses in the background. When the action completes, the Promise resolves and the test resumes.</p>

<h4>Common Async Pitfalls</h4>
<ul>
  <li><strong>Missing await</strong>: The #1 mistake. Operations fire but don\u2019t wait for completion.</li>
  <li><strong>Sequential when parallel is possible</strong>: Use <code>Promise.all()</code> for independent operations.</li>
  <li><strong>Awaiting inside loops</strong>: Sometimes you want sequential (for-of + await), sometimes parallel (map + Promise.all).</li>
</ul>`,

        codeExamples: [
          {
            title: "Async/Await Patterns and Pitfalls",
            description: "Common mistakes and correct async patterns in Playwright",
            typescript: `import { test, expect } from '@playwright/test';

// \u274C MISTAKE: Missing 'await' - the most common Playwright bug
test('broken: missing await', async ({ page }) => {
  await page.goto('https://app.example.com');
  page.getByRole('button', { name: 'Save' }).click(); // No await!
  // The assertion runs BEFORE the click completes = FLAKY!
  await expect(page.getByRole('alert')).toBeVisible();
});

// \u2705 CORRECT: Always await Playwright actions
test('fixed: proper await', async ({ page }) => {
  await page.goto('https://app.example.com');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('alert')).toBeVisible(); // Reliable!
});

// \u2705 PATTERN: Parallel waits with Promise.all
test('wait for multiple independent things simultaneously', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Wait for multiple API responses at the same time
  const [usersResponse, ordersResponse] = await Promise.all([
    page.waitForResponse('**/api/users'),
    page.waitForResponse('**/api/orders'),
  ]);

  expect(usersResponse.status()).toBe(200);
  expect(ordersResponse.status()).toBe(200);
});

// \u2705 PATTERN: Trigger action + wait for consequence simultaneously
test('submit form and wait for navigation', async ({ page }) => {
  await page.goto('https://app.example.com/form');
  await page.getByLabel('Name').fill('Jane');

  // Start waiting for navigation BEFORE clicking submit
  // (otherwise the navigation might complete before you start waiting)
  await Promise.all([
    page.waitForURL('**/success'),
    page.getByRole('button', { name: 'Submit' }).click(),
  ]);

  // We're guaranteed to be on the success page now
  await expect(page.getByText('Thank you!')).toBeVisible();
});

// \u2705 PATTERN: Sequential vs parallel in loops
test('fill multiple form fields sequentially', async ({ page }) => {
  await page.goto('https://app.example.com/form');

  const fields = [
    { label: 'First Name', value: 'Jane' },
    { label: 'Last Name', value: 'Doe' },
    { label: 'Email', value: 'jane@example.com' },
  ];

  // Sequential: each fill waits before the next (correct for forms)
  for (const field of fields) {
    await page.getByLabel(field.label).fill(field.value);
  }
});`
          }
        ]
      },

      // --- Section 5 ---
      {
        id: "l2-s5",
        title: "Network-Aware Waiting Strategies",
        content: `<p>Modern web apps are heavily AJAX-driven. A single user action often triggers multiple API calls that update different parts of the page. Playwright provides <strong>first-class network interception and waiting APIs</strong> that let you synchronize with network activity precisely.</p>

<h4>Playwright\u2019s Network APIs</h4>
<ul>
  <li><code>page.waitForResponse(urlOrPredicate)</code> \u2014 Waits for a specific API response. Match by URL string, glob, regex, or a predicate function.</li>
  <li><code>page.waitForRequest(urlOrPredicate)</code> \u2014 Waits for a specific request to be sent.</li>
  <li><code>page.waitForLoadState(state)</code> \u2014 Waits for <code>'load'</code>, <code>'domcontentloaded'</code>, or <code>'networkidle'</code>.</li>
  <li><code>page.route(url, handler)</code> \u2014 Intercept requests to mock, delay, or modify them.</li>
  <li><code>page.waitForEvent('response')</code> \u2014 Low-level event-based waiting.</li>
</ul>

<h4>The networkidle Caveat</h4>
<p><code>networkidle</code> waits until no network connections exist for 500ms. It\u2019s <strong>unreliable</strong> when:</p>
<ul>
  <li>WebSocket connections stay open (chat, real-time features)</li>
  <li>Analytics scripts continuously send beacons</li>
  <li>Long-polling or Server-Sent Events are active</li>
</ul>
<p><strong>Better approach</strong>: Wait for the specific API response that matters to your test, or use <code>expect()</code> auto-retry to wait for the UI to reflect the data.</p>

<h4>Route Interception for Testing</h4>
<p><code>page.route()</code> is one of Playwright\u2019s most powerful features. You can:</p>
<ul>
  <li><strong>Mock API responses</strong> to test specific UI states without a real backend</li>
  <li><strong>Simulate errors</strong> (500s, timeouts) to test error handling</li>
  <li><strong>Add delays</strong> to test loading states and spinners</li>
  <li><strong>Modify requests/responses</strong> to inject test data</li>
  <li><strong>Abort requests</strong> to test offline behavior</li>
</ul>`,

        codeExamples: [
          {
            title: "Network-Aware Waiting and Route Interception",
            description: "Synchronizing with API calls and mocking network responses",
            typescript: `import { test, expect } from '@playwright/test';

test('wait for specific API response after action', async ({ page }) => {
  await page.goto('https://shop.example.com');
  await page.getByPlaceholder('Search products...').fill('laptop');

  // Start waiting BEFORE triggering the action
  const responsePromise = page.waitForResponse(
    response => response.url().includes('/api/search') && response.status() === 200
  );

  await page.getByRole('button', { name: 'Search' }).click();

  // Wait for the API response and inspect it
  const response = await responsePromise;
  const data = await response.json();
  expect(data.results.length).toBeGreaterThan(0);

  // Verify UI matches API data
  await expect(page.locator('.product-card')).toHaveCount(data.results.length);
});

test('mock API to test specific UI states', async ({ page }) => {
  // Mock the products API to return exactly 2 items
  await page.route('**/api/products', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        products: [
          { id: 1, name: 'Test Product', price: 29.99 },
          { id: 2, name: 'Another Product', price: 49.99 },
        ],
      }),
    });
  });

  await page.goto('https://shop.example.com/products');
  await expect(page.locator('.product-card')).toHaveCount(2);
  await expect(page.getByText('Test Product')).toBeVisible();
});

test('simulate slow API to verify loading state', async ({ page }) => {
  await page.route('**/api/products', async route => {
    await new Promise(resolve => setTimeout(resolve, 3000)); // 3s delay
    await route.continue(); // Forward to real server after delay
  });

  await page.goto('https://shop.example.com/products');

  // Verify loading spinner appears during the delay
  await expect(page.locator('.loading-spinner')).toBeVisible();

  // Wait for loading to complete (after the 3s delay)
  await expect(page.locator('.loading-spinner')).toBeHidden({ timeout: 10000 });
  await expect(page.locator('.product-card').first()).toBeVisible();
});

test('simulate API error to test error handling', async ({ page }) => {
  await page.route('**/api/products', route =>
    route.fulfill({ status: 500, body: 'Internal Server Error' })
  );

  await page.goto('https://shop.example.com/products');
  await expect(page.getByText('Something went wrong')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
});`
          }
        ]
      },

      // --- Section 6 ---
      {
        id: "l2-s6",
        title: "Custom Polling with expect.poll()",
        content: `<p>While auto-waiting and web-first assertions cover 95% of scenarios, you\u2019ll occasionally need to wait for conditions that aren\u2019t directly tied to a single element\u2019s state. This is where <code>expect.poll()</code> shines.</p>

<h4>What is expect.poll()?</h4>
<p><code>expect.poll()</code> repeatedly evaluates an <strong>arbitrary async function</strong> until its return value satisfies a matcher. It\u2019s the most flexible custom wait mechanism in Playwright:</p>
<ul>
  <li>Define <strong>any async function</strong> as the polling source (API calls, multi-element checks, computed values)</li>
  <li>Configure <strong>timeout</strong> and <strong>polling intervals</strong></li>
  <li>Supports <strong>progressive backoff</strong> via an intervals array</li>
  <li>Chain any Jest/Playwright matcher after it</li>
</ul>

<h4>When to Use expect.poll() vs. Web-First Assertions</h4>
<ul>
  <li><strong>Use web-first assertions</strong> (<code>expect(locator).toHaveText()</code>) when checking a single element\u2019s attribute/state. They\u2019re simpler and more readable.</li>
  <li><strong>Use expect.poll()</strong> when you need to: check computed values from multiple elements, validate API state, wait for a count across different containers, or implement any multi-condition wait.</li>
</ul>

<h4>Enterprise Pattern: Custom Wait Utilities</h4>
<p>In large-scale test frameworks, create a <code>WaitUtils</code> helper class that provides domain-specific wait methods: <code>waitForCartUpdate()</code>, <code>waitForNotificationDismiss()</code>, <code>waitForDataGridLoad()</code>. These encapsulate complex synchronization logic so test authors never need to think about timing.</p>

<blockquote>Power Tip: The <code>intervals</code> option supports progressive backoff. <code>intervals: [500, 1000, 2000, 5000]</code> means: check at 500ms, then 1s, then 2s, then every 5s. This reduces resource usage while still catching fast conditions quickly.</blockquote>`,

        codeExamples: [
          {
            title: "expect.poll() for Complex Wait Conditions",
            description: "Advanced polling patterns for multi-condition waits and computed values",
            typescript: `import { test, expect } from '@playwright/test';

test('poll until data grid fully loads', async ({ page }) => {
  await page.goto('https://app.example.com/reports');

  // Poll a complex condition: loading attribute AND row count
  await expect.poll(async () => {
    const isLoading = await page.locator('.data-grid')
      .getAttribute('data-loading');
    const rowCount = await page.locator('.data-grid tbody tr').count();
    return { isLoading, rowCount };
  }, {
    message: 'Waiting for data grid to load with >= 25 rows',
    timeout: 30000,
    intervals: [500, 1000, 2000, 5000], // Progressive backoff
  }).toEqual(
    expect.objectContaining({
      isLoading: 'false',
      rowCount: expect.any(Number),
    })
  );

  // Verify minimum row count
  await expect(page.locator('.data-grid tbody tr')).toHaveCount(25);
});

test('poll an API endpoint until processing completes', async ({ page }) => {
  await page.goto('https://app.example.com/jobs');

  // Trigger a background job
  await page.getByRole('button', { name: 'Start Export' }).click();
  const jobId = await page.getByTestId('job-id').textContent();

  // Poll the API directly until the job is complete
  await expect.poll(async () => {
    const response = await page.request.get(
      \`https://api.example.com/jobs/\${jobId}\`
    );
    const data = await response.json();
    return data.status;
  }, {
    message: 'Waiting for export job to complete',
    timeout: 60000,
    intervals: [1000, 2000, 5000],
  }).toBe('completed');
});

test('poll until element count across multiple sections stabilizes', async ({ page }) => {
  await page.goto('https://app.example.com/search?q=playwright');

  // Wait until total results across all pages reaches expected count
  await expect.poll(async () => {
    const resultsText = await page.getByTestId('results-count').textContent();
    return parseInt(resultsText || '0', 10);
  }, {
    message: 'Waiting for search results to fully load',
    timeout: 15000,
  }).toBeGreaterThanOrEqual(50);
});

// Enterprise pattern: reusable wait utility
class WaitUtils {
  constructor(private page: Page) {}

  async waitForCartUpdate(expectedCount: number) {
    await expect.poll(async () => {
      const badge = this.page.getByTestId('cart-badge');
      const text = await badge.textContent();
      return parseInt(text || '0', 10);
    }, {
      message: \`Waiting for cart to have \${expectedCount} items\`,
      timeout: 10000,
    }).toBe(expectedCount);
  }

  async waitForNoSpinners() {
    await expect.poll(async () => {
      return await this.page.locator('.spinner:visible').count();
    }, {
      message: 'Waiting for all spinners to disappear',
      timeout: 15000,
    }).toBe(0);
  }
}`
          }
        ]
      }
    ],

    // ---- MEMORY HOOK ----
    memoryHook: {
      emoji: "\u{1F916}",
      title: "The Autopilot Analogy",
      analogy: "Playwright\u2019s synchronization is like a commercial airplane\u2019s autopilot system. Actions (click, fill) are like flight maneuvers \u2014 the autopilot automatically checks altitude, speed, heading, and obstacles before executing ANY maneuver. Assertions (expect) are like instrument checks \u2014 the autopilot continuously monitors gauges until they read correctly. waitForTimeout() is like a pilot closing their eyes for 30 seconds and hoping everything is fine when they open them \u2014 obviously dangerous and never acceptable.",
      explanation: "In interviews, say: 'Playwright is like flying with autopilot. Every action has built-in safety checks (actionability), every assertion has continuous monitoring (auto-retry), and I never need to fly blind with hardcoded sleeps. When I do need custom synchronization, expect.poll() is like programming a specific instrument alert.'"
    },

    // ---- INTERVIEW QUESTIONS ----
    interviewQuestions: [
      {
        id: "l2-q1",
        question: "What are Playwright\u2019s actionability checks? Name all five.",
        answer: `<p>Before executing any action (click, fill, etc.), Playwright verifies: (1) <strong>Attached</strong> \u2014 element is in the DOM; (2) <strong>Visible</strong> \u2014 non-zero bounding box, not hidden by CSS; (3) <strong>Stable</strong> \u2014 bounding box is consistent across two animation frames (not animating); (4) <strong>Enabled</strong> \u2014 not disabled; (5) <strong>Receives Events</strong> \u2014 not obscured by overlays (verified via hit testing). If any check fails, Playwright re-queries the locator and retries all checks until the timeout expires. Not all actions require all five checks \u2014 for example, <code>fill()</code> doesn\u2019t check stability.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q2",
        question: "Why is page.waitForTimeout() an anti-pattern?",
        answer: `<p><code>page.waitForTimeout(ms)</code> introduces a <strong>fixed, unconditional delay</strong> that is always wrong: it\u2019s too slow when the element is ready quickly (wasting CI time across hundreds of tests) and too fast when the environment is slow (causing flakiness). The correct approach is <strong>condition-based waiting</strong>: use Playwright\u2019s auto-waiting actions, web-first assertions (<code>expect(locator).toBeVisible()</code>), or explicit <code>waitFor()</code>. These proceed as soon as the condition is met, making tests both faster and more reliable. Even Playwright\u2019s own documentation flags it with a warning.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q3",
        question: "What is the difference between web-first assertions and generic assertions in Playwright?",
        answer: `<p><strong>Web-first assertions</strong> (like <code>await expect(locator).toHaveText('Hello')</code>) accept a Locator and <strong>auto-retry</strong> until the condition is met or timeout expires. They re-query the DOM on each retry. <strong>Generic assertions</strong> (like <code>expect(value).toBe(5)</code>) check once immediately with no retrying. The critical mistake is mixing them. Always prefer the web-first form for DOM-related checks.</p>
<pre><code class="language-typescript">// \u2705 Web-first (auto-retries up to 5s)
await expect(page.getByTestId('count')).toHaveText('42');

// \u274C Generic (checks once, fails immediately if AJAX not done)
const text = await page.getByTestId('count').textContent();
expect(text).toBe('42'); // FLAKY!</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l2-q4",
        question: "What happens when you forget to use 'await' with a Playwright action?",
        answer: `<p>Without <code>await</code>, the action returns a <strong>floating Promise</strong> \u2014 the command is sent to the browser, but the test function <strong>immediately continues</strong> to the next line without waiting for the action to complete. This creates a race condition. Common symptoms include: tests that pass locally but fail in CI, and non-deterministic execution order. Playwright\u2019s linting rule <code>@typescript-eslint/no-floating-promises</code> can catch missing awaits at compile time.</p>
<pre><code class="language-typescript">// \u274C Missing await \u2014 click fires but doesn't wait
page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByRole('alert')).toBeVisible(); // FLAKY!

// \u2705 With await \u2014 waits for click to complete
await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByRole('alert')).toBeVisible(); // Reliable</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l2-q5",
        question: "What are the different states you can pass to locator.waitFor()?",
        answer: `<p>The <code>waitFor({ state })</code> method accepts four states: (1) <code>'visible'</code> \u2014 attached AND visible; (2) <code>'hidden'</code> \u2014 not attached OR not visible; (3) <code>'attached'</code> \u2014 present in DOM regardless of visibility; (4) <code>'detached'</code> \u2014 removed from DOM entirely. Use <code>'hidden'</code> for spinners, <code>'attached'</code> for conditionally shown elements.</p>
<pre><code class="language-typescript">// Wait for spinner to disappear
await page.locator('.spinner').waitFor({ state: 'hidden' });
// Wait for element to appear in DOM (even if hidden)
await page.locator('.lazy-panel').waitFor({ state: 'attached' });
// Wait for element to be fully visible
await page.locator('.modal').waitFor({ state: 'visible' });</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l2-q6",
        question: "What are the default timeouts in Playwright and how do you configure them?",
        answer: `<p>Playwright has several configurable timeouts: (1) <strong>Action timeout</strong> (default: no timeout / 30s with config) \u2014 for click, fill, etc. Set via <code>actionTimeout</code> in config. (2) <strong>Assertion timeout</strong> (default: 5 seconds) \u2014 for expect auto-retry. Set via <code>expect: { timeout: ms }</code>. (3) <strong>Navigation timeout</strong> (default: 30 seconds) \u2014 for goto, waitForURL. Set via <code>navigationTimeout</code>. (4) <strong>Global test timeout</strong> (default: 30 seconds) \u2014 entire test duration. Set via <code>timeout</code>. All can be configured globally in <code>playwright.config.ts</code>, per-project, per-file, or per-action: <code>locator.click({ timeout: 10000 })</code>.</p>`,
        difficulty: "basic"
      },
      {
        id: "l2-q7",
        question: "How does Playwright\u2019s assertion auto-retry work internally?",
        answer: `<p>When you call <code>await expect(locator).toHaveText('Hello')</code>, Playwright enters a retry loop: (1) Re-query the locator (re-execute the CSS/role selector against the current DOM). (2) Read the target property (textContent in this case). (3) Evaluate the matcher. (4) If it passes, the assertion succeeds immediately. (5) If it fails, wait a short interval and repeat from step 1. This continues until either the assertion passes or the <code>expect.timeout</code> (default 5s) expires. The re-querying in step 1 is crucial \u2014 it means assertions naturally handle DOM re-renders, AJAX updates, and dynamic content without any explicit synchronization.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q8",
        question: "What is expect.soft() and when would you use it?",
        answer: `<p><code>expect.soft()</code> creates a <strong>non-fatal assertion</strong> that records failures without stopping the test. The test continues executing, and all soft assertion failures are reported together at the end. Use it for <strong>data validation tests</strong> where you want to check many fields without stopping at the first failure. You can check if any soft assertions failed via <code>test.info().errors</code>.</p>
<pre><code class="language-typescript">await expect.soft(page.getByLabel('Name')).toHaveValue('Jane Doe');
await expect.soft(page.getByLabel('Email')).toHaveValue('jane@co.com');
await expect.soft(page.getByLabel('Role')).toHaveValue('Admin');
// All failures collected, test continues running</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q9",
        question: "How do you wait for an AJAX call to complete before asserting in Playwright?",
        answer: `<p>The best approach is <code>page.waitForResponse()</code>: start listening <em>before</em> triggering the action, then await the response. For most cases, you can simply use <strong>web-first assertions</strong> that auto-retry until the AJAX response populates the element. Use <code>waitForResponse</code> when you need to inspect the actual API response data.</p>
<pre><code class="language-typescript">// Pattern: start waiting BEFORE the action
const responsePromise = page.waitForResponse('**/api/data');
await page.getByRole('button', { name: 'Load' }).click();
const response = await responsePromise;
expect(response.status()).toBe(200);

// Simpler: just assert the UI result (auto-retries)
await expect(page.getByTestId('result')).toHaveText('Loaded!');</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q10",
        question: "Explain page.route() and its use cases in testing.",
        answer: `<p><code>page.route(urlPattern, handler)</code> intercepts network requests matching the pattern. Use cases: (1) <strong>Mock API responses</strong> to test specific UI states without a backend. (2) <strong>Simulate errors</strong>. (3) <strong>Add delays</strong> to test loading states. (4) <strong>Modify responses</strong>. (5) <strong>Abort requests</strong> for offline behavior. (6) <strong>Block analytics/ads</strong> for faster execution.</p>
<pre><code class="language-typescript">// Mock API to return specific data
await page.route('**/api/products', route =&gt;
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ products: [{ name: 'Test' }] }),
  })
);

// Simulate server error
await page.route('**/api/save', route =&gt;
  route.fulfill({ status: 500 })
);</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q11",
        question: "What is the difference between waitForLoadState('load'), ('domcontentloaded'), and ('networkidle')?",
        answer: `<p><code>'domcontentloaded'</code> fires when the HTML is fully parsed and all deferred scripts have executed, but stylesheets, images, and subframes may still be loading. <code>'load'</code> fires when the page and all dependent resources (images, stylesheets, iframes) have finished loading. <code>'networkidle'</code> fires when there are no network connections for at least 500ms. <code>goto()</code> uses <code>'load'</code> by default. <code>'networkidle'</code> is the most aggressive wait but is <strong>unreliable</strong> with WebSockets, analytics beacons, or long-polling. Best practice: use <code>'domcontentloaded'</code> for SPAs and rely on element-specific waits/assertions for content readiness.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q12",
        question: "How do you handle a loading spinner between page transitions in Playwright?",
        answer: `<p>Two approaches: (1) <strong>Wait for spinner to disappear</strong>: <code>await page.locator('.spinner').waitFor({ state: 'hidden' })</code>. This waits until the spinner is either removed from the DOM or becomes invisible. (2) <strong>Skip the spinner entirely</strong> and just assert the final content: <code>await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()</code>. The auto-retry will keep checking until the heading appears, which implicitly means the spinner is gone. Approach 2 is preferred because it\u2019s more resilient \u2014 it doesn\u2019t depend on the spinner\u2019s implementation details and works even if the spinner class name changes.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l2-q13",
        question: "How does expect.poll() work and when would you use it over web-first assertions?",
        answer: `<p><code>expect.poll(asyncFn, options)</code> repeatedly calls the async function at configurable intervals until the return value satisfies the chained matcher. Options include <code>timeout</code>, <code>intervals</code> (supports progressive backoff array), and <code>message</code>. Use it over web-first assertions when the condition involves <strong>multiple elements</strong>, you need to <strong>poll an API</strong>, or the check requires <strong>arbitrary async logic</strong>.</p>
<pre><code class="language-typescript">await expect.poll(async () =&gt; {
  const rows = await page.locator('table tbody tr').count();
  return rows;
}, {
  message: 'Waiting for table to have 25+ rows',
  timeout: 30000,
  intervals: [500, 1000, 2000, 5000],
}).toBeGreaterThanOrEqual(25);</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q14",
        question: "Explain the Playwright communication protocol and how it enables auto-waiting.",
        answer: `<p>Playwright communicates with browsers via <strong>WebSocket connections</strong> using the Chrome DevTools Protocol (CDP) for Chromium, and equivalent internal protocols for Firefox and WebKit. Every action sends an async command and awaits a response. The actionability checks (visible, stable, enabled, receives events) are implemented at the <strong>protocol level</strong> \u2014 Playwright queries the browser\u2019s rendering engine for bounding boxes, computed styles, and hit-test results. This is fundamentally different from HTTP-based protocols where each command is a synchronous request. The persistent WebSocket connection provides <strong>lower latency</strong>, richer browser introspection (DOM snapshots, network traces, console logs), and enables the retry loop to run efficiently without HTTP overhead per attempt.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q15",
        question: "Why can networkidle be unreliable? What alternatives do you recommend?",
        answer: `<p><code>networkidle</code> waits for <strong>no network connections for 500ms</strong>. It fails with: (1) WebSocket connections that never close (chat, real-time dashboards); (2) analytics/tracking scripts that continuously send beacons; (3) long-polling connections; (4) background prefetch/service worker requests. Alternatives: (1) <code>page.waitForResponse('**/api/critical')</code> \u2014 wait for the specific API that matters; (2) <code>await expect(locator).toHaveText('expected')</code> \u2014 wait for the UI to reflect the data; (3) <code>page.waitForLoadState('domcontentloaded')</code> + element waits \u2014 for SPAs. The principle: wait for the <em>specific condition your test cares about</em>, not a generic network signal.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q16",
        question: "How would you implement a retry mechanism with exponential backoff in Playwright?",
        answer: `<p>Create a generic utility: <code>async function retryWithBackoff&lt;T&gt;(fn: () =&gt; Promise&lt;T&gt;, maxRetries: number, baseDelay: number): Promise&lt;T&gt;</code>. In a loop, try <code>fn()</code>; on failure, wait <code>baseDelay * 2^attempt</code> ms and retry. Add <strong>jitter</strong> (<code>delay * (0.5 + Math.random())</code>) to prevent thundering herd when parallel tests retry simultaneously. However, in most cases <strong>prefer Playwright\u2019s built-in mechanisms</strong>: <code>expect.poll()</code> with the <code>intervals</code> option already supports progressive backoff natively: <code>intervals: [500, 1000, 2000, 5000]</code>. Custom retry is only needed for operations outside Playwright\u2019s scope (API calls, database checks, external service polling).</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q17",
        question: "How do you debug timing-related test failures in Playwright?",
        answer: `<p>Playwright provides exceptional debugging tools: (1) <strong>Trace Viewer</strong> (<code>npx playwright show-trace trace.zip</code>) \u2014 shows a timeline of every action with DOM snapshots, network calls, and console logs at each step. (2) <strong>PWDEBUG=1</strong> \u2014 launches the Playwright Inspector with step-by-step execution, locator highlighting, and action logs. (3) <strong>Action call logs</strong> \u2014 timeout errors include detailed logs showing which actionability check failed and why. (4) <strong>Video recording</strong> (<code>video: 'on'</code> in config) \u2014 visual playback of the entire test. (5) <strong>Screenshots on failure</strong> (<code>screenshot: 'only-on-failure'</code>) \u2014 captures the page state at the moment of failure. Start with the Trace Viewer \u2014 it\u2019s the most powerful tool.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l2-q18",
        question: "Design a synchronization strategy for testing a real-time collaborative application with Playwright.",
        answer: `<p>Strategy: (1) Use Playwright\u2019s <strong>multi-context support</strong> to simulate two users (User A and User B) in the same test via <code>browser.newContext()</code>. (2) <strong>Intercept WebSocket messages</strong> using <code>page.on('websocket')</code> to detect sync events rather than relying on timing. (3) <strong>Use expect.poll()</strong> for eventual consistency: after User A edits, poll User B\u2019s view with progressive backoff until the change propagates. (4) <strong>Test conflict resolution</strong> by having both contexts edit simultaneously and verifying the merge result. (5) Use <strong>Trace Viewer</strong> with both contexts to debug timing issues by comparing timelines side-by-side. (6) Set a generous assertion timeout (<code>expect.timeout: 10000</code>) for sync-dependent assertions since network propagation adds latency.</p>`,
        difficulty: "advanced"
      }
    ]
  },

  // ================================================================
  //  LESSON 3-10 STUBS (Playwright-Focused)
  // ================================================================
  {
    id: 3,
    title: "Complex Interactions & Browser Contexts",
    subtitle: "Master iFrames, Multi-Tab, Dialogs, File Upload/Download, and Drag & Drop",
    category: "basics",
    icon: "\u{1F9E9}",
    objectives: [
      "Navigate and interact with elements inside iFrames using frameLocator()",
      "Handle multiple tabs and browser windows with context.pages() and waitForEvent",
      "Manage native dialogs (alert, confirm, prompt) with page.on('dialog')",
      "Implement file upload and download testing patterns",
      "Simulate drag-and-drop, hover, and complex mouse interactions",
      "Master keyboard shortcuts, clipboard operations, and input simulation"
    ],
    estimatedTime: "55 min",

    sections: [
      // --- Section 1: iFrames ---
      {
        id: "l3-s1",
        title: "iFrames with frameLocator()",
        content: `<p>iFrames are <strong>embedded browsing contexts</strong> \u2014 essentially a page within a page. They\u2019re commonly used for third-party payment forms, embedded videos, ads, CAPTCHA widgets, and legacy content. Testing iFrames has historically been painful, but Playwright\u2019s <code>frameLocator()</code> API makes it elegant.</p>

<h4>How frameLocator() Works</h4>
<p>Unlike tools that require "switching" to a frame (and switching back), Playwright\u2019s <code>frameLocator()</code> returns a <strong>scoped locator object</strong> that you chain further locators onto. There\u2019s no global context switch \u2014 you can interact with elements in multiple iFrames in the same test without switching back and forth.</p>

<h4>Key API</h4>
<ul>
  <li><code>page.frameLocator(selector)</code> \u2014 Returns a FrameLocator scoped to the iframe matching the CSS selector</li>
  <li><code>page.frameLocator(selector).getByRole(...)</code> \u2014 Chain any locator method after frameLocator</li>
  <li><code>page.frameLocator('#outer').frameLocator('#inner')</code> \u2014 Nested iFrames: chain multiple frameLocator calls</li>
  <li><code>page.frame({ url: /regex/ })</code> \u2014 Access frame by URL pattern (returns a Frame object, not FrameLocator)</li>
  <li><code>page.frames()</code> \u2014 Returns array of all frames on the page</li>
</ul>

<h4>frameLocator vs frame()</h4>
<p><code>frameLocator()</code> returns a <strong>FrameLocator</strong> \u2014 a locator-like object that supports chaining and auto-waiting. <code>frame()</code> returns a <strong>Frame</strong> object \u2014 similar to a Page but for the iframe context. Prefer <code>frameLocator()</code> for most testing scenarios; use <code>frame()</code> when you need frame-level operations like <code>frame.url()</code> or <code>frame.evaluate()</code>.</p>

<blockquote>Key Insight: FrameLocators participate in Playwright\u2019s auto-waiting. If the iframe hasn\u2019t loaded yet, the locator will wait for it. This eliminates the need for explicit "wait for frame" logic.</blockquote>`,

        codeExamples: [
          {
            title: "Working with iFrames in Playwright",
            description: "Complete test demonstrating single, nested, and multiple iframe interactions",
            typescript: `import { test, expect } from '@playwright/test';

test('interact with elements inside an iframe', async ({ page }) => {
  await page.goto('https://app.example.com/checkout');

  // Single iframe: locate by CSS selector, then chain any locator
  const paymentFrame = page.frameLocator('#payment-iframe');
  await paymentFrame.getByLabel('Card Number').fill('4111111111111111');
  await paymentFrame.getByLabel('Expiry').fill('12/28');
  await paymentFrame.getByLabel('CVC').fill('123');
  await paymentFrame.getByRole('button', { name: 'Pay Now' }).click();

  // Assert inside the iframe
  await expect(
    paymentFrame.getByText('Payment successful')
  ).toBeVisible();

  // Interact with elements OUTSIDE the iframe (no "switching back")
  await expect(page.getByRole('heading', { name: 'Order Confirmed' })).toBeVisible();
});

test('nested iframes', async ({ page }) => {
  await page.goto('https://app.example.com/embedded');

  // Chain frameLocators for nested iframes
  const innerContent = page.frameLocator('#outer-frame')
    .frameLocator('#inner-frame');

  await innerContent.getByRole('button', { name: 'Accept' }).click();
  await expect(innerContent.getByText('Terms accepted')).toBeVisible();
});

test('access frame by URL pattern', async ({ page }) => {
  await page.goto('https://app.example.com/with-widget');

  // Use frame() with URL matching for dynamic iframes
  const widgetFrame = page.frame({ url: /widget\\.thirdparty\\.com/ });
  if (widgetFrame) {
    const title = await widgetFrame.title();
    console.log('Widget frame title:', title);
  }

  // List all frames on the page
  console.log('Total frames:', page.frames().length);
});`
          }
        ]
      },

      // --- Section 2: Multi-Tab & Multi-Window ---
      {
        id: "l3-s2",
        title: "Multi-Tab & Multi-Window Handling",
        content: `<p>Modern web apps frequently open new tabs or popup windows \u2014 OAuth login flows, PDF previews, external links with <code>target="_blank"</code>, and payment gateways. Playwright handles these via its <strong>BrowserContext</strong> architecture.</p>

<h4>How Multi-Tab Works in Playwright</h4>
<p>Every new tab or popup opened from a page belongs to the same <strong>BrowserContext</strong>. You can access all pages in a context via <code>context.pages()</code>, and listen for new pages via <code>context.waitForEvent('page')</code>.</p>

<h4>Key API</h4>
<ul>
  <li><code>context.waitForEvent('page')</code> \u2014 Wait for a new tab/popup to open</li>
  <li><code>context.pages()</code> \u2014 Array of all open pages in the context</li>
  <li><code>page.waitForEvent('popup')</code> \u2014 Wait for a popup window (opened via window.open)</li>
  <li><code>page.context()</code> \u2014 Access the context from any page</li>
  <li><code>newPage.close()</code> \u2014 Close a specific tab</li>
</ul>

<h4>The Pattern: Start Waiting Before Clicking</h4>
<p>Just like <code>waitForResponse()</code>, you must start listening for the new page <em>before</em> triggering the action that opens it. Otherwise the event might fire before you start listening.</p>

<blockquote>Architecture Insight: Each BrowserContext is an isolated session (separate cookies, localStorage, etc.). Pages within the same context share session state. This is how Playwright enables testing multi-user scenarios without separate browser instances.</blockquote>`,

        codeExamples: [
          {
            title: "Handling New Tabs and Popup Windows",
            description: "Complete patterns for multi-tab testing including OAuth-style flows",
            typescript: `import { test, expect } from '@playwright/test';

test('handle link that opens in new tab', async ({ context, page }) => {
  await page.goto('https://app.example.com');

  // Start waiting for the new page BEFORE clicking the link
  const newPagePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'View Documentation' }).click();

  // Get the new page (new tab)
  const newPage = await newPagePromise;
  await newPage.waitForLoadState();

  // Interact with the new tab
  await expect(newPage).toHaveURL(/\\/docs/);
  await expect(newPage.getByRole('heading', { name: 'Documentation' })).toBeVisible();

  // Close the new tab and return to original
  await newPage.close();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
});

test('handle popup window (window.open)', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Wait for popup triggered by window.open()
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open Chat' }).click();

  const popup = await popupPromise;
  await popup.waitForLoadState();

  // Interact with popup
  await popup.getByLabel('Message').fill('Hello!');
  await popup.getByRole('button', { name: 'Send' }).click();
  await popup.close();
});

test('OAuth login flow across tabs', async ({ context, page }) => {
  await page.goto('https://app.example.com/login');

  // OAuth redirects to a new window/tab
  const oauthPagePromise = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();

  const oauthPage = await oauthPagePromise;
  await oauthPage.waitForLoadState();

  // Fill OAuth credentials in the new tab
  await oauthPage.getByLabel('Email').fill('user@gmail.com');
  await oauthPage.getByRole('button', { name: 'Next' }).click();
  await oauthPage.getByLabel('Password').fill('password123');
  await oauthPage.getByRole('button', { name: 'Sign in' }).click();

  // OAuth tab closes automatically after authorization
  // Back on original page, verify login succeeded
  await expect(page.getByText('Welcome, user@gmail.com')).toBeVisible();
});`
          }
        ]
      },

      // --- Section 3: Native Dialogs ---
      {
        id: "l3-s3",
        title: "Native Dialogs: Alert, Confirm, Prompt",
        content: `<p>JavaScript\u2019s native dialog functions (<code>alert()</code>, <code>confirm()</code>, <code>prompt()</code>) produce browser-level dialogs that are <strong>not part of the DOM</strong>. They block JavaScript execution until dismissed. Playwright handles these via the <code>page.on('dialog')</code> event.</p>

<h4>Key API</h4>
<ul>
  <li><code>page.on('dialog', handler)</code> \u2014 Register a handler for ALL dialogs (alert, confirm, prompt, beforeunload)</li>
  <li><code>dialog.type()</code> \u2014 Returns <code>'alert'</code>, <code>'confirm'</code>, <code>'prompt'</code>, or <code>'beforeunload'</code></li>
  <li><code>dialog.message()</code> \u2014 The text displayed in the dialog</li>
  <li><code>dialog.accept(promptText?)</code> \u2014 Click OK. For prompts, optionally pass the input text.</li>
  <li><code>dialog.dismiss()</code> \u2014 Click Cancel</li>
  <li><code>dialog.defaultValue()</code> \u2014 For prompts, the default input value</li>
</ul>

<h4>Critical Rule: Handle Before Triggering</h4>
<p>You must register the dialog handler <strong>before</strong> performing the action that triggers the dialog. If a dialog appears without a handler, Playwright automatically dismisses it. This is different from some tools that pause execution when a dialog appears.</p>

<h4>Handling beforeunload Dialogs</h4>
<p>The <code>beforeunload</code> dialog appears when a user tries to leave a page with unsaved changes. By default, Playwright does not trigger beforeunload dialogs. To enable them, call <code>page.close({ runBeforeUnload: true })</code>.</p>`,

        codeExamples: [
          {
            title: "Handling All Types of Native Dialogs",
            description: "Complete test covering alert, confirm, prompt, and beforeunload dialogs",
            typescript: `import { test, expect } from '@playwright/test';

test('handle alert dialog', async ({ page }) => {
  await page.goto('https://app.example.com/dialogs');

  // Register handler BEFORE triggering the dialog
  page.on('dialog', async dialog => {
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Item saved successfully!');
    await dialog.accept();
  });

  await page.getByRole('button', { name: 'Save' }).click();
  // After dialog is dismissed, verify UI state
  await expect(page.getByText('Saved')).toBeVisible();
});

test('handle confirm dialog - accept and dismiss', async ({ page }) => {
  await page.goto('https://app.example.com/settings');

  // Test accepting the confirm dialog
  page.once('dialog', async dialog => {
    expect(dialog.type()).toBe('confirm');
    expect(dialog.message()).toContain('Are you sure');
    await dialog.accept(); // Click "OK"
  });

  await page.getByRole('button', { name: 'Delete Account' }).click();
  await expect(page.getByText('Account deleted')).toBeVisible();
});

test('handle prompt dialog with input', async ({ page }) => {
  await page.goto('https://app.example.com/workspace');

  // Handle prompt and provide input text
  page.once('dialog', async dialog => {
    expect(dialog.type()).toBe('prompt');
    expect(dialog.defaultValue()).toBe('Untitled');
    await dialog.accept('My New Project'); // Provide input value
  });

  await page.getByRole('button', { name: 'New Project' }).click();
  await expect(page.getByText('My New Project')).toBeVisible();
});

test('handle beforeunload dialog', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  // Make a change to trigger beforeunload
  await page.getByLabel('Content').fill('Unsaved changes...');

  // Handle the beforeunload dialog
  page.on('dialog', dialog => dialog.dismiss());

  // Trigger beforeunload by navigating away
  await page.goto('https://app.example.com/home');
});`
          }
        ]
      },

      // --- Section 4: File Upload & Download ---
      {
        id: "l3-s4",
        title: "File Upload & Download",
        content: `<p>Testing file operations is a common requirement: uploading profile pictures, importing CSV data, downloading reports, and exporting PDFs. Playwright provides dedicated APIs for both directions.</p>

<h4>File Upload</h4>
<ul>
  <li><code>locator.setInputFiles(path)</code> \u2014 Set files on an <code>&lt;input type="file"&gt;</code> element. Accepts a single path, array of paths, or file-like objects.</li>
  <li><code>page.on('filechooser')</code> \u2014 Handle non-input file pickers (e.g., custom dropzones that use the File API)</li>
  <li><code>locator.setInputFiles([])</code> \u2014 Clear previously selected files</li>
</ul>

<h4>File Download</h4>
<ul>
  <li><code>page.waitForEvent('download')</code> \u2014 Wait for a download to start</li>
  <li><code>download.suggestedFilename()</code> \u2014 The filename suggested by the server</li>
  <li><code>download.saveAs(path)</code> \u2014 Save the downloaded file to a specific path</li>
  <li><code>download.path()</code> \u2014 Path to the temporary download location</li>
  <li><code>download.failure()</code> \u2014 Returns error string if download failed, null otherwise</li>
</ul>

<h4>Buffer-Based Uploads</h4>
<p>You can upload files from memory using buffer objects instead of file paths. This is useful for generating test files on the fly without creating temporary files on disk.</p>

<blockquote>Pro Tip: Configure the download directory in <code>playwright.config.ts</code> via <code>use: { acceptDownloads: true }</code> to enable download handling. By default, downloads are accepted.</blockquote>`,

        codeExamples: [
          {
            title: "File Upload and Download Patterns",
            description: "Complete tests for uploading files, handling downloads, and buffer-based uploads",
            typescript: `import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test('upload a file using input element', async ({ page }) => {
  await page.goto('https://app.example.com/profile');

  // Set file on a standard <input type="file"> element
  const filePath = path.join(__dirname, 'fixtures', 'avatar.png');
  await page.getByLabel('Profile Picture').setInputFiles(filePath);

  // Verify the file was selected
  await expect(page.getByText('avatar.png')).toBeVisible();

  // Submit the form
  await page.getByRole('button', { name: 'Upload' }).click();
  await expect(page.getByText('Upload successful')).toBeVisible();
});

test('upload multiple files', async ({ page }) => {
  await page.goto('https://app.example.com/documents');

  // Upload multiple files at once
  await page.getByLabel('Attachments').setInputFiles([
    path.join(__dirname, 'fixtures', 'report.pdf'),
    path.join(__dirname, 'fixtures', 'data.csv'),
  ]);

  await expect(page.locator('.file-item')).toHaveCount(2);
});

test('upload from buffer (no file on disk needed)', async ({ page }) => {
  await page.goto('https://app.example.com/import');

  // Create file content in memory
  await page.getByLabel('CSV Import').setInputFiles({
    name: 'test-data.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('name,email\\nJane,jane@test.com\\nJohn,john@test.com'),
  });

  await page.getByRole('button', { name: 'Import' }).click();
  await expect(page.getByText('2 records imported')).toBeVisible();
});

test('handle file download', async ({ page }) => {
  await page.goto('https://app.example.com/reports');

  // Start waiting for download BEFORE clicking
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();

  const download = await downloadPromise;

  // Verify download details
  expect(download.suggestedFilename()).toBe('report-2024.pdf');
  expect(download.failure()).toBeNull();

  // Save to a specific path
  const savePath = path.join(__dirname, 'downloads', download.suggestedFilename());
  await download.saveAs(savePath);

  // Verify file exists and has content
  expect(fs.existsSync(savePath)).toBe(true);
  expect(fs.statSync(savePath).size).toBeGreaterThan(0);
});`
          }
        ]
      },

      // --- Section 5: Drag & Drop, Hover ---
      {
        id: "l3-s5",
        title: "Drag & Drop, Hover & Complex Mouse Actions",
        content: `<p>Some interactions go beyond simple clicks: drag-and-drop for sortable lists and kanban boards, hover states for tooltips and dropdown menus, and complex mouse gestures for drawing tools. Playwright provides both <strong>high-level</strong> and <strong>low-level</strong> APIs.</p>

<h4>High-Level API</h4>
<ul>
  <li><code>source.dragTo(target)</code> \u2014 Drag one element to another. Handles mousedown, mousemove, and mouseup automatically.</li>
  <li><code>locator.hover()</code> \u2014 Move mouse over the element (triggers CSS :hover and mouseover events)</li>
</ul>

<h4>Low-Level Mouse API</h4>
<p>For finer control, use <code>page.mouse</code>:</p>
<ul>
  <li><code>page.mouse.move(x, y)</code> \u2014 Move to absolute coordinates</li>
  <li><code>page.mouse.down()</code> / <code>page.mouse.up()</code> \u2014 Press/release mouse button</li>
  <li><code>page.mouse.click(x, y)</code> \u2014 Click at coordinates</li>
  <li><code>page.mouse.dblclick(x, y)</code> \u2014 Double-click at coordinates</li>
  <li><code>page.mouse.wheel(deltaX, deltaY)</code> \u2014 Scroll the mouse wheel</li>
</ul>

<h4>Keyboard Modifiers with Mouse Actions</h4>
<p>You can hold keyboard keys during mouse actions for multi-select, right-click context menus, etc.:</p>
<ul>
  <li><code>locator.click({ modifiers: ['Shift'] })</code> \u2014 Shift-click for range selection</li>
  <li><code>locator.click({ modifiers: ['Control'] })</code> \u2014 Ctrl-click for multi-selection</li>
  <li><code>locator.click({ button: 'right' })</code> \u2014 Right-click for context menus</li>
  <li><code>locator.dblclick()</code> \u2014 Double-click for editing</li>
</ul>`,

        codeExamples: [
          {
            title: "Drag & Drop, Hover, and Complex Mouse Interactions",
            description: "Complete test covering kanban drag, tooltip hover, and multi-select patterns",
            typescript: `import { test, expect } from '@playwright/test';

test('drag and drop between containers', async ({ page }) => {
  await page.goto('https://app.example.com/kanban');

  // High-level drag API: drag task from "To Do" to "In Progress"
  const task = page.locator('.task-card', { hasText: 'Write Tests' });
  const targetColumn = page.locator('.column', { hasText: 'In Progress' });

  await task.dragTo(targetColumn);

  // Verify the task moved to the new column
  await expect(
    targetColumn.locator('.task-card', { hasText: 'Write Tests' })
  ).toBeVisible();
});

test('hover to reveal tooltip', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Hover over an element to show tooltip
  await page.getByTestId('info-icon').hover();

  // Verify tooltip appears
  await expect(page.getByRole('tooltip')).toBeVisible();
  await expect(page.getByRole('tooltip')).toContainText('Click for details');
});

test('right-click context menu', async ({ page }) => {
  await page.goto('https://app.example.com/files');

  // Right-click to open context menu
  await page.getByText('document.pdf').click({ button: 'right' });

  // Interact with the context menu
  await expect(page.getByRole('menu')).toBeVisible();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
});

test('multi-select with modifier keys', async ({ page }) => {
  await page.goto('https://app.example.com/files');

  // Click first item
  await page.locator('.file-item').nth(0).click();

  // Ctrl+click to add more items to selection
  await page.locator('.file-item').nth(2).click({ modifiers: ['Control'] });
  await page.locator('.file-item').nth(4).click({ modifiers: ['Control'] });

  // Verify 3 items selected
  await expect(page.locator('.file-item.selected')).toHaveCount(3);

  // Shift+click for range selection
  await page.locator('.file-item').nth(0).click();
  await page.locator('.file-item').nth(5).click({ modifiers: ['Shift'] });
  await expect(page.locator('.file-item.selected')).toHaveCount(6);
});`
          }
        ]
      },

      // --- Section 6: Keyboard & Clipboard ---
      {
        id: "l3-s6",
        title: "Keyboard Shortcuts, Clipboard & Input Simulation",
        content: `<p>Beyond clicking and typing text, tests often need to simulate keyboard shortcuts (Ctrl+S, Ctrl+C/V), press special keys (Enter, Escape, Tab), and work with the clipboard. Playwright provides comprehensive keyboard APIs.</p>

<h4>Keyboard API</h4>
<ul>
  <li><code>page.keyboard.press('key')</code> \u2014 Press and release a key (e.g., <code>'Enter'</code>, <code>'Escape'</code>, <code>'Tab'</code>, <code>'ArrowDown'</code>)</li>
  <li><code>page.keyboard.type('text')</code> \u2014 Type text character by character (fires keydown, keypress, keyup for each)</li>
  <li><code>page.keyboard.down('key')</code> / <code>page.keyboard.up('key')</code> \u2014 Hold and release keys</li>
  <li><code>page.keyboard.insertText('text')</code> \u2014 Insert text without key events (like paste)</li>
  <li><code>page.keyboard.press('Control+a')</code> \u2014 Keyboard shortcuts with modifiers</li>
</ul>

<h4>Keyboard Shortcuts</h4>
<p>Use <code>+</code> to combine modifiers: <code>'Control+c'</code>, <code>'Control+Shift+k'</code>, <code>'Meta+s'</code> (Cmd+S on Mac). Playwright automatically maps <code>Control</code> to <code>Meta</code> on macOS when needed.</p>

<h4>Clipboard Operations</h4>
<p>For clipboard access, use <code>page.evaluate()</code> with the Clipboard API, or simulate Ctrl+C/Ctrl+V via keyboard shortcuts. Note that clipboard access may require granting permissions via <code>context.grantPermissions(['clipboard-read', 'clipboard-write'])</code>.</p>`,

        codeExamples: [
          {
            title: "Keyboard Shortcuts and Input Simulation",
            description: "Complete test covering special keys, shortcuts, and clipboard operations",
            typescript: `import { test, expect } from '@playwright/test';

test('keyboard shortcuts and special keys', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  // Type text into an editor
  const editor = page.getByRole('textbox', { name: 'Content' });
  await editor.fill('Hello World');

  // Select all text with Ctrl+A
  await editor.press('Control+a');

  // Copy with Ctrl+C
  await page.keyboard.press('Control+c');

  // Move to end and paste with Ctrl+V
  await editor.press('End');
  await page.keyboard.press('Control+v');

  // Use keyboard to navigate
  await page.keyboard.press('Tab');         // Move to next field
  await page.keyboard.press('Escape');      // Close a modal
  await page.keyboard.press('Enter');       // Submit a form

  // Arrow key navigation
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');       // Select dropdown option
});

test('keyboard shortcuts to save document', async ({ page }) => {
  await page.goto('https://app.example.com/document');

  await page.getByLabel('Title').fill('My Document');
  await page.getByLabel('Body').fill('Important content here');

  // Save with Ctrl+S (intercept the browser save dialog)
  await page.keyboard.press('Control+s');

  await expect(page.getByText('Document saved')).toBeVisible();
});

test('clipboard operations with permissions', async ({ context, page }) => {
  // Grant clipboard permissions
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('https://app.example.com/editor');

  // Write to clipboard programmatically
  await page.evaluate(() => navigator.clipboard.writeText('Pasted from clipboard'));

  // Paste into a field
  await page.getByLabel('Notes').click();
  await page.keyboard.press('Control+v');

  await expect(page.getByLabel('Notes')).toHaveValue('Pasted from clipboard');
});`
          }
        ]
      }
    ],

    // ---- MEMORY HOOK ----
    memoryHook: {
      emoji: "\u{1F3E2}",
      title: "The Office Building Analogy",
      analogy: "Think of complex interactions as navigating an office building. iFrames are offices with glass walls \u2014 you can see inside but need a keycard (frameLocator) to enter. Multiple tabs are different floors \u2014 you take the elevator (context.waitForEvent) to get there. Dialogs are the security guard intercepting you at the door \u2014 you must register your visitor pass (page.on('dialog')) before arriving. File uploads are the mailroom \u2014 you hand in your package (setInputFiles) at the counter. Downloads are picking up a delivery \u2014 you wait at reception (waitForEvent('download')) until it arrives.",
      explanation: "In interviews, use this analogy to show you understand the architectural boundaries: 'Each interaction type in Playwright requires a different access pattern. iFrames use scoped locators, tabs use context events, dialogs use event handlers. The key insight is that Playwright never requires global context switching \u2014 everything is scoped and chainable.'"
    },

    // ---- INTERVIEW QUESTIONS ----
    interviewQuestions: [
      // BASIC
      {
        id: "l3-q1",
        question: "How do you interact with elements inside an iframe in Playwright?",
        answer: `<p>Use <code>page.frameLocator(selector)</code> which returns a scoped <strong>FrameLocator</strong> object. Chain any locator method after it. The FrameLocator participates in auto-waiting, so if the iframe hasn\u2019t loaded yet, Playwright waits automatically. There\u2019s no global context switch like in other tools \u2014 you can interact with elements in multiple iframes without switching back.</p>
<pre><code class="language-typescript">const payment = page.frameLocator('#payment-iframe');
await payment.getByLabel('Card Number').fill('4111111111111111');
await payment.getByRole('button', { name: 'Pay' }).click();</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q2",
        question: "How do you handle a link that opens in a new tab in Playwright?",
        answer: `<p>Use <code>context.waitForEvent('page')</code> to listen for the new tab, then interact with the returned Page object. Start waiting <em>before</em> clicking the link that opens the tab.</p>
<pre><code class="language-typescript">const newPagePromise = context.waitForEvent('page');
await page.getByRole('link', { name: 'Docs' }).click();
const newPage = await newPagePromise;
await newPage.waitForLoadState();
await expect(newPage).toHaveURL(/docs/);</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q3",
        question: "How does Playwright handle JavaScript alert, confirm, and prompt dialogs?",
        answer: `<p>Register a handler via <code>page.on('dialog', handler)</code> <strong>before</strong> triggering the action that causes the dialog. The handler receives a Dialog object with <code>type()</code>, <code>message()</code>, <code>accept()</code>, and <code>dismiss()</code> methods. For prompts, pass input text to <code>dialog.accept('text')</code>. If no handler is registered, Playwright auto-dismisses dialogs.</p>
<pre><code class="language-typescript">page.once('dialog', async dialog =&gt; {
  expect(dialog.type()).toBe('confirm');
  await dialog.accept();
});
await page.getByRole('button', { name: 'Delete' }).click();</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q4",
        question: "How do you upload a file in Playwright?",
        answer: `<p>Use <code>locator.setInputFiles(path)</code> on an <code>&lt;input type="file"&gt;</code> element. It accepts a single file path, an array of paths for multiple files, or a buffer object for in-memory files. Use <code>setInputFiles([])</code> to clear the selection.</p>
<pre><code class="language-typescript">// Single file
await page.getByLabel('Avatar').setInputFiles('fixtures/photo.png');
// Multiple files
await page.getByLabel('Docs').setInputFiles(['a.pdf', 'b.pdf']);
// From buffer (no file on disk)
await page.getByLabel('CSV').setInputFiles({
  name: 'data.csv', mimeType: 'text/csv',
  buffer: Buffer.from('name\\nJane'),
});</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q5",
        question: "How do you handle file downloads in Playwright?",
        answer: `<p>Use <code>page.waitForEvent('download')</code> to wait for the download event, then use the Download object\u2019s methods: <code>suggestedFilename()</code> for the filename, <code>saveAs(path)</code> to save to disk, <code>path()</code> for the temp location, and <code>failure()</code> to check for errors. Ensure <code>acceptDownloads: true</code> in config.</p>
<pre><code class="language-typescript">const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;
expect(download.suggestedFilename()).toBe('report.pdf');
await download.saveAs('./downloads/report.pdf');</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l3-q6",
        question: "What is the difference between page.keyboard.press() and page.keyboard.type()?",
        answer: `<p><code>press(key)</code> simulates a single key press-and-release. It supports special keys (<code>'Enter'</code>, <code>'Tab'</code>, <code>'Escape'</code>) and shortcuts (<code>'Control+c'</code>). <code>type(text)</code> types each character sequentially, firing keydown, keypress, and keyup events for each character. Use <code>press()</code> for shortcuts and special keys; use <code>type()</code> when you need realistic character-by-character input with key events. For most form inputs, <code>locator.fill()</code> is preferred as it\u2019s faster and more reliable.</p>`,
        difficulty: "basic"
      },

      // INTERMEDIATE
      {
        id: "l3-q7",
        question: "How do you handle nested iframes in Playwright?",
        answer: `<p>Chain multiple <code>frameLocator()</code> calls: <code>page.frameLocator('#outer').frameLocator('#inner').getByRole('button').click()</code>. Each call scopes into the next iframe level. All chained locators participate in auto-waiting, so Playwright waits for each iframe to load before proceeding.</p>
<pre><code class="language-typescript">await page.frameLocator('#outer-frame')
  .frameLocator('#inner-frame')
  .getByLabel('Email')
  .fill('user@example.com');</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q8",
        question: "What is the difference between frameLocator() and frame() in Playwright?",
        answer: `<p><code>frameLocator()</code> returns a <strong>FrameLocator</strong> \u2014 a locator-like object that supports chaining (<code>.getByRole()</code>, <code>.locator()</code>) and auto-waiting. <code>frame()</code> returns a <strong>Frame</strong> object \u2014 similar to a Page with full API access (<code>frame.url()</code>, <code>frame.evaluate()</code>, <code>frame.goto()</code>). Use <code>frameLocator()</code> for element interactions; use <code>frame()</code> when you need frame-level operations like evaluating JavaScript or checking the frame URL.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q9",
        question: "How do you simulate drag and drop in Playwright?",
        answer: `<p>Use the high-level <code>source.dragTo(target)</code> API which handles mousedown, mousemove, and mouseup automatically. For finer control, use <code>page.mouse</code> methods: <code>mouse.move()</code>, <code>mouse.down()</code>, <code>mouse.move()</code> to destination, <code>mouse.up()</code>.</p>
<pre><code class="language-typescript">// High-level API
const task = page.locator('.task', { hasText: 'Bug Fix' });
const doneColumn = page.locator('.column', { hasText: 'Done' });
await task.dragTo(doneColumn);

// Low-level for precise control
const box = await page.locator('.draggable').boundingBox();
await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
await page.mouse.down();
await page.mouse.move(500, 300, { steps: 10 });
await page.mouse.up();</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q10",
        question: "How do you right-click or use keyboard modifiers with clicks in Playwright?",
        answer: `<p>Use the <code>button</code> and <code>modifiers</code> options on <code>click()</code>: <code>locator.click({ button: 'right' })</code> for right-click, <code>locator.click({ modifiers: ['Control'] })</code> for Ctrl-click (multi-select), <code>locator.click({ modifiers: ['Shift'] })</code> for Shift-click (range select). You can combine modifiers: <code>{ modifiers: ['Control', 'Shift'] }</code>.</p>
<pre><code class="language-typescript">// Right-click to open context menu
await page.getByText('file.pdf').click({ button: 'right' });
await page.getByRole('menuitem', { name: 'Delete' }).click();

// Ctrl+click for multi-select
await item1.click();
await item3.click({ modifiers: ['Control'] });</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q11",
        question: "How do you test a file upload when there is no input[type=file] element (custom dropzone)?",
        answer: `<p>Use the <code>page.on('filechooser')</code> event for custom file pickers that trigger the browser\u2019s native file dialog programmatically. Register the listener before the action that opens the file dialog.</p>
<pre><code class="language-typescript">const fileChooserPromise = page.waitForEvent('filechooser');
await page.getByText('Click or drag files here').click();
const fileChooser = await fileChooserPromise;
await fileChooser.setFiles('fixtures/document.pdf');
// fileChooser.isMultiple() tells if multi-select is allowed</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l3-q12",
        question: "How do you test hover-dependent UI elements like tooltips or dropdown menus?",
        answer: `<p>Use <code>locator.hover()</code> to trigger the hover state, then assert the tooltip or menu becomes visible. For nested hover menus, hover on each level sequentially. The hover state persists until you perform another action that moves the mouse.</p>
<pre><code class="language-typescript">await page.getByTestId('help-icon').hover();
await expect(page.getByRole('tooltip')).toBeVisible();
await expect(page.getByRole('tooltip')).toContainText('Click for help');

// Hover dropdown menu
await page.getByRole('menuitem', { name: 'File' }).hover();
await page.getByRole('menuitem', { name: 'Export' }).hover();
await page.getByRole('menuitem', { name: 'PDF' }).click();</code></pre>`,
        difficulty: "intermediate"
      },

      // ADVANCED
      {
        id: "l3-q13",
        question: "How would you test an OAuth flow that opens a popup window for authentication?",
        answer: `<p>Use <code>context.waitForEvent('page')</code> to capture the OAuth popup. Fill credentials in the popup page, submit, and wait for the popup to close. The original page should then reflect the authenticated state. All pages in the same context share cookies and session storage.</p>
<pre><code class="language-typescript">const popupPromise = context.waitForEvent('page');
await page.getByRole('button', { name: 'Login with GitHub' }).click();
const popup = await popupPromise;
await popup.getByLabel('Username').fill('testuser');
await popup.getByLabel('Password').fill('pass123');
await popup.getByRole('button', { name: 'Authorize' }).click();
// Popup closes, original page is now logged in
await expect(page.getByText('Welcome, testuser')).toBeVisible();</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q14",
        question: "How do you handle a sequence of multiple dialogs triggered by a single action?",
        answer: `<p>Use <code>page.on('dialog')</code> (not <code>page.once()</code>) to handle multiple consecutive dialogs. Track which dialog you\u2019re on using a counter or by inspecting the dialog message. Each dialog must be accepted or dismissed before the next one appears.</p>
<pre><code class="language-typescript">let dialogCount = 0;
page.on('dialog', async dialog =&gt; {
  dialogCount++;
  if (dialog.type() === 'confirm') {
    await dialog.accept();
  } else {
    await dialog.dismiss();
  }
});
await page.getByRole('button', { name: 'Process All' }).click();
expect(dialogCount).toBe(3);</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q15",
        question: "How do you test that a downloaded file has the correct content?",
        answer: `<p>After capturing the download with <code>waitForEvent('download')</code>, save it with <code>download.saveAs()</code>, then read and verify the file content using Node.js <code>fs</code> module. For CSV/JSON files, parse and assert the data. For PDFs, use a library like <code>pdf-parse</code>.</p>
<pre><code class="language-typescript">const download = await (await page.waitForEvent('download'));
const filePath = './temp/' + download.suggestedFilename();
await download.saveAs(filePath);

// Read and verify content
const content = fs.readFileSync(filePath, 'utf-8');
expect(content).toContain('Expected Header');
const rows = content.split('\\n');
expect(rows.length).toBeGreaterThan(10);</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q16",
        question: "How do you simulate complex mouse gestures like drawing on a canvas element?",
        answer: `<p>Use <code>page.mouse</code> low-level API to precisely control mouse movements. Get the canvas bounding box, then sequence <code>mouse.move()</code>, <code>mouse.down()</code>, multiple <code>mouse.move()</code> calls with <code>steps</code> for smooth paths, and <code>mouse.up()</code>.</p>
<pre><code class="language-typescript">const canvas = page.locator('#drawing-canvas');
const box = await canvas.boundingBox();
const startX = box!.x + 50, startY = box!.y + 50;

await page.mouse.move(startX, startY);
await page.mouse.down();
// Draw a line with smooth movement (20 intermediate steps)
await page.mouse.move(startX + 200, startY + 100, { steps: 20 });
await page.mouse.up();

// Verify drawing was created
await expect(canvas).toHaveScreenshot('drawn-line.png');</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q17",
        question: "What happens when multiple tabs are open and you interact with one? Does Playwright serialize or parallelize?",
        answer: `<p>Playwright can interact with <strong>multiple pages concurrently</strong> within the same test. Each page has its own independent connection to the browser. When you <code>await</code> an action on one page, only that specific operation blocks \u2014 other pages can continue processing in the background. You can use <code>Promise.all()</code> to interact with multiple pages simultaneously. However, within a single page, actions are serialized \u2014 you can\u2019t click two elements on the same page at the same time.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l3-q18",
        question: "Design a testing strategy for a complex file management application with drag-and-drop, bulk operations, and context menus.",
        answer: `<p>My strategy: (1) <strong>Drag & Drop</strong>: Use <code>source.dragTo(target)</code> for sortable lists, verify order with <code>toHaveText()</code> on the list. (2) <strong>Bulk Operations</strong>: Ctrl+click for multi-select, then verify selected count and execute bulk actions. (3) <strong>Context Menus</strong>: <code>click({ button: 'right' })</code>, assert menu items with <code>getByRole('menuitem')</code>. (4) <strong>File Upload</strong>: <code>setInputFiles()</code> for standard inputs, <code>waitForEvent('filechooser')</code> for custom dropzones. (5) <strong>Downloads</strong>: <code>waitForEvent('download')</code> + content verification. (6) Use Page Object Model to encapsulate complex interactions into reusable methods like <code>fileManager.dragFileTo(file, folder)</code>.</p>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 4,
    title: "Page Object Model in Playwright",
    subtitle: "Design Scalable, Maintainable Test Architectures with TypeScript Classes",
    category: "intermediate",
    icon: "\u{1F3D7}\uFE0F",
    objectives: [
      "Implement the Page Object Model pattern using TypeScript classes",
      "Design component-level page objects for reusable UI components",
      "Apply the Single Responsibility Principle to page object design",
      "Use fluent API patterns for chainable page object methods",
      "Integrate page objects with Playwright fixtures for dependency injection",
      "Identify and avoid common POM anti-patterns"
    ],
    estimatedTime: "55 min",

    sections: [
      // --- Section 1: Why POM ---
      {
        id: "l4-s1",
        title: "Why Page Object Model? The Problem It Solves",
        content: `<p>As test suites grow, raw Playwright tests become a <strong>maintenance nightmare</strong>. The same locator is duplicated across 50 tests. One CSS class change breaks 30 test files. Test code mixes "how" (UI mechanics) with "what" (business logic). The <strong>Page Object Model (POM)</strong> is the industry-standard solution.</p>

<h4>The Problem Without POM</h4>
<ul>
  <li><strong>Locator duplication</strong> \u2014 The selector <code>page.getByRole('button', { name: 'Submit' })</code> appears in 40 tests. When the button text changes to "Save", you update 40 files.</li>
  <li><strong>Fragile tests</strong> \u2014 Tests are coupled to UI implementation. A design refactor that doesn\u2019t change behavior breaks dozens of tests.</li>
  <li><strong>Poor readability</strong> \u2014 Tests mix low-level Playwright calls with business assertions, making it hard to understand what\u2019s being tested.</li>
  <li><strong>No reuse</strong> \u2014 Common flows (login, navigation, form filling) are copy-pasted instead of shared.</li>
</ul>

<h4>The POM Solution</h4>
<p>A Page Object is a <strong>TypeScript class</strong> that encapsulates all interactions with a specific page (or component) of your application. It provides <em>action methods</em> (login, fillForm, submitOrder) that abstract the underlying Playwright locators. Tests interact with pages through these clean, descriptive APIs.</p>

<h4>Key Benefits</h4>
<ul>
  <li><strong>Single Source of Truth</strong> \u2014 Each locator is defined once, in one place</li>
  <li><strong>Separation of Concerns</strong> \u2014 "How to interact" (page object) vs "what to verify" (test)</li>
  <li><strong>Readability</strong> \u2014 Tests read like user stories: <code>loginPage.login('user', 'pass')</code></li>
  <li><strong>Maintainability</strong> \u2014 UI changes require updates in one class, not 50 test files</li>
</ul>

<blockquote>Golden Rule: Tests should read like user stories. If a developer can\u2019t understand what a test does in 5 seconds, the abstraction is wrong.</blockquote>`,

        codeExamples: [
          {
            title: "Before & After: Test Without vs With POM",
            description: "Side-by-side comparison showing the maintenance improvement",
            typescript: `import { test, expect, Page } from '@playwright/test';

// ========================================
// \u274C WITHOUT POM \u2014 Locators scattered everywhere
// ========================================
test('user can log in (no POM)', async ({ page }) => {
  await page.goto('https://app.example.com/login');
  await page.getByLabel('Email').fill('admin@test.com');
  await page.getByLabel('Password').fill('secret123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

// If the button text changes to "Log In", you update 40+ tests \u{1F4A5}

// ========================================
// \u2705 WITH POM \u2014 Clean, maintainable, reusable
// ========================================

// --- pages/login.page.ts ---
class LoginPage {
  constructor(private page: Page) {}

  // Locators defined once
  private emailInput = this.page.getByLabel('Email');
  private passwordInput = this.page.getByLabel('Password');
  private signInButton = this.page.getByRole('button', { name: 'Sign In' });
  private dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard' });

  // Action methods
  async goto() {
    await this.page.goto('https://app.example.com/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async expectDashboardVisible() {
    await expect(this.dashboardHeading).toBeVisible();
  }
}

// --- tests/login.spec.ts ---
test('user can log in (with POM)', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin@test.com', 'secret123');
  await loginPage.expectDashboardVisible();
});

// Button text changes? Update ONE class, ZERO test files \u2705`
          }
        ]
      },

      // --- Section 2: Anatomy ---
      {
        id: "l4-s2",
        title: "Anatomy of a Playwright Page Object",
        content: `<p>A well-structured page object follows a consistent pattern: <strong>constructor</strong> receives the Page, <strong>locators</strong> are declared as class properties, and <strong>methods</strong> represent user actions. Let\u2019s break down each part.</p>

<h4>1. Constructor</h4>
<p>Every page object takes a Playwright <code>Page</code> object in its constructor. This is the connection to the browser page. The constructor may also perform no navigation \u2014 separate <code>goto()</code> methods are preferred for explicitness.</p>

<h4>2. Locators as Class Properties</h4>
<p>Declare locators as class properties using Playwright\u2019s locator API. They\u2019re lazy \u2014 they don\u2019t query the DOM until you interact with them. This means it\u2019s safe to declare them at construction time.</p>

<h4>3. Action Methods</h4>
<p>Public methods represent user-visible actions: <code>login()</code>, <code>searchFor()</code>, <code>addToCart()</code>. They should be named after what the <em>user</em> does, not what the DOM does. Avoid <code>clickSubmitButton()</code> \u2014 prefer <code>submitForm()</code>.</p>

<h4>4. Return Types</h4>
<p>Methods that navigate to a new page should return a new page object. Methods that stay on the same page can return <code>void</code> or <code>this</code> (for fluent chaining). This makes navigation flows type-safe.</p>

<h4>File Organization</h4>
<p>Store page objects in a <code>pages/</code> directory alongside your tests. Name files after the page: <code>login.page.ts</code>, <code>dashboard.page.ts</code>, <code>checkout.page.ts</code>.</p>`,

        codeExamples: [
          {
            title: "Production-Grade Page Object Structure",
            description: "Full LoginPage and DashboardPage with navigation return types",
            typescript: `import { type Page, type Locator, expect } from '@playwright/test';

// ============================================
// pages/login.page.ts
// ============================================
export class LoginPage {
  // Locators as readonly class properties (lazy, never stale)
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByLabel('Email address');
    this.passwordInput = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.errorMessage = page.getByRole('alert');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
  }

  async goto() {
    await this.page.goto('/login');
    await expect(this.signInButton).toBeVisible();
  }

  // Returns DashboardPage \u2014 makes navigation type-safe
  async loginAs(email: string, password: string): Promise<DashboardPage> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    return new DashboardPage(this.page);
  }

  async loginExpectingError(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    await expect(this.errorMessage).toBeVisible();
  }
}

// ============================================
// pages/dashboard.page.ts
// ============================================
export class DashboardPage {
  readonly welcomeHeading: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.welcomeHeading = page.getByRole('heading', { name: /Welcome/ });
    this.userMenu = page.getByTestId('user-menu');
    this.logoutButton = page.getByRole('menuitem', { name: 'Logout' });
  }

  async expectLoaded() {
    await expect(this.welcomeHeading).toBeVisible();
  }

  async logout(): Promise<LoginPage> {
    await this.userMenu.click();
    await this.logoutButton.click();
    return new LoginPage(this.page);
  }
}`
          }
        ]
      },

      // --- Section 3: Component Page Objects ---
      {
        id: "l4-s3",
        title: "Component Page Objects",
        content: `<p>Not every page object represents an entire page. Modern web apps are built with <strong>reusable components</strong>: navigation bars, data tables, modals, search boxes, pagination controls. These should have their own page objects.</p>

<h4>Why Component Page Objects?</h4>
<ul>
  <li><strong>DRY</strong> \u2014 A <code>NavigationBar</code> component appears on every page. Define it once, compose it into every page object.</li>
  <li><strong>Granularity</strong> \u2014 Page-level POM becomes unwieldy for complex pages with 50+ interactive elements. Breaking into components keeps each class focused.</li>
  <li><strong>Reusability</strong> \u2014 A <code>DataTable</code> component works the same whether it\u2019s on the Users page or the Products page.</li>
</ul>

<h4>Composition Pattern</h4>
<p>Page objects <strong>compose</strong> component objects as properties. The page object provides the parent context, and each component scopes its locators within that context using the component\u2019s root element.</p>

<h4>Scoped Components</h4>
<p>A key technique is <strong>scoping</strong>: the component receives a parent Locator (not just a Page), so its locators are relative to its container. This prevents collisions when multiple instances of the same component exist on one page.</p>`,

        codeExamples: [
          {
            title: "Reusable Component Page Objects",
            description: "NavigationBar, DataTable, and Modal components composed into a page",
            typescript: `import { type Page, type Locator, expect } from '@playwright/test';

// ============================================
// components/navigation-bar.ts
// ============================================
export class NavigationBar {
  private readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation');
  }

  async navigateTo(section: string) {
    await this.root.getByRole('link', { name: section }).click();
  }

  async search(query: string) {
    await this.root.getByPlaceholder('Search...').fill(query);
    await this.root.getByPlaceholder('Search...').press('Enter');
  }

  async getUserName(): Promise<string> {
    return await this.root.getByTestId('user-name').textContent() ?? '';
  }
}

// ============================================
// components/data-table.ts \u2014 Scoped to a root locator
// ============================================
export class DataTable {
  constructor(private readonly root: Locator) {}

  // Get all rows
  get rows() {
    return this.root.locator('tbody tr');
  }

  async getRowCount(): Promise<number> {
    return await this.rows.count();
  }

  async getCellText(row: number, column: number): Promise<string> {
    return await this.rows.nth(row).locator('td').nth(column).textContent() ?? '';
  }

  async sortByColumn(columnName: string) {
    await this.root.getByRole('columnheader', { name: columnName }).click();
  }

  async expectRowCount(expected: number) {
    await expect(this.rows).toHaveCount(expected);
  }
}

// ============================================
// pages/users.page.ts \u2014 Composes components
// ============================================
export class UsersPage {
  readonly nav: NavigationBar;
  readonly usersTable: DataTable;

  constructor(private readonly page: Page) {
    this.nav = new NavigationBar(page);
    // Scoped: DataTable only looks within #users-table
    this.usersTable = new DataTable(page.locator('#users-table'));
  }

  async goto() {
    await this.page.goto('/admin/users');
  }

  async addUser(name: string, email: string) {
    await this.page.getByRole('button', { name: 'Add User' }).click();
    await this.page.getByLabel('Name').fill(name);
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }
}`
          }
        ]
      },

      // --- Section 4: Fluent API ---
      {
        id: "l4-s4",
        title: "Fluent API & Method Chaining Patterns",
        content: `<p>A <strong>Fluent API</strong> allows methods to be chained together for readable, concise test code: <code>await form.fillName('Jane').fillEmail('jane@co.com').submit()</code>. In TypeScript page objects, this is achieved by returning <code>this</code> from action methods.</p>

<h4>When to Return <code>this</code></h4>
<p>Return <code>this</code> when the method keeps you on the same page/component and a chain of operations is common (form filling, configuration steps).</p>

<h4>When to Return a New Page Object</h4>
<p>Return a new page object when the action navigates to a different page (submitting a form that redirects, clicking a link to another section). This makes your tests <strong>type-safe</strong> \u2014 the compiler tells you which methods are available on the destination page.</p>

<h4>Builder Pattern for Complex Flows</h4>
<p>For complex multi-step operations (like creating an order with many options), use a builder-style pattern where each step returns <code>this</code> and a final <code>build()</code> or <code>submit()</code> triggers the action.</p>`,

        codeExamples: [
          {
            title: "Fluent API and Method Chaining",
            description: "Complete example of fluent page objects with builder pattern",
            typescript: `import { test, expect, type Page, type Locator } from '@playwright/test';

// ============================================
// pages/registration.page.ts \u2014 Fluent API
// ============================================
export class RegistrationPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/register');
    return this; // Allow chaining: await regPage.goto().fillName('Jane')
  }

  async fillName(name: string) {
    await this.page.getByLabel('Full Name').fill(name);
    return this; // Return this for chaining
  }

  async fillEmail(email: string) {
    await this.page.getByLabel('Email').fill(email);
    return this;
  }

  async fillPassword(password: string) {
    await this.page.getByLabel('Password').fill(password);
    return this;
  }

  async selectPlan(plan: 'free' | 'pro' | 'enterprise') {
    await this.page.getByRole('radio', { name: plan }).click();
    return this;
  }

  async acceptTerms() {
    await this.page.getByLabel('I accept the terms').check();
    return this;
  }

  // Terminal method: navigates away, returns new page object
  async submit(): Promise<WelcomePage> {
    await this.page.getByRole('button', { name: 'Create Account' }).click();
    return new WelcomePage(this.page);
  }
}

class WelcomePage {
  constructor(private readonly page: Page) {}

  async expectWelcomeMessage(name: string) {
    await expect(
      this.page.getByRole('heading', { name: \`Welcome, \${name}\` })
    ).toBeVisible();
  }
}

// ============================================
// tests/registration.spec.ts \u2014 Clean, readable test
// ============================================
test('complete registration flow', async ({ page }) => {
  const regPage = new RegistrationPage(page);

  // Fluent chain \u2014 reads like a user story
  const welcomePage = await (await (await (await (await (await regPage
    .goto())
    .fillName('Jane Smith'))
    .fillEmail('jane@example.com'))
    .fillPassword('SecureP@ss1'))
    .selectPlan('pro'))
    .acceptTerms())
    .submit();

  await welcomePage.expectWelcomeMessage('Jane Smith');
});`
          }
        ]
      },

      // --- Section 5: Fixtures + POM ---
      {
        id: "l4-s5",
        title: "Fixtures + Page Objects: Dependency Injection",
        content: `<p>Manually creating page objects in every test (<code>const loginPage = new LoginPage(page)</code>) gets repetitive. Playwright\u2019s <strong>custom fixtures</strong> solve this by <em>injecting</em> pre-built page object instances into your tests automatically.</p>

<h4>How It Works</h4>
<p>You extend Playwright\u2019s base <code>test</code> with custom fixtures that create page object instances. Your tests then receive page objects as parameters, just like they receive <code>page</code> and <code>context</code>.</p>

<h4>Benefits</h4>
<ul>
  <li><strong>No boilerplate</strong> \u2014 Page objects are created and disposed automatically</li>
  <li><strong>Consistent setup</strong> \u2014 Each test gets a fresh page object with identical initialization</li>
  <li><strong>Composable</strong> \u2014 Fixtures can depend on other fixtures (e.g., <code>dashboardPage</code> fixture can depend on <code>loginPage</code> fixture for auto-login)</li>
  <li><strong>Scope control</strong> \u2014 <code>{ scope: 'test' }</code> creates per-test instances, <code>{ scope: 'worker' }</code> shares across tests in a worker</li>
</ul>

<h4>test-scoped vs worker-scoped</h4>
<p><code>test</code> scope (default): New instance for every test. Perfect for page objects since each test gets a fresh page. <code>worker</code> scope: Shared across all tests in a worker thread. Used for expensive resources like database connections or authenticated browser states.</p>`,

        codeExamples: [
          {
            title: "Custom Fixtures for Page Object Injection",
            description: "Complete fixture setup providing LoginPage and DashboardPage to tests",
            typescript: `import { test as base, expect, type Page } from '@playwright/test';

// ============================================
// pages/login.page.ts (same as before)
// ============================================
class LoginPage {
  constructor(private readonly page: Page) {}
  readonly emailInput = this.page.getByLabel('Email');
  readonly passwordInput = this.page.getByLabel('Password');
  readonly signInButton = this.page.getByRole('button', { name: 'Sign In' });

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}

class DashboardPage {
  constructor(private readonly page: Page) {}
  readonly heading = this.page.getByRole('heading', { name: /Dashboard/ });

  async expectLoaded() {
    await expect(this.heading).toBeVisible();
  }
}

// ============================================
// fixtures.ts \u2014 Define custom fixtures
// ============================================
type MyFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  authenticatedPage: DashboardPage; // Auto-logs in
};

// Extend the base test with our fixtures
export const test = base.extend<MyFixtures>({
  // Simple fixture: just creates the page object
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  // Advanced fixture: auto-login before test, log out after
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin@test.com', 'secret123');
    const dashboard = new DashboardPage(page);
    await dashboard.expectLoaded();
    await use(dashboard); // Provide to test
    // Teardown: optional cleanup after test
  },
});

// ============================================
// tests/dashboard.spec.ts \u2014 Use fixtures
// ============================================
test('login and view dashboard', async ({ loginPage, dashboardPage }) => {
  await loginPage.goto();
  await loginPage.login('admin@test.com', 'secret123');
  await dashboardPage.expectLoaded();
});

test('dashboard shows data for authenticated user', async ({ authenticatedPage }) => {
  // Already logged in! No setup needed in the test body.
  await authenticatedPage.expectLoaded();
});`
          }
        ]
      },

      // --- Section 6: Anti-Patterns ---
      {
        id: "l4-s6",
        title: "Anti-Patterns & Best Practices",
        content: `<p>Page Object Model is simple in concept but easy to get wrong. Here are the most common anti-patterns and the best practices that prevent them.</p>

<h4>\u274C Anti-Pattern 1: Assertions in Page Objects</h4>
<p>Page objects should <strong>not</strong> contain assertions (except for "is loaded" checks). Assertions belong in tests. When you put assertions in page objects, you can\u2019t reuse the method for different test scenarios that expect different outcomes.</p>

<h4>\u274C Anti-Pattern 2: God Page Objects</h4>
<p>A single page object with 50+ methods and 100+ locators. Break it into component page objects. If a class is over 200 lines, it probably needs decomposition.</p>

<h4>\u274C Anti-Pattern 3: Over-Abstraction</h4>
<p>Creating page objects for pages you only test once, or wrapping every Playwright call in a method. Not every page needs a page object \u2014 simple utility pages can use raw Playwright.</p>

<h4>\u274C Anti-Pattern 4: Exposing Implementation Details</h4>
<p>Methods like <code>clickSubmitButton()</code> or <code>fillInputWithId123()</code> expose DOM structure. Prefer <code>submitForm()</code> or <code>fillShippingAddress()</code>.</p>

<h4>\u2705 Best Practices</h4>
<ul>
  <li><strong>Name methods after user actions</strong>: <code>login()</code>, <code>addToCart()</code>, <code>searchFor()</code></li>
  <li><strong>Make locators private</strong>: Only expose them if tests genuinely need to assert on them</li>
  <li><strong>One file per page object</strong>: <code>pages/login.page.ts</code>, <code>pages/checkout.page.ts</code></li>
  <li><strong>Use TypeScript access modifiers</strong>: <code>private</code> for locators, <code>public</code> for action methods</li>
  <li><strong>Document with JSDoc</strong>: Add comments explaining what each method does and when to use it</li>
  <li><strong>Return types for navigation</strong>: Methods that navigate should return the destination page object</li>
</ul>

<blockquote>The litmus test for a good page object: Can a new team member understand a test using this page object without looking at the page object\u2019s implementation?</blockquote>`,

        codeExamples: [
          {
            title: "Anti-Patterns vs Best Practices",
            description: "Side-by-side comparison of common mistakes and their fixes",
            typescript: `import { type Page, type Locator, expect } from '@playwright/test';

// ============================================
// \u274C ANTI-PATTERN: Assertions inside page object
// ============================================
class BadLoginPage {
  constructor(private page: Page) {}

  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Submit' }).click();
    // \u274C Don't assert here! What if a test EXPECTS a login failure?
    await expect(this.page.getByText('Welcome')).toBeVisible();
  }
}

// ============================================
// \u2705 BEST PRACTICE: Page object provides actions, test asserts
// ============================================
class GoodLoginPage {
  readonly errorMessage: Locator;  // Expose for assertions

  constructor(private readonly page: Page) {
    this.errorMessage = page.getByRole('alert');
  }

  private emailInput = this.page.getByLabel('Email');
  private passwordInput = this.page.getByLabel('Password');
  private submitButton = this.page.getByRole('button', { name: 'Submit' });

  /** Navigate to login page */
  async goto() {
    await this.page.goto('/login');
  }

  /** Fill credentials and submit \u2014 does NOT assert outcome */
  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

// Tests decide what to assert:
// test('successful login', ...) => loginPage.login(); expect(dashboard).toBeVisible();
// test('failed login', ...)     => loginPage.login(); expect(loginPage.errorMessage).toBeVisible();

// ============================================
// \u274C ANTI-PATTERN: God Page Object (too many responsibilities)
// ============================================
class GodDashboard {
  // 80+ methods, 100+ locators...
  async clickNavLink() { /* ... */ }
  async searchTable() { /* ... */ }
  async openModal() { /* ... */ }
  async fillModalForm() { /* ... */ }
  async sortTable() { /* ... */ }
  async paginateTable() { /* ... */ }
  // This class is 500+ lines and impossible to maintain
}

// ============================================
// \u2705 BEST PRACTICE: Decompose into components
// ============================================
class DashboardPage {
  readonly nav: NavigationBar;      // Reusable component
  readonly usersTable: DataTable;   // Reusable component
  readonly createModal: CreateUserModal; // Focused component

  constructor(private readonly page: Page) {
    this.nav = new NavigationBar(page);
    this.usersTable = new DataTable(page.locator('#users-table'));
    this.createModal = new CreateUserModal(page);
  }
}
// Each component is ~50-80 lines, focused, and reusable`
          }
        ]
      }
    ],

    // ---- MEMORY HOOK ----
    memoryHook: {
      emoji: "\u{1F374}",
      title: "The Restaurant Analogy",
      analogy: "A Page Object is like a <strong>waiter</strong> at a restaurant. You (the test) tell the waiter what you want: 'I\u2019ll have the login special.' The waiter (page object) goes to the kitchen (the DOM), handles all the complex steps (finding elements, clicking buttons, filling forms), and brings back the result. You never go into the kitchen yourself. If the kitchen remodels (UI refactor), the waiter adapts \u2014 your order stays the same.",
      explanation: "In interviews, use this: 'Page Objects separate WHAT from HOW. Tests describe what the user does (login, search, checkout). Page objects handle how it\u2019s done in the DOM. If the UI changes, only the page object updates \u2014 tests remain unchanged. Just like a restaurant menu doesn\u2019t change when the kitchen is remodeled.'"
    },

    // ---- INTERVIEW QUESTIONS ----
    interviewQuestions: [
      // BASIC
      {
        id: "l4-q1",
        question: "What is the Page Object Model (POM) and why is it used?",
        answer: `<p>The Page Object Model is a <strong>design pattern</strong> where each web page (or component) is represented by a TypeScript class. The class encapsulates all locators and interactions for that page, providing clean action methods to tests. POM is used to: (1) eliminate locator duplication, (2) separate "how to interact" from "what to verify", (3) improve test readability, and (4) make tests maintainable \u2014 UI changes require updates in one class instead of dozens of test files.</p>`,
        difficulty: "basic"
      },
      {
        id: "l4-q2",
        question: "How do you structure a basic Page Object class in Playwright?",
        answer: `<p>A page object has three parts: (1) a <strong>constructor</strong> that accepts a <code>Page</code> parameter, (2) <strong>locators</strong> declared as class properties, and (3) <strong>action methods</strong> that perform user interactions.</p>
<pre><code class="language-typescript">import { type Page, type Locator } from '@playwright/test';

export class SearchPage {
  readonly searchInput: Locator;
  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder('Search...');
  }
  async searchFor(query: string) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }
}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l4-q3",
        question: "Should page objects contain assertions? Why or why not?",
        answer: `<p><strong>Generally no</strong>. Page objects should provide action methods, while assertions belong in the test. If you put assertions inside page objects, you can\u2019t reuse the same method for tests that expect different outcomes (e.g., a test for successful login vs failed login both call <code>login()</code>, but assert differently). The exception is <code>expectLoaded()</code> methods that verify the page itself is in the correct state before interactions begin.</p>`,
        difficulty: "basic"
      },
      {
        id: "l4-q4",
        question: "What is the difference between returning void and returning this in page object methods?",
        answer: `<p>Returning <code>void</code> means the method performs an action without enabling chaining. Returning <code>this</code> enables <strong>fluent API chaining</strong>: <code>await form.fillName('Jane').fillEmail('j@co.com').submit()</code>. Return <code>this</code> when the action stays on the same page and chaining is natural. Return a <strong>new page object</strong> when the action navigates to a different page, making navigation type-safe.</p>
<pre><code class="language-typescript">async fillName(name: string) {
  await this.nameInput.fill(name);
  return this; // Enables chaining
}

async submit(): Promise&lt;ConfirmationPage&gt; {
  await this.submitBtn.click();
  return new ConfirmationPage(this.page); // New page
}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l4-q5",
        question: "How do you handle page navigation in the Page Object Model?",
        answer: `<p>Methods that cause navigation should <strong>return a new page object</strong> representing the destination page. This creates a type-safe chain: the compiler knows which methods are available on the new page. If the navigation is within the same page (e.g., tab switching), return <code>this</code> instead.</p>
<pre><code class="language-typescript">async clickCheckout(): Promise&lt;CheckoutPage&gt; {
  await this.checkoutButton.click();
  return new CheckoutPage(this.page);
}
// Usage: const checkout = await cart.clickCheckout();
//        await checkout.fillShipping(...);</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l4-q6",
        question: "Where should page object files be stored in a Playwright project?",
        answer: `<p>The convention is a <code>pages/</code> (or <code>page-objects/</code>) directory at the project root or alongside tests. Name files descriptively: <code>login.page.ts</code>, <code>dashboard.page.ts</code>. Component page objects go in <code>pages/components/</code>. The typical structure is:</p>
<pre><code class="language-typescript">// Project structure:
// tests/
//   login.spec.ts
//   dashboard.spec.ts
// pages/
//   login.page.ts
//   dashboard.page.ts
//   components/
//     navigation-bar.ts
//     data-table.ts
// fixtures.ts</code></pre>`,
        difficulty: "basic"
      },

      // INTERMEDIATE
      {
        id: "l4-q7",
        question: "What are Component Page Objects and when should you use them?",
        answer: `<p>Component page objects represent <strong>reusable UI components</strong> (navigation bars, data tables, modals, search boxes) rather than entire pages. Use them when: (1) a component appears on multiple pages, (2) a page has too many elements for a single class (God Object anti-pattern), or (3) a component has complex internal logic (sorting, pagination). Components are <strong>composed</strong> into page objects as properties.</p>
<pre><code class="language-typescript">export class AdminPage {
  readonly nav = new NavigationBar(this.page);
  readonly table = new DataTable(this.page.locator('#users'));
  readonly modal = new CreateUserModal(this.page);
  constructor(private readonly page: Page) {}
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q8",
        question: "How do you integrate Page Objects with Playwright fixtures?",
        answer: `<p>Extend Playwright\u2019s base <code>test</code> using <code>test.extend&lt;MyFixtures&gt;()</code>. Define each fixture as an async function that creates the page object, calls <code>use()</code> to provide it to the test, and optionally performs teardown. Tests then receive page objects as parameters.</p>
<pre><code class="language-typescript">type Fixtures = { loginPage: LoginPage };
export const test = base.extend&lt;Fixtures&gt;({
  loginPage: async ({ page }, use) =&gt; {
    const lp = new LoginPage(page);
    await lp.goto();
    await use(lp); // Inject into test
  },
});
// test('login', async ({ loginPage }) =&gt; { ... });</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q9",
        question: "What is the God Page Object anti-pattern and how do you fix it?",
        answer: `<p>A God Page Object is a single class with 50+ methods and 100+ locators that tries to represent an entire complex page. It violates the <strong>Single Responsibility Principle</strong>, is hard to navigate, and changes in one area risk breaking another. Fix it by <strong>decomposing</strong> into component page objects. For example, a DashboardPage with navigation, data table, and modal becomes three focused components composed into the page object.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q10",
        question: "How do you scope component page objects to avoid locator collisions?",
        answer: `<p>Pass a <strong>parent Locator</strong> (not the Page) to the component\u2019s constructor. The component\u2019s internal locators are then relative to its root element. This prevents collisions when multiple instances of the same component exist on one page (e.g., two DataTable components).</p>
<pre><code class="language-typescript">export class DataTable {
  constructor(private readonly root: Locator) {}
  get rows() { return this.root.locator('tbody tr'); }
  async sort(col: string) {
    await this.root.getByRole('columnheader', { name: col }).click();
  }
}
// Usage: different tables don't collide
const users = new DataTable(page.locator('#users-table'));
const orders = new DataTable(page.locator('#orders-table'));</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q11",
        question: "Should locators in page objects be public or private?",
        answer: `<p>Default to <strong>private</strong>. Locators are implementation details. Expose methods instead: <code>async fillEmail(email: string)</code> rather than exposing <code>emailInput</code>. Make locators <code>readonly</code> public only when tests genuinely need to assert on element state (e.g., <code>readonly errorMessage: Locator</code> so tests can do <code>expect(loginPage.errorMessage).toHaveText('Invalid credentials')</code>).</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l4-q12",
        question: "How do you handle dynamic content or conditional UI elements in Page Objects?",
        answer: `<p>Provide methods that check for element existence: <code>async isModalVisible(): Promise&lt;boolean&gt;</code> or use conditional flows: <code>async dismissCookieBannerIfPresent()</code>. For truly dynamic locators, accept parameters: <code>getRowByName(name: string)</code> that constructs the locator dynamically.</p>
<pre><code class="language-typescript">async dismissCookieBanner() {
  const banner = this.page.getByRole('dialog', { name: 'Cookies' });
  if (await banner.isVisible()) {
    await banner.getByRole('button', { name: 'Accept' }).click();
  }
}

getProductCard(name: string): Locator {
  return this.page.locator('.product-card').filter({ hasText: name });
}</code></pre>`,
        difficulty: "intermediate"
      },

      // ADVANCED
      {
        id: "l4-q13",
        question: "How would you design a Page Object architecture for a large enterprise application with 50+ pages?",
        answer: `<p>My architecture: (1) <strong>Base Page class</strong> with shared functionality (navigation, common elements, error handling). (2) <strong>Component layer</strong> for reusable widgets (DataTable, Modal, NavigationBar, Pagination). (3) <strong>Page layer</strong> that composes components and adds page-specific logic. (4) <strong>Fixtures layer</strong> for dependency injection and setup. (5) <strong>Flow helpers</strong> for multi-page workflows (checkout flow, registration flow). (6) File naming convention: <code>[feature].page.ts</code>, <code>[component].component.ts</code>. Avoid deep inheritance \u2014 prefer composition over inheritance.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q14",
        question: "What is the difference between test-scoped and worker-scoped fixtures, and when would you use each?",
        answer: `<p><strong>Test-scoped</strong> (default): New instance per test. Use for page objects since each test needs a fresh page state. <strong>Worker-scoped</strong>: Shared across all tests in a worker thread, created once. Use for expensive resources: authenticated browser <code>storageState</code>, database connections, or API clients. Worker-scoped fixtures can\u2019t depend on test-scoped fixtures (like <code>page</code>).</p>
<pre><code class="language-typescript">export const test = base.extend&lt;TestFixtures, WorkerFixtures&gt;({
  // Test-scoped: fresh per test
  homePage: async ({ page }, use) =&gt; { await use(new HomePage(page)); },
  // Worker-scoped: shared across tests
  apiClient: [async ({}, use) =&gt; {
    const client = await ApiClient.create();
    await use(client);
    await client.dispose();
  }, { scope: 'worker' }],
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q15",
        question: "How do you test multi-page workflows (e.g., a checkout flow spanning 4 pages) with POM?",
        answer: `<p>Create a <strong>flow helper</strong> class that chains page objects together. Each step returns the next page object, creating a type-safe pipeline. The flow helper encapsulates the complete journey, while individual page objects remain focused.</p>
<pre><code class="language-typescript">class CheckoutFlow {
  constructor(private page: Page) {}
  async complete(item: string, card: string) {
    const cart = new CartPage(this.page);
    await cart.addItem(item);
    const shipping = await cart.proceedToCheckout();
    await shipping.fillAddress('123 Main St');
    const payment = await shipping.continue();
    await payment.fillCard(card);
    const confirm = await payment.placeOrder();
    return confirm; // ConfirmationPage
  }
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q16",
        question: "Explain the pros and cons of composition vs inheritance for page objects.",
        answer: `<p><strong>Composition</strong> (preferred): Page objects contain component objects as properties (<code>this.nav = new NavBar(page)</code>). Pros: flexible, avoids diamond problem, easy to mix components. Cons: slight verbosity. <strong>Inheritance</strong>: Page objects extend a BasePage class. Pros: shared methods without repetition. Cons: tight coupling, brittle hierarchy, hard to change. Best practice: use <strong>composition for components</strong>, limited inheritance for a thin BasePage with truly universal behavior (like <code>goto()</code> or error screenshot capture).</p>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q17",
        question: "How do you handle authentication state across tests without logging in each time?",
        answer: `<p>Use Playwright\u2019s <code>storageState</code> feature: (1) Create a <strong>global setup</strong> script that logs in once and saves cookies/localStorage to a JSON file. (2) In <code>playwright.config.ts</code>, set <code>use: { storageState: 'auth.json' }</code>. (3) All tests start pre-authenticated. For multiple users, create separate storage state files per role.</p>
<pre><code class="language-typescript">// global-setup.ts
async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@test.com');
  await page.getByLabel('Password').fill('secret');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.context().storageState({ path: 'auth.json' });
  await browser.close();
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l4-q18",
        question: "What is over-abstraction in POM and how do you avoid it?",
        answer: `<p>Over-abstraction is creating page objects for every page, wrapping every single Playwright call, or creating unnecessary inheritance hierarchies. Signs: (1) page objects that are used by only one test, (2) methods that just wrap a single <code>click()</code> call, (3) 5+ levels of inheritance. Avoid it by: creating page objects only when locators are <strong>shared across 3+ tests</strong>, keeping simple one-off pages as raw Playwright code, and using the <strong>Rule of Three</strong> \u2014 abstract only when you see the same pattern three times.</p>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 5,
    title: "Playwright Fixtures & Dependency Injection",
    subtitle: "Master Custom Fixtures, Worker Scoping, and Test Setup Patterns",
    category: "intermediate",
    icon: "\u{1F3ED}",
    objectives: [
      "Understand Playwright's built-in fixtures (page, context, browser, request)",
      "Create custom fixtures for authentication, database seeding, and shared state",
      "Differentiate between test-scoped and worker-scoped fixtures",
      "Implement automatic fixture cleanup with proper teardown",
      "Use fixture overrides and composition for flexible test configuration"
    ],
    estimatedTime: "50 min",
    sections: [
      {
        id: "l5-s1",
        title: "The Philosophy of Playwright Fixtures",
        content: `<p>In legacy automation frameworks like Selenium (JUnit/TestNG), test setup and teardown are managed via life-cycle hooks: <code>@BeforeEach</code> and <code>@AfterEach</code>. In large-scale systems, this leads to <strong>brittle structures, global state contamination, and excessive boilerplate</strong>. If three different tests in the same file require three different browser states or database profiles, developers are forced to write complex conditional branch checks inside a single global hook, or split them into many small files.</p>

<h4>Playwright's Paradigm Shift</h4>
<p>Playwright completely redefines test initialization through <strong>Dependency Injection (DI) and Fixtures</strong>. Instead of running global setups before every test, Playwright tests explicitly declare the resources they need as function arguments (e.g., <code>test('cart', async ({ page, colesCartPage }) => { ... })</code>).</p>

<h4>Key Advantages of the Fixture Model</h4>
<ul>
  <li><strong>1. Lazy Loading:</strong> Playwright performs static analysis of your test's argument signature. If a test doesn't request a fixture, that fixture is never run. This dramatically increases test execution speed.</li>
  <li><strong>2. Encapsulated Teardown:</strong> Setup and teardown code are kept together inside a single generator function using a <code>yield</code> pattern. No more orphaned browser contexts if a test crashes.</li>
  <li><strong>3. Thread Safety:</strong> Every worker process receives its own isolated set of fixtures, preventing state collisions in highly parallel CI/CD environments.</li>
  <li><strong>4. Clean Test Code:</strong> Test scripts focus 100% on the user scenario, while architectural plumbing, logins, and API configurations are completely decoupled and managed under the hood.</li>
</ul>

<blockquote>Coles Case Study: In a typical checkout test, legacy suites require a 15-line <code>beforeEach</code> block that launches a browser, navigates to the Coles homepage, clicks "Log In", fills credentials, waits for the rewards badge, and navigates to the cart. With custom fixtures, this is simplified to: <code>test('checkout', async ({ colesLoggedInPage }) => { ... })</code>.</blockquote>`,
        codeExamples: [
          {
            title: "Legacy beforeEach vs. Playwright Fixture Pattern",
            description: "Refactoring high-boilerplate setups on the Coles website into elegant fixtures",
            typescript: `import { test as baseTest, expect, type Page } from '@playwright/test';

// ============================================
// ANTI-PATTERN: Heavy Boilerplate in beforeEach
// ============================================
test.describe('Legacy Style (Boilerplate)', () => {
  let authenticatedPage: Page;

  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.coles.com.au');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByLabel('Email address').fill('shopper@coles.com.au');
    await page.getByLabel('Password').fill('SecurePass123!');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('button', { name: 'My Account' })).toBeVisible({ timeout: 10000 });
    authenticatedPage = page;
  });

  test('can access premium cart items', async () => {
    await authenticatedPage.goto('https://www.coles.com.au/cart');
    await expect(authenticatedPage.getByText('Your trolley is empty')).toBeVisible();
  });
});

// ============================================
// CLEAN PATTERN: Decoupled Custom Fixtures
// ============================================
// Define the custom fixture type interface
type ColesFixtures = {
  colesLoggedInPage: Page;
};

// Extend the base test runner with our custom fixture
const test = baseTest.extend<ColesFixtures>({
  colesLoggedInPage: async ({ page }, use) => {
    // 1. Setup Phase: Handle login flow once
    await page.goto('https://www.coles.com.au');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByLabel('Email address').fill('shopper@coles.com.au');
    await page.getByLabel('Password').fill('SecurePass123!');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('button', { name: 'My Account' })).toBeVisible({ timeout: 10000 });

    // 2. Yield control to the test
    await use(page);

    // 3. Teardown Phase: Clean up browser state (runs automatically after the test finishes)
    await page.context().clearCookies();
  }
});

test('can access premium cart items using fixture', async ({ colesLoggedInPage }) => {
  await colesLoggedInPage.goto('https://www.coles.com.au/cart');
  await expect(colesLoggedInPage.getByText('Your trolley is empty')).toBeVisible();
});`
          }
        ]
      },
      {
        id: "l5-s2",
        title: "Built-in Playwright Fixtures",
        content: `<p>Playwright ships with several powerful, pre-configured fixtures out of the box. Understanding their lifecycle is essential for building optimal custom fixtures.</p>

<h4>Built-in Fixture Hierarchy</h4>
<ul>
  <li><strong><code>browser</code> (Worker-Scoped):</strong> The browser instance (Chromium, Firefox, WebKit) launched by Playwright. Shared across all tests in a single worker process.</li>
  <li><strong><code>context</code> (Test-Scoped):</strong> An isolated browser profile, similar to an Incognito window. Created fresh for every test, ensuring absolute session isolation.</li>
  <li><strong><code>page</code> (Test-Scoped):</strong> A single tab within the <code>context</code>. Most UI interactions happen through this fixture.</li>
  <li><strong><code>request</code> (Test-Scoped):</strong> An API request context. Inherits cookie/auth state from the active browser context, enabling hybrid API-UI tests.</li>
  <li><strong><code>browserName</code> (Worker-Scoped):</strong> A string representing the current browser being executed (e.g. <code>chromium</code>).</li>
</ul>

<blockquote>Woolworths Application: Understanding this lifecycle allows us to run isolated tests in parallel. Two parallel tests on Woolworths can add identical grocery specials (e.g., Woolworths Half-Price Milk) to their trolleys without ever seeing each other's selections, because their <code>context</code> fixtures represent completely distinct browser sessions with separate cookie caches.</blockquote>`,
        codeExamples: [
          {
            title: "Leveraging Built-In Fixtures for Session Control",
            description: "Executing isolated and multi-context checkout operations on the Woolworths site",
            typescript: `import { test, expect } from '@playwright/test';

test('verify isolated context separation', async ({ page: page1, context }) => {
  // Page 1: Navigate to Woolworths and search milk
  await page1.goto('https://www.woolworths.com.au');
  await page1.getByRole('combobox', { name: 'Search products' }).fill('Dairy Farmers Milk');
  await page1.getByRole('combobox', { name: 'Search products' }).press('Enter');

  // Open a completely separate tab in the same incognito context
  const page2 = await context.newPage();
  await page2.goto('https://www.woolworths.com.au/shop/recipes');
  
  // Both pages share the same session/cookies because they share the 'context' fixture
  await expect(page2.getByRole('button', { name: 'Login' })).toBeVisible();
  await page1.close();
  await page2.close();
});`
          }
        ]
      },
      {
        id: "l5-s3",
        title: "Custom Test-Scoped Page Object Fixtures",
        content: `<p>A major design pattern in enterprise-level frameworks is injecting Page Objects directly as fixtures. Instead of instantiating Page Objects inside every single test block, you extend Playwright's test runner, mapping custom page names to their classes. This gives you high-fidelity, clean test scripts containing strictly business flows.</p>

<h4>Why This is standard</h4>
<p>If you have 50 test files that interact with the Coles Cart Page, and the constructor signature of <code>ColesCartPage</code> changes (e.g., adding an API client dependency), a legacy framework would require modifying all 50 files. By injecting it as a fixture, you update the constructor call in exactly <strong>one place</strong> (the fixture definition file).</p>`,
        codeExamples: [
          {
            title: "Custom Page Object Injection Framework",
            description: "Creating a custom test runner that pre-injects Coles Page Objects",
            typescript: `import { test as baseTest, expect, type Page, type Locator } from '@playwright/test';

// ============================================
// page-objects/coles-home.page.ts
// ============================================
export class ColesHomePage {
  readonly searchInput: Locator;
  
  constructor(public readonly page: Page) {
    this.searchInput = page.getByRole('combobox', { name: 'Search products' });
  }

  async goto() {
    await this.page.goto('https://www.coles.com.au');
  }

  async searchProduct(name: string) {
    await this.searchInput.fill(name);
    await this.searchInput.press('Enter');
  }
}

// ============================================
// page-objects/coles-cart.page.ts
// ============================================
export class ColesCartPage {
  readonly trolleyTotal: Locator;

  constructor(public readonly page: Page) {
    this.trolleyTotal = page.getByTestId('trolley-total-price');
  }

  async verifyEmptyCart() {
    await expect(this.page.getByText('Your trolley is empty')).toBeVisible();
  }
}

// ============================================
// fixtures/coles-fixture.ts
// ============================================
type SupermarketPages = {
  colesHome: ColesHomePage;
  colesCart: ColesCartPage;
};

// Extend the base test with Page Object instantiations
export const test = baseTest.extend<SupermarketPages>({
  colesHome: async ({ page }, use) => {
    const home = new ColesHomePage(page);
    await home.goto();
    await use(home); // Injects colesHome into the test
  },
  colesCart: async ({ page }, use) => {
    const cart = new ColesCartPage(page);
    await use(cart); // Injects colesCart into the test
  }
});

export { expect };

// ============================================
// tests/coles-trolley.spec.ts
// ============================================
test('should verify initial empty shopping state', async ({ colesHome, colesCart }) => {
  // ColesHome is pre-loaded and page navigated automatically!
  await colesHome.searchProduct('Bega Cheese');
  
  // Transition directly to Cart interactions
  await colesCart.page.goto('https://www.coles.com.au/cart');
  await colesCart.verifyEmptyCart();
});`
          }
        ]
      },
      {
        id: "l5-s4",
        title: "Worker-Scoped Fixtures & Multi-Worker State",
        content: `<p>By default, Playwright custom fixtures are <strong>test-scoped</strong>; they run once before each test and tear down after each test. However, some resources are extremely slow to initialize, such as database pools, microservice mocks, or token generators. Running them for every single test dramatically slows down execution.</p>

<h4>Worker-Scoped Fixtures to the Rescue</h4>
<p>A worker-scoped fixture is initialized <strong>once per worker thread</strong> and is shared across all tests executed by that worker process. If you run your suite on 4 workers, a worker-scoped fixture will initialize only 4 times total, regardless of whether you have 100 tests.</p>

<h4>Syntax Warning</h4>
<p>Worker-scoped fixtures can only depend on other worker-scoped fixtures (e.g. they cannot depend on <code>page</code> or <code>context</code>, which are test-scoped). You must explicitly declare the scope in the fixture configuration: <code>{ scope: 'worker' }</code>.</p>`,
        codeExamples: [
          {
            title: "Seeding Global State for Woolworths Parallel Executions",
            description: "Creating a worker-scoped API client to fetch discount catalog headers once per worker",
            typescript: `import { test as baseTest, expect } from '@playwright/test';

// Define our types
type WorkerState = {
  mockSupermarketAPI: MockInventoryService;
};

type TestState = {
  storeSelectionPage: string;
};

class MockInventoryService {
  public initializedAt: number;
  constructor() {
    this.initializedAt = Date.now();
  }
  async getOffers() {
    return ['Half-Price Milk', 'Special Vegemite', 'Woolworths Bakery Mud Cake'];
  }
  async stop() {
    // Teardown resource
  }
}

// Extend base test with both Worker and Test scoped fixtures
export const test = baseTest.extend<TestState, WorkerState>({
  // 1. Declare Worker-Scoped Fixture
  mockSupermarketAPI: [async ({}, use) => {
    const service = new MockInventoryService();
    console.log('Worker started - Initializing inventory database pool...');
    
    await use(service);
    
    console.log('Worker finished - Closing database connections...');
    await service.stop();
  }, { scope: 'worker' }], // Explicitly mark scope

  // 2. Declare Test-Scoped Fixture that depends on our Worker Fixture
  storeSelectionPage: async ({ page, mockSupermarketAPI }, use) => {
    // This runs for each test, but leverages the worker-scoped service
    const offers = await mockSupermarketAPI.getOffers();
    await page.goto('https://www.woolworths.com.au');
    console.log('Using worker service loaded at: ' + mockSupermarketAPI.initializedAt);
    await use(offers[0]);
  }
});

test('test using shared dynamic inventory offers', async ({ page, storeSelectionPage }) => {
  await expect(page).toHaveURL('https://www.woolworths.com.au');
  console.log('Running test with offer item: ' + storeSelectionPage);
});`
          }
        ]
      },
      {
        id: "l5-s5",
        title: "Fixture Composition, Dependency Injection & Option Customization",
        content: `<p>Fixtures can be easily composed to create highly sophisticated test prerequisites. A fixture can consume other custom or built-in fixtures, forming an injection hierarchy. Additionally, custom configurations can be parameterized as "options" inside <code>playwright.config.ts</code> and injected at runtime.</p>

<h4>Fixture Composition Rules</h4>
<ul>
  <li>Fixtures can consume any fixture defined earlier in the extension chain or default built-ins.</li>
  <li>Cycle dependencies are strictly forbidden (e.g. Fixture A depends on B, which depends on A).</li>
  <li>Test-scoped fixtures can consume worker-scoped fixtures, but worker-scoped fixtures <strong>cannot</strong> consume test-scoped ones.</li>
</ul>

<blockquote>Coles Checkout Context: A <code>colesCartWithItems</code> fixture can depend on a logged-in page, inject itself into a search page, execute queries, add items, and yield the cart with items pre-seeded.</blockquote>`,
        codeExamples: [
          {
            title: "Advanced Fixture Composition with Config Options",
            description: "Composing custom supermarket store fixtures with config parameters",
            typescript: `import { test as baseTest, expect, type Page } from '@playwright/test';

// 1. Define custom config options
export type SupermarketOptions = {
  defaultStoreState: 'NSW' | 'VIC' | 'QLD';
};

type SupermarketFixtures = {
  storeNavigator: Page;
  colesLoggedInShopper: Page;
};

// 2. Extend the test runner, defining default options and custom composed fixtures
export const test = baseTest.extend<SupermarketOptions & SupermarketFixtures>({
  // Define default option value (can be overridden in playwright.config.ts)
  defaultStoreState: ['NSW', { option: true }],

  // Fixture A: Set location cookie based on option
  storeNavigator: async ({ page, defaultStoreState }, use) => {
    await page.goto('https://www.coles.com.au');
    
    // Inject state preference cookie
    await page.context().addCookies([{
      name: 'user-preferred-store',
      value: defaultStoreState,
      domain: '.coles.com.au',
      path: '/'
    }]);
    
    await use(page);
  },

  // Fixture B: Composes with Fixture A (storeNavigator) to login in localized store
  colesLoggedInShopper: async ({ storeNavigator }, use) => {
    await storeNavigator.goto('https://www.coles.com.au/login');
    await storeNavigator.getByLabel('Email address').fill('shopper@coles.com.au');
    await storeNavigator.getByLabel('Password').fill('SuperSecret123');
    await storeNavigator.getByRole('button', { name: 'Log in' }).click();
    
    await use(storeNavigator);
  }
});

// 3. Simple, readable test execution
test('should verify checkout catalog loads local store deals', async ({ colesLoggedInShopper, defaultStoreState }) => {
  await colesLoggedInShopper.goto('https://www.coles.com.au/checkout');
  console.log('Testing Coles checkout in region: ' + defaultStoreState);
  await expect(colesLoggedInShopper.getByText('Delivering to ' + defaultStoreState)).toBeVisible();
});`
          }
        ]
      },
      {
        id: "l5-s6",
        title: "Automatic Cleanup & Teardown Encapsulation",
        content: `<p>One of the primary causes of test flakiness in web test suites is <strong>state leakage</strong>. When a test changes the state of a user account (e.g., adding an item to the shopping cart, updating personal details) and does not cleanly revert the change, subsequent tests that reuse that account will fail.</p>

<h4>The Yield Teardown Pattern</h4>
<p>Playwright custom fixtures solve this perfectly by forcing developers to handle teardown within the same block as setup. The structure is:</p>
<pre><code class="language-typescript">setup();
try {
  await use(resource);
} finally {
  teardown();
}</code></pre>

<h4>Guaranteed Execution</h4>
<p>The code after the <code>use()</code> statement is guaranteed to execute, even if the test itself fails, throws an error, or times out. This is a massive upgrade over standard <code>afterEach</code> hooks, which can easily be bypassed or break if the test crashes in a way that blocks scope references.</p>`,
        codeExamples: [
          {
            title: "Self-Cleaning Cart Fixture on Woolworths Portal",
            description: "Developing a cart fixture that guarantees trolley emptying on test teardown",
            typescript: `import { test as baseTest, expect, type Page } from '@playwright/test';

type WoolworthsCartFixtures = {
  cleanCart: Page;
};

export const test = baseTest.extend<WoolworthsCartFixtures>({
  cleanCart: async ({ page }, use) => {
    // 1. Setup: Navigate to Woolworths and clean cart if items exist
    await page.goto('https://www.woolworths.com.au/shop/trolley');
    const clearButton = page.getByRole('button', { name: 'Clear trolley' });
    
    if (await clearButton.isVisible()) {
      await clearButton.click();
      await page.getByRole('button', { name: 'Confirm clear' }).click();
      await expect(page.getByText('Your trolley is empty')).toBeVisible();
    }

    try {
      // 2. Yield control to the actual test scenario
      await use(page);
    } finally {
      // 3. Teardown: Always run this, even if the test fails during checkout
      console.log('Teardown triggered: Ensuring Woolworths trolley is emptied...');
      await page.goto('https://www.woolworths.com.au/shop/trolley');
      const clearButtonOnTeardown = page.getByRole('button', { name: 'Clear trolley' });
      if (await clearButtonOnTeardown.isVisible()) {
        await clearButtonOnTeardown.click();
        await page.getByRole('button', { name: 'Confirm clear' }).click();
        console.log('Woolworths trolley cleared successfully.');
      }
    }
  }
});

test('should add premium sourdough to cart and verify checkout', async ({ cleanCart }) => {
  await cleanCart.goto('https://www.woolworths.com.au/shop/search?searchTerm=sourdough');
  await cleanCart.getByRole('button', { name: 'Add to trolley' }).first().click();
  
  // Verify quantity update
  await expect(cleanCart.getByTestId('trolley-quantity')).toHaveText('1');
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F3ED}",
      title: "The Luxury Hotel Butler Service",
      analogy: "Imagine staying at a luxury hotel. Instead of you (the test) having to build a bed, purchase toiletries, and stock the mini-bar (beforeEach setup), and then clean up, mop, and return keys to the lobby when leaving (afterEach teardown), you simply tell the front desk what you need. The Butler (Playwright Fixture) runs under the hood to prepare the room before you enter, stands by while you occupy it, and once you check out, meticulously cleans and resets everything. The next guest enters a pristine room without ever knowing you were there.",
      explanation: "Fixtures are self-contained, modular dependencies that declare exactly how to start and clean up after themselves. Playwright runs only the fixtures that your test actually requests, guarantees teardown even upon failure, and ensures zero state leaks between runs."
    },
    interviewQuestions: [
      {
        id: "l5-q1",
        question: "What is a Playwright fixture, and how does it differ from a standard beforeEach / afterEach hook in traditional runners?",
        answer: `<p>A <strong>Playwright fixture</strong> is an encapsulated, modular block of setup and teardown logic that can be injected into a test on demand. Unlike traditional <code>beforeEach</code>/<code>afterEach</code> hooks which run globally for every single test in a suite, fixtures are <strong>lazy-loaded</strong>; they only execute if a test explicitly lists them as arguments (e.g. <code>test('verify', async ({ myFixture }) => { ... })</code>).</p>
<p>Furthermore, fixtures unify setup and teardown in a single block using the <code>use()</code> statement, which isolates resource scope and prevents global variable leakage, making parallel execution far safer and cleaner.</p>`,
        difficulty: "basic"
      },
      {
        id: "l5-q2",
        question: "List the default built-in fixtures provided by Playwright out-of-the-box and explain their scope.",
        answer: `<p>Playwright provides the following primary built-in fixtures:</p>
<ul>
  <li><code>page</code> (Test-scoped): A fresh page/tab inside the browser context.</li>
  <li><code>context</code> (Test-scoped): A completely isolated browser context (like incognito mode).</li>
  <li><code>browser</code> (Worker-scoped): The global browser instance launched once per worker process.</li>
  <li><code>request</code> (Test-scoped): A pre-configured APIRequestContext for executing REST calls.</li>
  <li><code>browserName</code> (Worker-scoped): The string identifying the current browser (e.g. <code>chromium</code>, <code>webkit</code>).</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l5-q3",
        question: "How do you define and export a custom fixture using Playwright's test extend framework?",
        answer: `<p>You extend the base test runner by declaring custom fixture interfaces and using <code>baseTest.extend&lt;T&gt;()</code>. Inside the definition, you perform setup, invoke <code>use()</code> to inject the value, and follow up with optional teardown.</p>
<pre><code class="language-typescript">import { test as base } from '@playwright/test';

export const test = base.extend<{ colesToken: string }>({
  colesToken: async ({ page }, use) => {
    // Setup
    const token = '12345-auth-token';
    await use(token); // Injects token into test
    // Teardown
    console.log('Cleanup token...');
  }
});</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l5-q4",
        question: "What is the role of the use() call inside a custom fixture declaration, and what happens after it is executed?",
        answer: `<p>The <code>use()</code> statement is the bridge that yields execution control from the fixture to the actual test block. When Playwright reaches <code>await use(value)</code>, it pauses the fixture, injects the <code>value</code> into the test's argument signature, and executes the test. Once the test completes (or fails), execution returns to the fixture, running all code following the <code>use()</code> call. This is where you write teardown actions.</p>`,
        difficulty: "basic"
      },
      {
        id: "l5-q5",
        question: "Explain the concept of 'lazy loading' in the context of Playwright's fixtures.",
        answer: `<p>Playwright utilizes <strong>static analysis</strong> at runtime by inspecting the string parameters declared in a test's argument signature. If a test specifies <code>test('...', async ({ page, colesCartPage }) => { ... })</code>, Playwright parses those keys and executes only the <code>page</code> and <code>colesCartPage</code> fixtures. If another test in the same file only uses <code>{ page }</code>, the <code>colesCartPage</code> fixture setup is completely skipped for that test run, maximizing execution speed.</p>`,
        difficulty: "basic"
      },
      {
        id: "l5-q6",
        question: "Can you pass multiple custom fixtures to a single test block, and does the order of arguments matter?",
        answer: `<p>Yes, you can request as many custom fixtures as your test requires by listing them inside the destructuring argument: <code>async ({ colesHome, colesCart, loginClient }) => { ... }</code>. The order of the parameters does not matter to Playwright; it identifies fixtures strictly by their <strong>property names</strong> (keys) using reflection. Playwright will resolve and execute them in the correct dependency order defined in the extension file.</p>`,
        difficulty: "basic"
      },
      {
        id: "l5-q7",
        question: "How do you inject Page Objects as fixtures to eliminate page instantiation boilerplate in tests?",
        answer: `<p>To inject Page Objects as fixtures, extend Playwright's test suite and instantiate the Page Objects within the fixture declaration, passing the built-in <code>page</code> fixture into their constructor. Finally, yield the instance using <code>use()</code>.</p>
<pre><code class="language-typescript">import { test as base } from '@playwright/test';
import { ColesHomePage } from './ColesHomePage';

export const test = base.extend<{ colesHome: ColesHomePage }>({
  colesHome: async ({ page }, use) => {
    const home = new ColesHomePage(page);
    await home.goto();
    await use(home);
  }
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q8",
        question: "What is the difference between test-scoped and worker-scoped fixtures in terms of execution and lifecycle?",
        answer: `<p><strong>Test-Scoped</strong> fixtures are executed once per test. A fresh instance is created and torn down for each scenario, guaranteeing state isolation. <strong>Worker-Scoped</strong> fixtures are executed only once per worker process (thread) and shared across all tests running on that worker. They are ideal for heavy operations like starting a local database mock or fetching global authorization tokens. You declare a worker scope using the option <code>{ scope: 'worker' }</code>.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q9",
        question: "How do you implement robust error-tolerant teardown logic inside a custom fixture?",
        answer: `<p>To ensure teardown logic executes even if the test fails, crashes, or times out, you should wrap the <code>use()</code> statement in a <code>try...finally</code> block. Any code placed within the <code>finally</code> block is guaranteed to run after the test terminates.</p>
<pre><code class="language-typescript">export const test = base.extend({
  woolworthsSession: async ({ page }, use) => {
    await loginToWoolworths(page);
    try {
      await use(page);
    } finally {
      // Reverts state regardless of test success/failure
      await page.goto('https://www.woolworths.com.au/shop/trolley');
      await clearTrolley(page);
    }
  }
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q10",
        question: "What is Fixture Composition? Provide an example where one fixture depends on another.",
        answer: `<p><strong>Fixture Composition</strong> is the capability of a custom fixture to consume other fixtures as dependencies. For example, a localized supermarket home page fixture can consume the base <code>page</code> fixture and a custom geolocation cookie fixture.</p>
<pre><code class="language-typescript">export const test = base.extend<{ geoCookie: void, colesStorePage: Page }>({
  geoCookie: async ({ page }, use) => {
    await page.context().addCookies([{ name: 'store', value: 'NSW', domain: '.coles.au' }]);
    await use();
  },
  colesStorePage: async ({ page, geoCookie }, use) => {
    // geoCookie executes first to inject cookies
    await page.goto('https://www.coles.com.au');
    await use(page);
  }
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q11",
        question: "How do you define and inject custom options/parameters into a fixture from playwright.config.ts?",
        answer: `<p>You can define custom options by passing the option parameter config as an array with the <code>{ option: true }</code> flag inside the <code>extend</code> block. Tests or configuration files can then override this option.</p>
<pre><code class="language-typescript">// fixtures.ts
export const test = base.extend<{ storeId: string }>({
  storeId: ['1015', { option: true }], // default value as an option
  colesCart: async ({ page, storeId }, use) => {
    await page.goto('https://www.coles.com.au/store/' + storeId);
    await use(page);
  }
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q12",
        question: "How do you override built-in Playwright fixtures (like page or context) to automatically add global behaviors?",
        answer: `<p>You can override default fixtures like <code>page</code> by declaring them with the exact same name inside the <code>extend</code> block. Playwright injects the base version of the fixture (e.g. <code>page</code>) which you can customize before yielding.</p>
<pre><code class="language-typescript">export const test = base.extend({
  page: async ({ page }, use) => {
    // Global behavior: Add a standard header header to all browser requests
    await page.route('**/*', route => {
      const headers = { ...route.request().headers(), 'x-automation-agent': 'Playwright' };
      route.continue({ headers });
    });
    await use(page);
  }
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l5-q13",
        question: "How do you share authentication state across workers using worker-scoped fixtures to avoid logging in for each thread?",
        answer: `<p>You set up a worker-scoped fixture that handles authentication once, writes the <code>storageState</code> to a temporary JSON file per worker, and returns the path. Then, your test-scoped page fixture consumes this state to instantiate authenticated pages with zero repeated logins.</p>
<pre><code class="language-typescript">export const test = base.extend<{}, { sharedAuthState: string }>({
  sharedAuthState: [async ({}, use) => {
    const filePath = 'auth-state-worker-' + process.env.TEST_WORKER_INDEX + '.json';
    // Perform authentication with API or browser and save to filePath...
    await use(filePath);
  }, { scope: 'worker' }]
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l5-q14",
        question: "How does Playwright's fixture injection mechanism manage asynchronous setups and prevent race conditions during parallel execution?",
        answer: `<p>Playwright manages execution using a **directed acyclic graph (DAG)** constructed from the fixtures declared in the test signature. Each worker process is completely independent and has its own environment variables and event loop. Playwright ensures that if a fixture returns a Promise, it suspends execution of the test node until the setup Promise resolves. Because worker threads share absolutely no memory space, race conditions on UI state are physically impossible between parallel runs.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l5-q15",
        question: "How do you design a database-seeding fixture that rolls back changes on teardown, and why is this preferred over API cleanup?",
        answer: `<p>A database-seeding fixture initializes a transaction pool during setup, inserts test shopper profiles, and passes the profile details to the test. In the teardown block, it executes a SQL transaction rollback. This is preferred over API cleanup because it is <strong>instantaneous</strong>, bypasses UI/API flakiness, and executes at the database connection layer, guaranteeing that the DB is left pristine even if the network fails.</p>
<pre><code class="language-typescript">export const test = base.extend({
  dbShopper: async ({}, use) => {
    const transaction = await db.beginTransaction();
    const shopper = await db.insertShopper(transaction, 'test-coles-shopper');
    try {
      await use(shopper);
    } finally {
      await transaction.rollback(); // Guaranteed reset
      await db.close();
    }
  }
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l5-q16",
        question: "How would you design a mock API fixture in Playwright to simulate payment gateway failures in a Woolworths checkout flow?",
        answer: `<p>You compose a custom fixture that intercept network requests to the payment API using Playwright's <code>page.route()</code>. The fixture configures the page to intercept the specific endpoint and return a mocked 402 Payment Required or 500 error code, enabling robust negative checkout testing.</p>
<pre><code class="language-typescript">export const test = base.extend({
  mockFailedPayment: async ({ page }, use) => {
    await page.route('**/api/woolworths/checkout/pay', async route => {
      await route.fulfill({
        status: 402,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Insufficient Funds', code: 'ERR_INSUFFICIENT' })
      });
    });
    await use(page);
  }
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l5-q17",
        question: "Compare Playwright's Dependency Injection Fixture model with Selenium/JUnit's class inheritance setup.",
        answer: `<p>In Selenium/JUnit, modularity is limited because setups are driven by class inheritance (e.g. <code>BaseTestClass</code>). If a test needs only a subset of setups, developers must create multiple parent classes, leading to rigid, deep inheritance trees. Playwright's <strong>Dependency Injection</strong> is declarative and component-based. Tests list what they need as arguments, allowing composition rather than inheritance. This avoids thread-safety issues with static variables and simplifies multi-browser parallel setups.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l5-q18",
        question: "What are the best practices for structuring custom fixtures in a large-scale, enterprise-level test automation framework?",
        answer: `<p>Enterprise frameworks should follow these design principles:</p>
<ol>
  <li><strong>Modular Architecture:</strong> Separate fixtures into files based on concern (e.g., <code>api-fixtures.ts</code>, <code>page-fixtures.ts</code>, <code>db-fixtures.ts</code>) and combine them into a single unified <code>test</code> export.</li>
  <li><strong>Encapsulated Cleanups:</strong> Always write teardown code in a <code>finally</code> block after <code>use()</code> to prevent stale data.</li>
  <li><strong>Keep Options Configurable:</strong> Use Playwright Options for parameters like regional store IDs or customer types instead of hardcoding them.</li>
  <li><strong>Strict Scope Separation:</strong> Ensure worker-scoped fixtures never attempt to access test-scoped items.</li>
</ol>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 6,
    title: "Data-Driven & Parameterized Testing",
    subtitle: "Scale Your Tests with Dynamic Data, CSV/JSON Sources, and Environment Configs",
    category: "intermediate",
    icon: "\u{1F4CA}",
    objectives: [
      "Use test.describe.configure and parameterized tests for data-driven execution",
      "Load test data from JSON, CSV, and environment variables",
      "Implement dynamic test generation with loops and data providers",
      "Handle test data isolation and cleanup in parallel environments",
      "Manage sensitive credentials with environment variables and .env files"
    ],
    estimatedTime: "50 min",
    sections: [
      {
        id: "l6-s1",
        title: "The Principles of Data-Driven Testing",
        content: `<p>In web application testing, particularly in massive e-commerce systems like Coles or Woolworths, writing identical test scripts for different inputs is a major anti-pattern. If you need to test the product search engine for 50 distinct grocery items, copy-pasting the test code 50 times creates a maintenance disaster.</p>

<h4>Data-Driven Testing (DDT)</h4>
<p>DDT is a software testing methodology where <strong>test execution logic is completely separated from the test data</strong>. The test script serves as a generic template containing the execution steps, while the input parameters, expected assertions, and environment configurations are externalized into external files (JSON, CSV, or databases).</p>

<h4>Benefits of DDT in Playwright</h4>
<ul>
  <li><strong>Zero Code Redundancy:</strong> Write the checkout or search logic once, and execute it against thousands of inputs.</li>
  <li><strong>Independent Execution:</strong> Unlike simple loops inside a single test block (where the first failure aborts the rest), Playwright dynamically generates <strong>independent, isolated tests</strong> at configuration time.</li>
  <li><strong>Maximum Concurrency:</strong> Dynamically generated tests are distributed across all available worker processes, running in parallel for ultra-fast execution.</li>
  <li><strong>Precise Reporting:</strong> Each data set shows as a separate line item in your HTML report, with its own screenshot, video, and trace log.</li>
</ul>

<blockquote>Woolworths Application: A search test template can take parameters like <code>{ query: 'Apples', category: 'Fruit' }</code>. If 'Apples' fails due to out-of-stock badges, the dynamic tests for 'Oranges' and 'Milk' will still run, succeed, and report correctly.</blockquote>`,
        codeExamples: [
          {
            title: "Dynamic Parameterization Template",
            description: "Conceptual representation of separating query parameters from Woolworths test logic",
            typescript: `import { test, expect } from '@playwright/test';

// Define the shape of our search test data
interface SearchTestCase {
  searchQuery: string;
  expectedCategory: string;
}

// 1. Externalized Test Data (typically loaded from JSON/CSV)
const searchItems: SearchTestCase[] = [
  { searchQuery: 'Woolworths Full Cream Milk 2L', expectedCategory: 'Dairy' },
  { searchQuery: 'Coles Organic Bananas', expectedCategory: 'Fruit & Veg' },
  { searchQuery: 'Tip Top Sunblest Sliced Bread', expectedCategory: 'Bakery' }
];

// 2. Loop to Dynamically Generate Isolated Tests at Compile Time
for (const item of searchItems) {
  // Use unique test naming derived from the dynamic parameters
  test('verify product search results for: ' + item.searchQuery, async ({ page }) => {
    await page.goto('https://www.woolworths.com.au');
    
    const searchBar = page.getByRole('combobox', { name: 'Search products' });
    await searchBar.fill(item.searchQuery);
    await searchBar.press('Enter');
    
    // Validate that the results header or breadcrumb aligns with the expected category
    const categoryLink = page.getByRole('link', { name: item.expectedCategory }).first();
    await expect(categoryLink).toBeVisible({ timeout: 8000 });
  });
}`
          }
        ]
      },
      {
        id: "l6-s2",
        title: "Dynamic Test Generation using JSON Datasets",
        content: `<p>JSON (JavaScript Object Notation) is the native data storage format for TypeScript environments. Playwright allows you to load JSON data files directly using standard Node.js imports (<code>import data from './data.json'</code>) and iterate over them to spawn tests. This is the cleanest, most common way to build data-driven suites in modern JS test frameworks.</p>

<h4>Compile-Time Generation vs. Runtime Loop</h4>
<p>It is vital to understand that the <code>for...of</code> loop must be placed <strong>outside</strong> the <code>test()</code> block, at the top-level of the file. Playwright reads the test files at compile time to construct the execution tree. A loop inside a single <code>test</code> block represents only <em>one</em> test, meaning if the second iteration fails, the entire run fails and remaining items are skipped.</p>`,
        codeExamples: [
          {
            title: "Data-Driven JSON Search Engine on Coles",
            description: "Loading a JSON dataset of supermarket groceries to verify product matches",
            typescript: `import { test, expect } from '@playwright/test';

// Mock JSON data (in production, this would be: import searchData from '../data/searchData.json')
const colesSearchData = [
  { sku: 'dairy-01', query: 'Bega Sliced Cheese 250g', expectedBrand: 'Bega' },
  { sku: 'bakery-02', query: 'Coles Bakery Croissants 3 Pack', expectedBrand: 'Coles' },
  { sku: 'pantry-03', query: 'Vegemite Yeast Extract 220g', expectedBrand: 'Vegemite' }
];

test.describe('Coles Dynamic Catalog Search Suite', () => {
  
  // Dynamic generation loop
  for (const record of colesSearchData) {
    
    test('verify SKU: ' + record.sku + ' - query: "' + record.query + '"', async ({ page }) => {
      await page.goto('https://www.coles.com.au');
      
      const searchBox = page.getByRole('combobox', { name: 'Search products' });
      await searchBox.fill(record.query);
      await searchBox.press('Enter');
      
      // Target the product card and confirm the brand header is displayed correctly
      const productCard = page.locator('article').filter({ hasText: record.expectedBrand }).first();
      await expect(productCard).toBeVisible({ timeout: 10000 });
      
      // Confirm the search query matches the page title structure
      await expect(page).toHaveTitle(new RegExp(record.expectedBrand, 'i'));
    });
  }
});`
          }
        ]
      },
      {
        id: "l6-s3",
        title: "Parsing and Running Tests from CSV Data Sources",
        content: `<p>While developers prefer JSON, business analysts, manual testers, and product managers often maintain test case spreadsheets in CSV (Comma-Separated Values) format. To execute tests using a CSV file, we use Node.js's native file system library (<code>fs</code>) and a parser like <code>csv-parse/sync</code>.</p>

<h4>Integrating CSV Parsers</h4>
<p>Because Playwright runs in a Node.js environment, you have access to the full ecosystem of npm packages. Using synchronous file reading (<code>fs.readFileSync</code>) ensures that the CSV data is parsed and available <strong>before</strong> Playwright constructs its test list, which is an absolute requirement for dynamic test generation.</p>`,
        codeExamples: [
          {
            title: "Data-Driven CSV Discount Verification on Woolworths",
            description: "Reading a weekly grocery special CSV to verify correct discount percentage math",
            typescript: `import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { parse } from 'csv-parse/sync'; // Requires: npm install csv-parse

// 1. Read and parse CSV file synchronously at file load time
// Mock CSV content representation:
// product_id,product_name,original_price,promo_price
// 1024,Woolworths Tasmanian Salmon,30.00,15.00
// 2048,San Remo Spaghetti,2.60,1.30
const csvContent = 'product_id,product_name,original_price,promo_price\\n1024,Woolworths Tasmanian Salmon,30.00,15.00\\n2048,San Remo Spaghetti,2.60,1.30';

const records = parse(csvContent, {
  columns: true,
  skip_empty_lines: true
});

test.describe('Woolworths Promotional Specials Math Suite', () => {
  
  for (const row of records) {
    const original = parseFloat(row.original_price);
    const promo = parseFloat(row.promo_price);
    const expectedDiscount = Math.round(((original - promo) / original) * 100);

    test('verify product spec discount ID: ' + row.product_id + ' (' + row.product_name + ')', async ({ page }) => {
      await page.goto('https://www.woolworths.com.au/shop/search?searchTerm=' + row.product_name);
      
      // Locate the discount badge element
      const badge = page.getByText(expectedDiscount + '% off').first();
      
      // Verify correct discount is advertised on the product tile
      await expect(badge).toBeVisible({ timeout: 7000 });
    });
  }
});`
          }
        ]
      },
      {
        id: "l6-s4",
        title: "Secure Credential and Environment Configuration Management",
        content: `<p>Hardcoding sensitive credentials, API keys, or target application URLs inside test scripts is a severe security risk and a major technical debt. Modern test suites must support running across multiple environments (e.g. Local, Dev, Staging, Production) with secure credentials loaded on-demand.</p>

<h4>Environment Configuration Strategy</h4>
<ul>
  <li><strong>Environment Variables:</strong> System-level keys injected by CI/CD pipelines (e.g. GitHub Actions secrets).</li>
  <li><strong>Dotenv (<code>.env</code>):</strong> A secure, local file containing key-value configurations that is excluded from Git repositories (via <code>.gitignore</code>).</li>
  <li><strong>Config Selector:</strong> A mapping utility inside <code>playwright.config.ts</code> that selects base URLs based on an <code>ENV</code> parameter.</li>
</ul>`,
        codeExamples: [
          {
            title: "Multi-Environment Configurations on Coles",
            description: "Implementing environment selectors and loading dotenv variables for secure login",
            typescript: `import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 1. Load the appropriate .env file based on the process.env.NODE_ENV variable
const environment = process.env.NODE_ENV || 'staging';
dotenv.config({ path: path.resolve(__dirname, '..', '.env.' + environment) });

test.describe('Secure Authenticated Checkout Portal', () => {

  test('should login securely to customer profile', async ({ page }) => {
    // 2. Fetch secure credentials from environment variables
    const username = process.env.COLES_USER;
    const password = process.env.COLES_PASSWORD;
    const baseUrl = process.env.COLES_BASE_URL || 'https://staging.coles.com.au';

    if (!username || !password) {
      throw new Error('COLES_USER or COLES_PASSWORD environment variables are missing!');
    }

    await page.goto(baseUrl + '/login');
    await page.getByLabel('Email address').fill(username);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();

    // Verify login is successful
    await expect(page.getByRole('button', { name: 'My Account' })).toBeVisible();
  });
});`
          }
        ]
      },
      {
        id: "l6-s5",
        title: "Runtime Parameterization and Project-Level Data Injection",
        content: `<p>In addition to file-based data-driven testing, Playwright offers a native way to inject configuration parameters at runtime via <strong>Projects</strong> in <code>playwright.config.ts</code>. This allows developers to run the exact same test files across completely different brands, localized store regions, or viewports.</p>

<h4>Understanding Project Options</h4>
<p>Inside <code>playwright.config.ts</code>, each project can be assigned custom metadata in the <code>use</code> property. Playwright injects this configuration context into the tests, making it incredibly easy to execute e-commerce suites across distinct domains like Coles and Woolworths using the same generic test cases.</p>`,
        codeExamples: [
          {
            title: "Dynamic Cross-Brand Framework Configurations",
            description: "Setting up a multi-project configuration that injects brand parameters dynamically",
            typescript: `// ============================================
// playwright.config.ts
// ============================================
import { defineConfig } from '@playwright/test';

export interface BrandConfig {
  brandName: 'coles' | 'woolworths';
  domainUrl: string;
  searchPlaceholder: string;
}

export default defineConfig({
  projects: [
    {
      name: 'Coles-Desktop',
      use: {
        browserName: 'chromium',
        // Inject custom project metadata
        ...({
          brandName: 'coles',
          domainUrl: 'https://www.coles.com.au',
          searchPlaceholder: 'Search products'
        } as any)
      }
    },
    {
      name: 'Woolworths-Desktop',
      use: {
        browserName: 'chromium',
        ...({
          brandName: 'woolworths',
          domainUrl: 'https://www.woolworths.com.au',
          searchPlaceholder: 'Search groceries...'
        } as any)
      }
    }
  ]
});

// ============================================
// tests/brand-search.spec.ts
// ============================================
import { test, expect } from '@playwright/test';

test('verify generic search across brands', async ({ page }, testInfo) => {
  // Extract custom configuration from the project description
  const config = testInfo.project.use as any;
  
  await page.goto(config.domainUrl);
  
  const searchInput = page.getByPlaceholder(config.searchPlaceholder);
  await expect(searchInput).toBeVisible();
  
  await searchInput.fill('Organic Milk');
  await searchInput.press('Enter');
  
  console.log('Successfully completed search flow on brand: ' + config.brandName);
});`
          }
        ]
      },
      {
        id: "l6-s6",
        title: "Dynamic Configuration Overrides & Parallel Isolation",
        content: `<p>Sometimes, individual datasets inside a data-driven suite require specialized runtime execution rules. For example, a heavy payment transaction dataset may require an extended timeout, or a legacy store account checkout flow may require sequential (serial) execution to prevent parallel session logging blocks.</p>

<h4>Dynamic Configurations</h4>
<p>Playwright provides <code>test.describe.configure()</code>, which allows you to override configurations dynamically inside a describe block or file scope. You can adjust:
<ul>
  <li><code>mode</code>: Set to <code>'serial'</code> (sequential execution) or <code>'parallel'</code> (default dynamic worker allocation).</li>
  <li><code>timeout</code>: Increase executing window in milliseconds for slower database or transactional operations.</li>
  <li><code>retries</code>: Set custom retry limits for flaky data sets.</li>
</ul></p>

<blockquote>Thread-Safety Warning: When running tests in parallel, ensure your dynamic datasets do not rely on shared variables or write data to the same static storage keys simultaneously, as this will lead to catastrophic state collisions.</blockquote>`,
        codeExamples: [
          {
            title: "Dynamic Timeouts and Serial Overrides",
            description: "Executing complex checkout datasets sequentially with custom timing controls",
            typescript: `import { test, expect } from '@playwright/test';

const transactionalData = [
  { caseId: 'TX-001', flow: 'Standard Checkout', requiresSerial: true, customTimeout: 30000 },
  { caseId: 'TX-002', flow: 'ApplePay Integration', requiresSerial: false, customTimeout: 45000 },
  { caseId: 'TX-003', flow: 'Rewards Points Redemption', requiresSerial: true, customTimeout: 30000 }
];

test.describe('Woolworths Heavy Transactions Suite', () => {

  // Dynamic configuration overrides
  test.beforeAll(() => {
    // Force sequential execution for checkout flows to prevent user session collisions
    test.describe.configure({ mode: 'serial', retries: 2 });
  });

  for (const dataset of transactionalData) {
    
    test('execute payment flow: ' + dataset.caseId + ' (' + dataset.flow + ')', async ({ page }) => {
      // 1. Dynamic Timeout Adjustment per test case
      test.setTimeout(dataset.customTimeout);
      
      await page.goto('https://www.woolworths.com.au/shop/checkout');
      console.log('Running checkout flow: ' + dataset.flow + ' with timeout ' + dataset.customTimeout + 'ms');
      
      // Perform multi-step transactional flows
      await page.getByRole('button', { name: 'Proceed to Payment' }).click();
      await expect(page.getByText('Order Confirmation')).toBeVisible({ timeout: dataset.customTimeout - 5000 });
    });
  }
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F4CA}",
      title: "The Industrial Cookie Cutter Analogy",
      analogy: "Think of your test code as a heavy-duty industrial cookie cutter (the logic) and your dynamic datasets as different blocks of dough (the inputs). If you hardcode your data inside the test script, you are hand-shaping every single cookie from scratch—a highly tedious process prone to structural defects. By separating them, you use the exact same cookie cutter on dynamic batches of dough (JSON, CSV, DB, envs). The machinery stamps out hundreds of perfectly identical cookies in seconds, each with its own baking row (isolated parallel execution) and packaging (detailed reports).",
      explanation: "Data-driven testing separates execution steps from inputs. Playwright processes external data arrays at compile time to create independent tests. This ensures that a single data error does not break the entire pipeline, and enables high-performance parallel execution with beautiful, data-specific HTML reporting."
    },
    interviewQuestions: [
      {
        id: "l6-q1",
        question: "What is Data-Driven Testing (DDT), and how does Playwright support it natively?",
        answer: `<p><strong>Data-Driven Testing (DDT)</strong> is a design pattern where the test execution steps are separated from the input parameters and assertions. Playwright supports this natively because it executes in a **Node.js environment**. This allows developers to use standard JavaScript/TypeScript arrays and standard loops (like <code>for...of</code>) at the top-level of a test file to generate individual tests dynamically from external JSON, CSV, or config data.</p>`,
        difficulty: "basic"
      },
      {
        id: "l6-q2",
        question: "Why should you generate separate test blocks dynamically rather than using a loop inside a single test block?",
        answer: `<p>If you loop over data inside a single <code>test()</code> block and an assertion fails in the first iteration, the remaining data rows are <strong>never executed</strong>. The whole test aborts immediately.</p>
<p>By using a loop <strong>outside</strong> the <code>test()</code> block, Playwright treats each iteration as a **completely independent test case**. If one dynamic test fails, the others continue to run in parallel, have their own retry logs, capture individual screenshot/trace outputs, and display as distinct entries in CI reports.</p>`,
        difficulty: "basic"
      },
      {
        id: "l6-q3",
        question: "How do you load and read a local JSON file directly inside a TypeScript Playwright test script?",
        answer: `<p>Since Playwright natively supports TypeScript and compiles via ES Modules, you can import JSON files directly by configuring the tsconfig or using direct standard imports.</p>
<pre><code class="language-typescript">// Import JSON directly at the top of the file
import searchData from '../data/colesSearchData.json';
import { test } from '@playwright/test';

for (const data of searchData) {
  test('Search item: ' + data.query, async ({ page }) => {
    // Test logic...
  });
}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l6-q4",
        question: "What is the purpose of test.describe.configure() in Playwright, and what parameters can it control?",
        answer: `<p><code>test.describe.configure()</code> is used to dynamically adjust execution configurations for a specific file or nested <code>describe</code> block at runtime. It can control:</p>
<ul>
  <li><code>mode</code>: Set execution style (e.g. <code>'parallel'</code> for worker execution or <code>'serial'</code> for sequential execution).</li>
  <li><code>timeout</code>: Define maximum test runtime in milliseconds.</li>
  <li><code>retries</code>: Set custom retry limits for flaky suites.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l6-q5",
        question: "How do you access environment variables inside a Playwright test, and why is this useful?",
        answer: `<p>Environment variables are accessed via Node's native <code>process.env</code> object. This is highly useful for pointing tests to different environments (Dev, Staging, Prod) or loading secure authentication credentials without committing secrets to version control.</p>
<pre><code class="language-typescript">test('check base url', async ({ page }) => {
  const url = process.env.COLES_URL || 'https://www.coles.com.au';
  await page.goto(url);
});</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l6-q6",
        question: "How can you dynamically name your tests in a data-driven loop to ensure reports are legible?",
        answer: `<p>You dynamically name tests by using string interpolation inside the <code>test()</code> definition block, leveraging the dynamic data values (like ID, search terms, or SKU) to generate highly descriptive names that appear cleanly in reports.</p>
<pre><code class="language-typescript">for (const data of testData) {
  test('SKU: ' + data.sku + ' - should verify: ' + data.expectedBrand, async ({ page }) => {
    // ...
  });
}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l6-q7",
        question: "How do you parse and load a CSV file synchronously for dynamic test generation in Playwright?",
        answer: `<p>To read CSV files, you leverage Node's file system <code>fs</code> and the <code>csv-parse/sync</code> library. You must read the file synchronously before calling the test loop, ensuring that the test cases are defined when Playwright registers the suite.</p>
<pre><code class="language-typescript">import { test } from '@playwright/test';
import * as fs from 'fs';
import { parse } from 'csv-parse/sync';

const rawData = fs.readFileSync('specials.csv', 'utf-8');
const records = parse(rawData, { columns: true });

for (const row of records) {
  test('Test product ' + row.id, async ({ page }) => {
    // ...
  });
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q8",
        question: "Explain how to utilize Playwright Project configurations to run the exact same test file against different brand URLs.",
        answer: `<p>You can declare project scopes inside <code>playwright.config.ts</code> and assign custom properties inside the <code>use</code> property. The tests can then extract this configuration dynamically via the <code>testInfo.project</code> parameter.</p>
<pre><code class="language-typescript">// playwright.config.ts
export default {
  projects: [
    { name: 'Coles', use: { baseURL: 'https://www.coles.com.au' } },
    { name: 'Woolworths', use: { baseURL: 'https://www.woolworths.com.au' } }
  ]
};

// test.spec.ts
test('Verify Homepage', async ({ page }) => {
  await page.goto('/'); // Automatically resolves using the project's baseURL!
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q9",
        question: "What is dotenv, and how do you configure it in Playwright to load distinct .env files for different environments?",
        answer: `<p><code>dotenv</code> is an npm library that loads variables from a <code>.env</code> file into <code>process.env</code>. You can configure Playwright to load specific environment files (e.g. <code>.env.staging</code> vs. <code>.env.production</code>) at the top of <code>playwright.config.ts</code> using a path utility.</p>
<pre><code class="language-typescript">import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environmental file based on CLI input (e.g., NODE_ENV=staging)
const env = process.env.NODE_ENV || 'staging';
dotenv.config({ path: path.resolve(__dirname, '.env.' + env) });</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q10",
        question: "How do you dynamically skip or filter out tests inside a loop based on the data properties at runtime?",
        answer: `<p>You leverage the <code>test.skip()</code> or <code>test.fixme()</code> APIs inside the dynamic test block. By executing a simple condition check on the active data record, you can programmatically skip execution before performing any browser actions.</p>
<pre><code class="language-typescript">for (const data of datasets) {
  test('Test SKU: ' + data.sku, async ({ page }) => {
    // Dynamically skip if stock level is marked out-of-stock
    test.skip(data.inStock === false, 'Product is currently out of stock');
    
    await page.goto('https://www.coles.com.au');
    // ...
  });
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q11",
        question: "What is the difference between testInfo.workerIndex and testInfo.parallelIndex, and how can they prevent database record collision?",
        answer: `<p><code>testInfo.workerIndex</code> returns a unique zero-indexed identifier for the active worker process, while <code>testInfo.parallelIndex</code> tracks the active thread inside that worker. You can use <code>workerIndex</code> to append unique identifiers to test database records or login credentials, ensuring that worker threads never log in or modify the same test shopper accounts concurrently.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q12",
        question: "How do you implement data-driven visual regression tests in Playwright, ensuring separate screenshot baselines?",
        answer: `<p>You can run visual regression tests inside a data loop using <code>toHaveScreenshot()</code>. To prevent dynamic tests from overwriting the same baseline screenshot file, you pass a unique name containing the dynamic parameters as an argument to the matcher.</p>
<pre><code class="language-typescript">for (const item of catalogItems) {
  test('Visual baseline for: ' + item.name, async ({ page }) => {
    await page.goto(item.url);
    // Unique naming ensures separate screenshots are saved
    await expect(page).toHaveScreenshot('catalog-' + item.id + '.png');
  });
}</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l6-q13",
        question: "How do you guarantee thread safety and prevent data collisions when running data-driven tests in parallel?",
        answer: `<p>To ensure thread safety in highly parallel environments, follow these rules:</p>
<ol>
  <li><strong>State Isolation:</strong> Never write or push to shared variables outside the test block during test execution.</li>
  <li><strong>Unique User Pools:</strong> Allocate a unique user account per worker using <code>process.env.TEST_WORKER_INDEX</code> or map dynamic test records to separate store profiles.</li>
  <li><strong>Randomize Dynamic Inputs:</strong> Add unique IDs (such as timestamps or UUIDs) to dynamic actions (e.g. creating a shopper list named <code>'List_' + Date.now()</code>) so workers do not modify the same records.</li>
</ol>`,
        difficulty: "advanced"
      },
      {
        id: "l6-q14",
        question: "How do you load dynamic test data from a SQL database before test execution in Playwright?",
        answer: `<p>Because Playwright runs on Node.js, you can import databases clients (like <code>pg</code> or <code>mysql2</code>) inside <code>playwright.config.ts</code> or a setup helper. You write an asynchronous function that executes queries to fetch the records, and then resolve them before exporting the test suite or utilizing them in the file loop.</p>
<p><em>Correction:</em> Playwright requires tests to be defined synchronously during file load. A better practice is to write a Node script that runs <strong>before</strong> Playwright and generates a local JSON data file, which Playwright can then read synchronously.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l6-q15",
        question: "How do you handle dynamic test generation when the test data must be retrieved from a slow asynchronous external REST API?",
        answer: `<p>Since Playwright requires all <code>test()</code> blocks to be declared **synchronously** when files are parsed, you cannot perform an <code>await fetch()</code> directly at the top-level of a test file. To resolve this, you execute a pre-test Node.js script (configured in your <code>package.json</code> or a global setup script) that fetches the API data asynchronously, writes it to a temporary JSON file, and then initiates the Playwright runner.</p>
<pre><code class="language-json">// package.json
{
  "scripts": {
    "test:ddt": "node scripts/fetch-test-data.js && npx playwright test"
  }
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l6-q16",
        question: "How do you configure playwright.config.ts to execute the same dynamic test suite across multiple localized regions (e.g. Coles NSW vs. Coles VIC)?",
        answer: `<p>You declare regional config items as custom variables in your project configuration array, then use standard fixtures to intercept the page requests or set cookie regions according to the active project's parameters.</p>
<pre><code class="language-typescript">// playwright.config.ts
export default {
  projects: [
    { name: 'Coles-NSW', use: { defaultStoreState: 'NSW' } },
    { name: 'Coles-VIC', use: { defaultStoreState: 'VIC' } }
  ]
};</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l6-q17",
        question: "How do you implement dynamic retries or quarantine rules for specific flaky datasets within a parameterized suite?",
        answer: `<p>You can execute conditional overrides inside the dynamic test block using the <code>test.info()</code> object. You can inspect the dataset's parameters, and if the data is flagged as high-flakiness or quarantine, programmatically set the retry count or mark it as an expected failure.</p>
<pre><code class="language-typescript">for (const data of datasets) {
  test('Verify: ' + data.name, async ({ page }, testInfo) => {
    if (data.isLegacyAPI) {
      // Dynamic retry adjustment for older APIs
      testInfo.retry = 3;
    }
    // Test logic...
  });
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l6-q18",
        question: "What are the performance considerations when dynamically generating thousands of tests from large external datasets in Playwright?",
        answer: `<p>When scaling to thousands of dynamic tests, keep these performance strategies in mind:</p>
<ol>
  <li><strong>Sharding:</strong> Distribute the dynamic tests across multiple CI machines using Playwright sharding (<code>--shard=x/y</code>).</li>
  <li><strong>Avoid heavy setups inside the loop:</strong> Do not load large database clients or launch heavyweight services inside each individual test block. Use worker-scoped fixtures to share connections.</li>
  <li><strong>Keep test bodies lean:</strong> Focus on checking targeted items (assertions) per dataset, rather than executing long, multi-page end-to-end checkout flows for every single SKU.</li>
</ol>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 7,
    title: "Test Runner, Projects & Configuration",
    subtitle: "Master playwright.config.ts, Multi-Browser Projects, and Global Setup",
    category: "intermediate",
    icon: "\u2699\uFE0F",
    objectives: [
      "Configure playwright.config.ts for multi-browser, multi-device test execution",
      "Set up projects for different environments (staging, production, mobile)",
      "Implement globalSetup and globalTeardown for shared infrastructure",
      "Use test.beforeAll, test.beforeEach, test.afterEach hooks effectively",
      "Configure retries, reporters, and test filtering with tags and grep"
    ],
    estimatedTime: "55 min",
    sections: [
      {
        id: "l7-s1",
        title: "The Architecture of playwright.config.ts",
        content: `<p>In modern web test frameworks, execution parameters must be decoupled from test logic. In Playwright, the single source of truth for runtime orchestration is the <code>playwright.config.ts</code> file. This file controls timeout periods, parallel workers count, browser choices, retry strategies, and global hooks.</p>

<h4>Key Configuration Properties</h4>
<ul>
  <li><strong><code>testDir</code>:</strong> The root directory where Playwright searches for test spec files.</li>
  <li><strong><code>fullyParallel</code>:</strong> Boolean that dictates whether all tests in all files run concurrently.</li>
  <li><strong><code>workers</code>:</strong> Controls the maximum number of concurrent worker processes launched on the CPU.</li>
  <li><strong><code>retries</code>:</strong> The number of times a failing test is rerun to isolate flaky failures before declaring CI red.</li>
  <li><strong><code>use</code>:</strong> Global defaults injected into every test project, such as <code>baseURL</code>, <code>headless</code>, <code>viewport</code>, and <code>actionTimeout</code>.</li>
</ul>

<blockquote>Coles Case Study: Configuring the framework to dynamically toggle between a fast local developer run (1 worker, headed browser, mock endpoints) and a high-performance CI pipeline (4 workers, headless, real staging URLs) is achieved completely through environment variable mappings in this single file.</blockquote>`,
        codeExamples: [
          {
            title: "Production-Grade playwright.config.ts Selector",
            description: "A secure, robust configuration file mapping Coles and Woolworths test parameters",
            typescript: `import { defineConfig, devices } from '@playwright/test';

// 1. Dynamic Staging vs. Production URL selector based on variables
const supermarketBrand = process.env.SUPERMARKET_BRAND || 'coles';
const envMode = process.env.ENV_MODE || 'staging';

const baseUrls = {
  coles: {
    staging: 'https://staging.coles.com.au',
    production: 'https://www.coles.com.au'
  },
  woolworths: {
    staging: 'https://staging.woolworths.com.au',
    production: 'https://www.woolworths.com.au'
  }
};

const selectedBaseUrl = baseUrls[supermarketBrand][envMode];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: [
    ['html'],
    ['junit', { outputFile: 'results/junit-report.xml' }]
  ],
  use: {
    baseURL: selectedBaseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true
  }
});`
          }
        ]
      },
      {
        id: "l7-s2",
        title: "Multi-Browser & Multi-Device Project Matrices",
        content: `<p>A high-trust automation suite must guarantee web responsive behaviors. Coles and Woolworths platforms serve customers on desktop screens, iOS iPads, and mobile phones. Playwright manages cross-platform validation through <strong>Projects</strong> inside the configuration file, letting you run a single test suite concurrently across three major browser engines and mobile viewport profiles.</p>

<h4>Understanding Projects</h4>
<p>Each Project represents a unique runtime profile. Playwright automatically downloads secure, customized versions of Chromium (for Chrome/Edge), Firefox, and WebKit (for Safari). By mapping viewports and user agents, Playwright emulates mobile devices with pixel-perfect accuracy.</p>`,
        codeExamples: [
          {
            title: "Configuring Multi-Platform E-Commerce Projects",
            description: "Executing Woolworths cart validation across desktop Chromium, WebKit, and mobile browser viewports",
            typescript: `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    // 1. Desktop Chromium Project
    {
      name: 'Desktop-Chromium',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
      },
    },
    // 2. Desktop WebKit (Safari Engine)
    {
      name: 'Desktop-Safari',
      use: {
        ...devices['Desktop Safari'],
        browserName: 'webkit',
      },
    },
    // 3. Mobile Chrome emulation (Coles/Woolworths shopper view)
    {
      name: 'Mobile-Chrome',
      use: {
        ...devices['Pixel 5'],
      },
    },
    // 4. Mobile Safari emulation (iPhone shopper view)
    {
      name: 'Mobile-Safari',
      use: {
        ...devices['iPhone 12'],
      },
    }
  ]
});`
          }
        ]
      },
      {
        id: "l7-s3",
        title: "Global Setup and Global Teardown Lifecycles",
        content: `<p>Some test preparations are too slow or resource-heavy to run at the beginning of each file or test case. For instance, authenticating a Coles Plus or Everyday Rewards shopper account once, writing cookies, and reusing them across the entire suite saves significant CI execution time.</p>

<h4>Global Setup vs. beforeEach</h4>
<ul>
  <li><strong><code>beforeEach</code>:</strong> Runs before every single test. Has access to the test-scoped <code>page</code> and <code>context</code> fixtures.</li>
  <li><strong>Global Setup:</strong> Runs **exactly once** before all workers are launched. It does not have access to standard fixtures and operates directly in the Node.js process context.</li>
</ul>`,
        codeExamples: [
          {
            title: "Global Session Pre-Authentication script",
            description: "Logging in once to Woolworths Everyday Rewards and sharing authentication globally",
            typescript: `// ============================================
// global-setup.ts
// ============================================
import { chromium, type FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('Global Setup: Authenticating global shopping account...');
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.goto('https://www.woolworths.com.au/login');
  await page.getByLabel('Email address').fill('rewards-shopper@woolworths.com.au');
  await page.getByLabel('Password').fill('SuperSecure99!');
  await page.getByRole('button', { name: 'Login' }).click();
  
  // Wait for login validation cookie to set
  await page.waitForURL('**/shop/dashboard');
  
  // Save credentials state to local JSON file
  await context.storageState({ path: 'state/rewards-auth.json' });
  await browser.close();
  console.log('Global Setup: Authenticated successfully, storageState saved.');
}

export default globalSetup;

// ============================================
// playwright.config.ts (linking global setup)
// ============================================
// import { defineConfig } from '@playwright/test';
// export default defineConfig({
//   globalSetup: require.resolve('./global-setup'),
//   use: {
//     storageState: 'state/rewards-auth.json' // Pre-loads login state in all tests
//   }
// });`
          }
        ]
      },
      {
        id: "l7-s4",
        title: "Test Suite Lifecycles, Hooks, & Execution Sequence",
        content: `<p>Playwright manages execution scope through a strict tree of execution hooks. Understanding how hooks execute in relation to workers is essential for thread-safety.</p>

<h4>Hook Hierarchy & Timing Flow</h4>
<ol>
  <li><strong><code>beforeAll</code>:</strong> Runs once per test file in the worker process. Useful for preparing server connections.</li>
  <li><strong><code>beforeEach</code>:</strong> Runs before each test case. Receives isolated page and context instances.</li>
  <li><strong><code>afterEach</code>:</strong> Runs after each test case, even if the test fails. Used for local cleanups.</li>
  <li><strong><code>afterAll</code>:</strong> Runs once per file in the worker process when all tests within the file complete.</li>
</ol>

<blockquote>Parallel Isolation Rule: When <code>fullyParallel</code> is active, multiple worker processes execute test files simultaneously. <code>beforeAll</code> hooks do not share state across workers, only within the worker managing the active file.</blockquote>`,
        codeExamples: [
          {
            title: "Standard Test Hook Lifecycle",
            description: "Managing supermarket store state during a parallel test file execution",
            typescript: `import { test, expect } from '@playwright/test';

test.describe('Coles Checkout Lifecycle Suite', () => {
  
  // 1. File scope initialization
  test.beforeAll(async () => {
    console.log('beforeAll: Preparing local test catalog references...');
  });

  // 2. Test scope initialization
  test.beforeEach(async ({ page }) => {
    console.log('beforeEach: Navigating to Coles home and setting postcode...');
    await page.goto('https://www.coles.com.au');
    // Inject a postcode cookie to localize the session
    await page.context().addCookies([{
      name: 'coles-delivery-postcode',
      value: '2000',
      domain: '.coles.com.au',
      path: '/'
    }]);
  });

  test('scenario 1 - search special dairy items', async ({ page }) => {
    await page.goto('https://www.coles.com.au/shop/specials');
    await page.getByPlaceholder('Search products').fill('Bega');
    await page.getByPlaceholder('Search products').press('Enter');
    await expect(page.locator('article').first()).toBeVisible();
  });

  test.afterEach(async ({ page }) => {
    console.log('afterEach: Clearing session postcode preferences...');
    await page.context().clearCookies();
  });

  test.afterAll(async () => {
    console.log('afterAll: Releasing file catalog resources.');
  });
});`
          }
        ]
      },
      {
        id: "l7-s5",
        title: "Dynamic Test Filtering, Tags, and Grep",
        content: `<p>In an enterprise-level test repository containing hundreds of test files, developers should not have to execute the entire suite for minor code updates. Playwright supports dynamic test tagging and filtering at runtime via CLI parameters.</p>

<h4>Tag Syntax & Execution</h4>
<p>Tests are tagged by including dynamic annotations inside their description strings, such as <code>@smoke</code>, <code>@regression</code>, or <code>@checkout</code>. You run these targeted tests using the <code>--grep</code> or <code>--grep-invert</code> parameters.</p>
<ul>
  <li><code>npx playwright test --grep "@smoke"</code> — Executes only tests containing <code>@smoke</code>.</li>
  <li><code>npx playwright test --grep-invert "@checkout"</code> — Runs everything *except* checkout tests.</li>
</ul>`,
        codeExamples: [
          {
            title: "Applying Tag Annotations to Supermarket Workflows",
            description: "Categorizing Coles checkout and search scenarios for CI pipeline selection",
            typescript: `import { test, expect } from '@playwright/test';

test('verify Coles category page load @smoke @regression', async ({ page }) => {
  await page.goto('https://www.coles.com.au');
  await page.getByRole('link', { name: 'Specials' }).click();
  await expect(page).toHaveURL(/.*shop\\/specials/);
});

test('verify Woolworths cart adding flows @regression @checkout', async ({ page }) => {
  await page.goto('https://www.woolworths.com.au');
  await page.getByPlaceholder('Search groceries...').fill('Everyday Rewards Milk');
  await page.getByPlaceholder('Search groceries...').press('Enter');
  
  const addBtn = page.getByRole('button', { name: 'Add to trolley' }).first();
  await addBtn.click();
  
  await expect(page.getByTestId('trolley-badge-quantity')).toHaveText('1');
});`
          }
        ]
      },
      {
        id: "l7-s6",
        title: "CI Reporters & Retry Strategies",
        content: `<p>Continuous Integration environments require machine-readable report files and aggressive flakiness isolation. Playwright offers native configurations to manage both.</p>

<h4>Controlling Flakiness with Retries</h4>
<p>When a test fails on CI, it may be due to a transient network glitch or slow server response on Woolworths/Coles staging. Setting <code>retries: 2</code> tells Playwright to run the failed test up to 2 additional times in a fresh worker process. If it passes on retry 1, the test run is marked as "Flaky" rather than failing, preventing blocking CI pipelines.</p>

<h4>Report Types</h4>
<ul>
  <li><strong>HTML Reporter:</strong> Generates a beautiful, searchable dashboard zip of your run showing execution timelines and steps.</li>
  <li><strong>JUnit:</strong> Outputs XML format standard for Jenkins, GitLab CI, and Azure DevOps test dashboards.</li>
  <li><strong>JSON:</strong> Outputs raw execution logs, perfect for custom telemetry dashboards.</li>
</ul>`,
        codeExamples: [
          {
            title: "Advanced Multi-Reporter Configuration",
            description: "Defining multiple CI reporters and retry counts in configuration files",
            typescript: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // 1. Set retry counts: 2 for CI, 0 for local developer machines
  retries: process.env.CI ? 2 : 0,

  // 2. Define standard outputs for developers and test dashboards
  reporter: [
    ['list'], // Console progress updates
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'results/test-results.json' }],
    // Standard JUnit integration
    ['junit', { outputFile: 'results/xml-results.xml' }]
  ],
  
  use: {
    // Only capture trace captures if the test failed on the first run
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  }
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F39B}",
      title: "The Master Control Panel",
      analogy: "Imagine an automated car manufacturing plant. Instead of reprogramming every robotic arm individually when you switch from building a sedan to a SUV (updating individual test files), you walk to the Master Control Panel (playwright.config.ts). With a few dial turns (projects, viewports, workers), you change the layout, the assembly speed (workers), and target models (devices) globally. The robots adapt instantly.",
      explanation: "playwright.config.ts serves as the single source of truth for execution parameters. By configuring browser engines, timeouts, viewport sizes, and base URLs at the project level, you decouple run-time behavior from your test scenarios, ensuring extreme framework agility."
    },
    interviewQuestions: [
      {
        id: "l7-q1",
        question: "Explain the role of playwright.config.ts and list 5 major properties configured within it.",
        answer: `<p><code>playwright.config.ts</code> is the central configuration file for the Playwright Test Runner, decoupling execution parameters from test scripts. 5 major properties are:</p>
<ul>
  <li><code>testDir</code>: The folder where Playwright searches for test spec files.</li>
  <li><code>fullyParallel</code>: Governs whether all tests within all files run concurrently.</li>
  <li><code>workers</code>: Sets the maximum concurrent worker OS processes launched during execution.</li>
  <li><code>retries</code>: Configures the retry threshold for isolating flaky test failures on CI.</li>
  <li><code>use</code>: Defines global defaults injected into all tests, including <code>baseURL</code>, <code>viewport</code>, <code>trace</code>, and <code>actionTimeout</code>.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l7-q2",
        question: "How do you pass environment variables to your playwright.config.ts to toggle base URLs dynamically?",
        answer: `<p>You can read system-level environment variables via Node.js's native <code>process.env</code> object and map them directly to properties like <code>baseURL</code> in your configuration export.</p>
<pre><code class="language-typescript">// playwright.config.ts
export default {
  use: {
    baseURL: process.env.BASE_URL || 'https://www.coles.com.au'
  }
};</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l7-q3",
        question: "What are Projects in Playwright, and why are they used in enterprise configuration frameworks?",
        answer: `<p><strong>Projects</strong> represent distinct execution profiles within <code>playwright.config.ts</code>. They allow developers to configure the same suite to run across multiple browsers (Chromium, WebKit, Firefox), emulated viewports (Mobile Safari, iPad landscape), or distinct application environments (Coles QA vs Coles Prod) concurrently from a single execution command.</p>`,
        difficulty: "basic"
      },
      {
        id: "l7-q4",
        question: "How do you filter and execute specific tests by their tags using the Playwright CLI?",
        answer: `<p>You utilize the Playwright CLI <code>--grep</code> and <code>--grep-invert</code> parameters. This parses the description strings of your tests and executes only the matches.</p>
<ul>
  <li>Run only smoke tests: <code>npx playwright test --grep "@smoke"</code></li>
  <li>Run everything *except* flaky tests: <code>npx playwright test --grep-invert "@flaky"</code></li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l7-q5",
        question: "What is the differences between beforeAll and beforeEach hooks in terms of when they execute and what context they access?",
        answer: `<p><code>beforeAll</code> executes <strong>once per file</strong> when a worker process initializes the test file. It does not have access to test-scoped fixtures like <code>page</code>. <code>beforeEach</code> executes <strong>before every single test case</strong>, running in a fully isolated browser context and receiving fresh, isolated page instances.</p>`,
        difficulty: "basic"
      },
      {
        id: "l7-q6",
        question: "How do you run Playwright tests in headless vs headed mode from both config and command-line?",
        answer: `<p>In <code>playwright.config.ts</code>, you set <code>use: { headless: true }</code>. To override this and run headed via the CLI, pass the flag:</p>
<pre><code class="language-typescript">npx playwright test --headed</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l7-q7",
        question: "Explain the difference between globalSetup and the beforeAll hook in Playwright.",
        answer: `<p><strong>Global Setup</strong> executes <code>exactly once</code> at the very beginning of the test run, before any worker processes are spawned, running globally in the primary Node process context. It is ideal for seeding databases or single-sign-on authentications. <strong><code>beforeAll</code></strong> executes once per file within the isolated worker process assigned to that file, meaning it will run multiple times across the suite if the files are run in parallel.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q8",
        question: "How do you configure and implement a globalSetup script to capture login cookies for Coles and reuse them in tests?",
        answer: `<p>You configure <code>globalSetup</code> in <code>playwright.config.ts</code> to run an authentication script, then use <code>storageState</code> to pre-authenticate all tests.</p>
<pre><code class="language-typescript">// global-setup.ts
import { chromium, type FullConfig } from '@playwright/test';
async function globalSetup(config: FullConfig) {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('https://www.coles.com.au/login');
  await page.getByLabel('Email').fill('user@coles.au');
  await page.getByLabel('Password').fill('pass');
  await page.getByRole('button', { name: 'Log in' }).click();
  await context.storageState({ path: 'state/auth.json' });
  await browser.close();
}
export default globalSetup;</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q9",
        question: "What are the security implications of using .env files for local test runs, and how do you prevent them from leaking into CI repositories?",
        answer: `<p>Using <code>.env</code> files allows developers to store sensitive API credentials locally. However, if these files are committed to public Git repositories, credentials will leak. Best practice: add <code>.env*</code> to your <code>.gitignore</code>, and inject secret credentials in CI using safe environmental secrets (e.g. GitHub Actions Secrets) loaded directly into <code>process.env</code>.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q10",
        question: "How do you configure playwright.config.ts to execute mobile responsive viewport checks on emulated iOS and Android devices?",
        answer: `<p>You import Playwright's native <code>devices</code> database, and assign device definitions as properties to project objects within the configuration array.</p>
<pre><code class="language-typescript">import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  projects: [
    {
      name: 'Mobile-Safari-iPhone12',
      use: { ...devices['iPhone 12'] }
    }
  ]
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q11",
        question: "Explain the retry mechanism in Playwright. How does it handle test failure logs, and how do you configure it differently for CI vs. Local development?",
        answer: `<p>Playwright retries failing tests by launching a fresh worker process and rerunning the failed test case. Local runs are usually configured with 0 retries to avoid wasting developer time, while CI has 2 retries to handle environmental network spikes. On failure logs, retries clearly tag test runs as "Flaky" rather than "Failed" if a subsequent retry passes.</p>
<pre><code class="language-typescript">// playwright.config.ts
export default {
  retries: process.env.CI ? 2 : 0
};</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q12",
        question: "How do you configure the HTML reporter to run headlessly on a CI server and prevent the browser from attempting to automatically open reports?",
        answer: `<p>By default, the HTML reporter attempts to spin up a local server and open the browser. To block this behavior on headless CI systems, set the <code>open</code> option to <code>'never'</code> inside the reporter configuration array.</p>
<pre><code class="language-typescript">export default {
  reporter: [
    ['html', { open: 'never' }]
  ]
};</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l7-q13",
        question: "How do you construct a dynamic configuration setup that supports executing tests against Coles in one project and Woolworths in another project concurrently?",
        answer: `<p>You declare custom configuration structures inside the <code>use</code> property of each project definition inside <code>playwright.config.ts</code>, mapping distinct base URLs and selectors.</p>
<pre><code class="language-typescript">export default {
  projects: [
    {
      name: 'Coles-Desktop',
      use: { baseURL: 'https://www.coles.com.au' }
    },
    {
      name: 'Woolworths-Desktop',
      use: { baseURL: 'https://www.woolworths.com.au' }
    }
  ]
};</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l7-q14",
        question: "Explain the execution flow when a test file has a beforeAll hook, two tests, and an afterEach hook, under fullyParallel mode with multiple workers.",
        answer: `<p>When <code>fullyParallel</code> is enabled and multiple workers are active:</p>
<ol>
  <li>Playwright detects two tests in the file. Since they can run in parallel, it assigns Test 1 to Worker 1 and Test 2 to Worker 2.</li>
  <li>Worker 1 initializes, runs the file's <code>beforeAll</code> hook, then runs its <code>beforeEach</code>, Test 1, and <code>afterEach</code>.</li>
  <li>Simultaneously, Worker 2 initializes, executes the file's <code>beforeAll</code> hook on *its* process, then runs <code>beforeEach</code>, Test 2, and <code>afterEach</code>.</li>
</ol>
<p>Because hooks run inside isolated worker processes, the <code>beforeAll</code> hook executes **once per worker process**, not globally across the entire run.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l7-q15",
        question: "How do you implement a custom JUnit reporter integration that outputs test execution times to custom dashboards?",
        answer: `<p>You register the built-in <code>junit</code> reporter within the <code>reporter</code> array and pass custom options mapping output files and suite properties.</p>
<pre><code class="language-typescript">export default {
  reporter: [
    ['junit', {
      outputFile: 'results/junit.xml',
      stripANSI: true
    }]
  ]
};</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l7-q16",
        question: "How does playwright.config.ts manage the actionTimeout vs navigationTimeout, and what happens when they expire?",
        answer: `<p><code>actionTimeout</code> limits individual interactions like <code>click()</code> or <code>fill()</code>. <code>navigationTimeout</code> limits structural page operations like <code>page.goto()</code> or <code>page.waitForNavigation()</code>. When either expires, Playwright throws a TimeoutError, stops the test case, takes failure screenshots/traces if configured, and releases the worker context.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l7-q17",
        question: "How do you construct a dynamic globalTeardown script that aggregates custom test coverage reports and posts them to a secure webhook?",
        answer: `<p>You implement a global teardown script configured via <code>globalTeardown</code>, which reads generated coverage files synchronously and sends a payload using Node's <code>https</code> module.</p>
<pre><code class="language-typescript">// global-teardown.ts
import * as fs from 'fs';
import axios from 'axios';
async function globalTeardown() {
  const reports = fs.readFileSync('results/test-results.json', 'utf-8');
  await axios.post('https://analytics.coles.com/coverage', JSON.parse(reports));
}
export default globalTeardown;</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l7-q18",
        question: "What are the architectural trade-offs of using storageState globally inside playwright.config.ts versus importing it dynamically per test case?",
        answer: `<p>Applying <code>storageState</code> globally in the config means **every single test** starts logged-in as that global user. This saves authentication time, but creates state collision risks (e.g. tests modifying the same shopping cart). Importing <code>storageState</code> dynamically inside specific test files or custom fixtures enables different tests to log in as different user roles, maximizing isolation and parallel test integrity.</p>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 8,
    title: "Parallel Execution & Browser Contexts",
    subtitle: "Scale Testing with Workers, Isolated Contexts, and Sharding Strategies",
    category: "advanced",
    icon: "\u{1F680}",
    objectives: [
      "Understand Playwright's worker process architecture and how parallelism works",
      "Configure fullyParallel mode, workers count, and test ordering",
      "Use isolated browser contexts to prevent state leakage between tests",
      "Implement test sharding for distributing tests across multiple CI machines",
      "Debug parallel execution issues with traces and worker-scoped fixtures"
    ],
    estimatedTime: "60 min",
    sections: [
      {
        id: "l8-s1",
        title: "Playwright's Worker Process Isolation Architecture",
        content: `<p>Legacy test runners like JUnit or TestNG run parallel execution inside the same Java process using <strong>multi-threading</strong>. If two tests attempt to access the same static variables or modify shared runtime states, they collide, leading to flaky failures. Playwright solves this by running parallel tests in completely isolated **OS Processes** called **Workers**.</p>

<h4>Anatomy of a Playwright Worker</h4>
<ul>
  <li><strong>Process Isolation:</strong> Each worker process is launched as a distinct Node.js executable thread. They share absolutely no memory space.</li>
  <li><strong>Browser Isolation:</strong> Each worker spawns its own independent browser instance, running under a distinct system process.</li>
  <li><strong>Lifecycle:</strong> Workers are lazy-spawned on demand. If a worker crashes or reaches a test retry limit, Playwright kills the process and launches a completely fresh worker to resume execution, ensuring zero state contamination.</li>
</ul>

<blockquote>Coles Parallel Suite: Running 50 cart tests on Coles will spawn 4 distinct worker processes on a 4-core machine. Worker 1 will not share any memory or system hooks with Workers 2, 3, or 4, guaranteeing thread safety.</blockquote>`,
        codeExamples: [
          {
            title: "Demonstrating Worker Process Isolation",
            description: "Logging worker indices to prove physical isolation of tests on Woolworths site",
            typescript: `import { test, expect } from '@playwright/test';

test.describe('Woolworths Worker Isolation Demo', () => {

  test('shopper scenario A - search fresh produce', async ({ page }, testInfo) => {
    // 1. Log worker process info
    console.log('Test A executing on Worker ID: ' + testInfo.workerIndex);
    console.log('Test A process PID: ' + process.pid);
    
    await page.goto('https://www.woolworths.com.au');
    await page.getByPlaceholder('Search groceries...').fill('Organic Apples');
    await page.getByPlaceholder('Search groceries...').press('Enter');
    
    await expect(page.getByRole('heading', { name: 'Organic Apples' }).first()).toBeVisible();
  });

  test('shopper scenario B - search bakery deals', async ({ page }, testInfo) => {
    console.log('Test B executing on Worker ID: ' + testInfo.workerIndex);
    console.log('Test B process PID: ' + process.pid);
    
    await page.goto('https://www.woolworths.com.au');
    await page.getByPlaceholder('Search groceries...').fill('Sourdough');
    await page.getByPlaceholder('Search groceries...').press('Enter');
    
    await expect(page.getByRole('heading', { name: 'Sourdough' }).first()).toBeVisible();
  });
});`
          }
        ]
      },
      {
        id: "l8-s2",
        title: "Configuring Concurrency and fullyParallel mode",
        content: `<p>By default, Playwright executes tests in a single file sequentially, while running different files in parallel. To maximize speed, developers should enable <strong><code>fullyParallel</code></strong> mode, which schedules individual tests within the same file to run concurrently.</p>

<h4>Adjusting Worker Limits</h4>
<p>Running too many workers can overload CI servers or local developer machines, causing sluggish page loads and timeout failures. You can throttle the worker count in config or via the CLI:</p>
<ul>
  <li><code>fullyParallel: true</code> — Enables concurrent test scheduling inside files.</li>
  <li><code>npx playwright test --workers=4</code> — Forces execution to run on exactly 4 workers.</li>
  <li><code>npx playwright test --workers=50%</code> — Scales worker count dynamically based on the active machine's CPU cores.</li>
</ul>`,
        codeExamples: [
          {
            title: "Toggling File-Level Concurrency",
            description: "Overriding global parallel configurations for a localized Coles checkout flow",
            typescript: `import { test, expect } from '@playwright/test';

// 1. Force the entire file to run sequentially (e.g. testing linear checkout step dependencies)
test.describe.configure({ mode: 'serial' });

test.describe('Coles Sequential Checkout Flow', () => {
  
  test('step 1 - add milk to trolley', async ({ page }) => {
    await page.goto('https://www.coles.com.au');
    await page.getByPlaceholder('Search products').fill('Coles Milk 2L');
    await page.getByPlaceholder('Search products').press('Enter');
    await page.getByRole('button', { name: 'Add to trolley' }).first().click();
    
    // Save authentication state or context cookie state...
  });

  test('step 2 - verify checkout summary has item', async ({ page }) => {
    // This executes after step 1 in the same worker process
    await page.goto('https://www.coles.com.au/checkout');
    await expect(page.getByText('Coles Milk 2L')).toBeVisible();
  });
});`
          }
        ]
      },
      {
        id: "l8-s3",
        title: "Browser Contexts vs. Browser Instances",
        content: `<p>A major speed advantage of Playwright is that it does not launch a new browser window (Chromium/Firefox) for every test. That would take 2-4 seconds per test and require massive CPU overhead. Instead, Playwright creates a **Browser Context** for each test.</p>

<h4>Understanding Contexts</h4>
<p>A Browser Context is an isolated, lightweight session built within the single, running Browser instance. It is comparable to launching a new private incognito window. Contexts share absolute isolation: cookies, localStorage, indexedDB, and cache are fresh and blank. Creating a Browser Context takes only **a few milliseconds** and uses negligible memory, enabling thousands of isolated tests to execute at speed.</p>`,
        codeExamples: [
          {
            title: "Multi-Context Orchestration in a Single Test",
            description: "Testing a Woolworths shared shopping cart between two different customers simultaneously",
            typescript: `import { test, expect } from '@playwright/test';

test('verify real-time trolley synchronization across contexts', async ({ browser }) => {
  // 1. Customer A: Create fresh isolated browser context
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  await pageA.goto('https://www.woolworths.com.au');
  
  // 2. Customer B: Create second isolated context (completely different session)
  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  await pageB.goto('https://www.woolworths.com.au');

  // Both pages operate in isolated incognito profiles!
  await expect(pageA.getByRole('button', { name: 'Login' })).toBeVisible();
  await expect(pageB.getByRole('button', { name: 'Login' })).toBeVisible();
  
  await contextA.close();
  await contextB.close();
});`
          }
        ]
      },
      {
        id: "l8-s4",
        title: "CI Sharding Strategies",
        content: `<p>When an enterprise test suite reaches thousands of e-commerce tests, executing them on a single machine is too slow. Playwright features native **Sharding**, allowing developers to divide the entire test suite across multiple CI machines without writing custom sorting scripts.</p>

<h4>How Sharding Works</h4>
<p>You pass the <code>--shard=x/y</code> flag to the runner. Playwright partitions the test files and schedules a mathematically isolated subset of tests for the active machine.</p>
<ul>
  <li><code>npx playwright test --shard=1/3</code> — Runs the first third of the tests on Runner 1.</li>
  <li><code>npx playwright test --shard=2/3</code> — Runs the second third of the tests on Runner 2.</li>
  <li><code>npx playwright test --shard=3/3</code> — Runs the final third of the tests on Runner 3.</li>
</ul>

<blockquote>Reports Consolidation: After all shards finish, their JSON/XML reports are uploaded to a central agent and merged into a single consolidated HTML report dashboard using the <code>npx playwright merge-reports</code> command.</blockquote>`,
        codeExamples: [
          {
            title: "GitHub Actions Workflow with Sharded Playwright Runner",
            description: "A production-grade YAML definition to run Coles suites on parallel CI runners",
            typescript: `# .github/workflows/playwright.yml
name: Playwright Regression Pipeline
on: [push]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        # Launch 3 parallel runners concurrently
        shard: [1, 2, 3]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      - name: Execute sharded test suite
        run: npx playwright test --shard=\${{ matrix.shard }}/3
      - name: Upload Shard Report Artifacts
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report-\${{ matrix.shard }}
          path: playwright-report/`
          }
        ]
      },
      {
        id: "l8-s5",
        title: "Resolving Race Conditions & Thread-Safety in Parallel Suites",
        content: `<p>While Playwright guarantees process and browser isolation, developers can still introduce race conditions if their tests share **external resources**. This is the #1 cause of parallel test flakiness.</p>

<h4>Common Parallel Hazards</h4>
<ol>
  <li><strong>Shared User Accounts:</strong> If two parallel tests log in with the account <code>shopper@coles.au</code> and modify the shopping trolley, they will overwrite each other's items and fail.</li>
  <li><strong>Shared Database State:</strong> Tests modifying the same database records simultaneously.</li>
  <li><strong>Static Variables:</strong> Writing values to global file stores or sharing variables across test suites.</li>
</ol>`,
        codeExamples: [
          {
            title: "Allocating Dynamic User Pools in Parallel Tests",
            description: "Assigning isolated shopper credentials to workers to prevent cart collisions",
            typescript: `import { test, expect } from '@playwright/test';

// 1. Thread-safe shopper credentials pool
const shopperAccounts = [
  { email: 'shopper_nsw@coles.com.au', postcode: '2000' },
  { email: 'shopper_vic@coles.com.au', postcode: '3000' },
  { email: 'shopper_qld@coles.com.au', postcode: '4000' },
  { email: 'shopper_wa@coles.com.au', postcode: '6000' }
];

test('verify isolated trolley modifications', async ({ page }, testInfo) => {
  // 2. Safely map shopper account to the active worker index
  // workerIndex guarantees isolated integer assignment per parallel process
  const accountIndex = testInfo.workerIndex % shopperAccounts.length;
  const shopper = shopperAccounts[accountIndex];

  console.log('Worker Index ' + testInfo.workerIndex + ' using account: ' + shopper.email);

  await page.goto('https://www.coles.com.au/login');
  await page.getByLabel('Email address').fill(shopper.email);
  await page.getByLabel('Password').fill('SuperSecretPostie123!');
  await page.getByRole('button', { name: 'Log in' }).click();

  // Validate isolated postal code maps correctly
  await expect(page.getByRole('button', { name: shopper.postcode })).toBeVisible();
});`
          }
        ]
      },
      {
        id: "l8-s6",
        title: "Isolating and Debugging Parallel Failures",
        content: `<p>Parallel execution issues can be notoriously difficult to replicate locally, since they often only occur when CPU cores are saturated on CI servers. To isolate these failures, Playwright provides observability mechanisms.</p>

<h4>Debugging Checklist</h4>
<ul>
  <li><strong>Workers count limit:</strong> Run tests locally with <code>--workers=1</code> to check if the error is due to resource collisions.</li>
  <li><strong>Trace captures:</strong> Trace files record the execution timeline, screenshots, and network logs. Enabling them on CI is an absolute requirement.</li>
  <li><strong>Execution Order:</strong> Playwright executes tests in alphabetical order of file paths. If a test depends on another file's state, it will fail in parallel.</li>
</ul>`,
        codeExamples: [
          {
            title: "Configuring Observability for Parallel Triage",
            description: "Setting up test configurations to capture parallel telemetry",
            typescript: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  // 1. Capture traces on failure to inspect parallel state collisions
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  // 2. Throttle workers on local machines to match physical core capacity
  workers: process.env.CI ? 4 : '50%'
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F9EE}",
      title: "The Parallel Toll Booths",
      analogy: "Think of legacy parallel testing like one giant highway lane where cars must wait for a single gate to open (shared browser, thread-safety issues). Playwright's worker model is like building 10 completely parallel toll booths, each with its own gate, cashier (worker process), and isolated driveway. If a car breaks down in Booth 1, Booths 2-10 are completely unaffected and continue moving cars at full speed.",
      explanation: "Playwright separates tests into isolated OS processes (Workers) and schedules contexts independently. This eliminates thread collisions, maximizes multi-core CPU usage, and makes scale sharding natively simple."
    },
    interviewQuestions: [
      {
        id: "l8-q1",
        question: "How does Playwright achieve parallel execution, and how does this differ from Selenium's multi-threading approach?",
        answer: `<p>Playwright achieves parallel execution by running tests in isolated <strong>OS Processes called Workers</strong>. Each worker runs its own browser instance and has its own environment memory space. Selenium runs parallel tests using **multi-threading** (e.g. ThreadLocal WebDrivers in a single JVM process), which is highly prone to thread collisions, static variable corruption, and memory leaks if not meticulously managed.</p>`,
        difficulty: "basic"
      },
      {
        id: "l8-q2",
        question: "What is a Browser Context in Playwright, and how does it compare to a Browser Instance?",
        answer: `<p>A <strong>Browser Instance</strong> is the actual browser executable running as a heavy system process (e.g. Chromium). A **Browser Context** is a lightweight, isolated session created inside that running browser instance—comparable to an Incognito window. It takes only a few milliseconds to create and uses negligible memory, providing absolute isolation for cookies and sessions without the massive overhead of launching a new browser executable.</p>`,
        difficulty: "basic"
      },
      {
        id: "l8-q3",
        question: "How do you control the number of workers used by Playwright Test Runner during execution?",
        answer: `<p>You can configure workers count inside <code>playwright.config.ts</code> or pass the <code>--workers</code> parameter to the CLI command.</p>
<ul>
  <li>Force 4 workers: <code>npx playwright test --workers=4</code></li>
  <li>Scale based on CPU: <code>npx playwright test --workers=50%</code></li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l8-q4",
        question: "What is fullyParallel mode in Playwright, and when should you disable it?",
        answer: `<p><code>fullyParallel: true</code> schedules individual tests inside the same file to run concurrently on separate workers, maximizing execution speed. You should disable it and set files to run sequentially (or in serial mode) when your tests have linear sequence dependencies, such as an e-commerce checkout test that depends on a previous checkout order registration test.</p>`,
        difficulty: "basic"
      },
      {
        id: "l8-q5",
        question: "How does Playwright handle workers when a test encounters an unexpected crash or failure?",
        answer: `<p>When a test encounters a severe crash or reaches its timeout limit, Playwright immediately **terminates that worker process** and its associated browser session to prevent any state leakage. It then launches a completely fresh worker process to resume execution of remaining tests or handle retries, guaranteeing that subsequent tests start in a clean environment.</p>`,
        difficulty: "basic"
      },
      {
        id: "l8-q6",
        question: "What is test sharding, and what CLI flags do you pass to use it?",
        answer: `<p><strong>Sharding</strong> splits a test suite into smaller, mathematically partitioned segments to run on separate CI machines concurrently. You pass the <code>--shard=x/y</code> CLI flag, where <code>x</code> is the active shard index and <code>y</code> is the total number of shards.</p>
<pre><code class="language-typescript">npx playwright test --shard=1/4</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l8-q7",
        question: "How do you resolve shared account conflicts in parallel tests without modifying database records directly?",
        answer: `<p>You assign isolated test accounts dynamically using the active worker's index (<code>testInfo.workerIndex</code>). By mapping credentials to the worker index, parallel processes are guaranteed to log in using distinct accounts, preventing state conflicts.</p>
<pre><code class="language-typescript">test('Verify account', async ({ page }, testInfo) => {
  const users = ['user_1@coles.au', 'user_2@coles.au'];
  const assignedUser = users[testInfo.workerIndex % users.length];
  await login(page, assignedUser);
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q8",
        question: "What is testInfo.workerIndex, and how does it differ from process.env.TEST_WORKER_INDEX?",
        answer: `<p>Both return the unique index of the active worker process (starting from 0). <code>testInfo.workerIndex</code> is accessible programmatically within test blocks and fixtures as part of the test runtime metadata. <code>process.env.TEST_WORKER_INDEX</code> is a system environment variable, making it accessible inside configuration files (like <code>playwright.config.ts</code>) before workers are initialized.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q9",
        question: "How do you enforce sequential execution for all tests inside a single spec file while keeping the rest of the suite parallel?",
        answer: `<p>You call <code>test.describe.configure()</code> at the top of the specific test file, setting the execution mode to <code>'serial'</code>. This forces the runner to execute tests within that file sequentially in a single worker process.</p>
<pre><code class="language-typescript">import { test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test('Step 1', async ({ page }) => { ... });
test('Step 2', async ({ page }) => { ... });</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q10",
        question: "Can a worker-scoped fixture modify or access properties inside a test-scoped fixture?",
        answer: `<p>No, a worker-scoped fixture cannot access or depend on a test-scoped fixture. Worker-scoped fixtures are initialized once per worker process and shared across all tests within that worker. Because test-scoped fixtures are initialized fresh for each test, injecting a test-scoped item into a worker fixture would cause a lifecycle violation, and Playwright will throw a runtime dependency error.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q11",
        question: "How do you limit parallel execution in a spec file to run on a maximum of 2 workers concurrently?",
        answer: `<p>While you cannot throttle worker limits for a specific file inside the code itself, you can isolate files by matching their paths using the CLI <code>--workers</code> and file-filtering parameters:</p>
<pre><code class="language-typescript">npx playwright test tests/heavy-tests/ --workers=2</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q12",
        question: "How do you coordinate multi-tab user interactions in a single browser context using context.newPage()?",
        answer: `<p>You instantiate multiple pages inside the same test-scoped <code>context</code> fixture. Both pages operate concurrently, sharing the same session cookies and storage states.</p>
<pre><code class="language-typescript">test('check multi-tab synchronization', async ({ context }) => {
  const page1 = await context.newPage();
  const page2 = await context.newPage();
  await page1.goto('https://www.woolworths.com.au');
  await page2.goto('https://www.woolworths.com.au/shop/trolley');
  // Both pages are active in the same browser context session!
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l8-q13",
        question: "How do you implement a dynamic user-pool allocator fixture that locks accounts in real-time during parallel runs?",
        answer: `<p>You design a custom fixture that communicates with a centralized lock API or local service. The fixture claims a user from the pool on setup, locks it, yields it to the test, and unlocks it inside the <code>finally</code> teardown block.</p>
<pre><code class="language-typescript">export const test = baseTest.extend({
  lockedUser: async ({}, use) => {
    const user = await userPool.lockAvailableUser();
    try {
      await use(user);
    } finally {
      await userPool.unlockUser(user);
    }
  }
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l8-q14",
        question: "Explain the network architecture when multiple worker processes execute tests in parallel. Do they share proxy configurations?",
        answer: `<p>No, worker processes are isolated OS instances. While they all route requests through the machine's network interface, proxy configurations are defined inside the <code>use</code> property of each project in <code>playwright.config.ts</code>. Playwright configures each browser instance independently, ensuring proxy configurations do not leak between workers.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l8-q15",
        question: "How do you resolve race conditions when writing parallel tests that modify external mock APIs?",
        answer: `<p>When parallel tests modify the same mock API, they overwrite each other's configurations. To prevent this:</p>
<ol>
  <li>Avoid global mock endpoints. Use Playwright's native <strong>in-page routing (<code>page.route</code>)</strong>, which intercepts requests at the browser-tab level rather than the server level.</li>
  <li>If external mock servers are required, assign dedicated mock endpoints using the <code>TEST_WORKER_INDEX</code> environment variable (e.g. <code>api-worker-1.test.com</code>).</li>
</ol>`,
        difficulty: "advanced"
      },
      {
        id: "l8-q16",
        question: "Explain how to merge HTML reports generated across multiple CI shards into a single consolidated report.",
        answer: `<p>When sharding is enabled, each runner generates a distinct raw blob report file. You upload these blobs as artifacts on CI, download them to a central runner, and execute the <code>merge-reports</code> command:</p>
<pre><code class="language-typescript">npx playwright merge-reports --reporter=html ./all-blob-reports-dir</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l8-q17",
        question: "How do you debug an issue that only occurs under parallel execution on CI, but always passes locally?",
        answer: `<p>CI-only parallel failures are usually due to CPU starvation or slow server responses. To debug:</p>
<ul>
  <li>Launch tests locally with elevated workers count (e.g. <code>--workers=8</code>) or limit CPU resources using a container.</li>
  <li>Ensure all tests use dynamic, isolated credentials mapping (via <code>workerIndex</code>).</li>
  <li>Open the trace file generated by the failing CI shard to inspect the timeline, screenshot steps, and network logs leading up to the failure.</li>
</ul>`,
        difficulty: "advanced"
      },
      {
        id: "l8-q18",
        question: "What are the performance limitations of scaling workers on a single test execution machine, and how do you calculate the optimal worker count?",
        answer: `<p>Scaling workers is CPU and memory bound. Each worker process launches a new browser engine, requiring approximately 1-2 CPU cores and 1-2 GB of RAM. The optimal worker count is calculated using the available CPU cores: <code>workers = CPU_Cores / 2</code> on heavy CI machines, or <code>workers = CPU_Cores - 1</code> on local developer laptops to prevent system freezes. Saturation leads to elevated response latency, timing out actions and causing flakiness.</p>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 9,
    title: "Tracing, Screenshots & Reporting",
    subtitle: "Make Every Test Failure Instantly Actionable with Playwright\u2019s Observability Tools",
    category: "advanced",
    icon: "\u{1F4C8}",
    objectives: [
      "Use Playwright Trace Viewer to debug failures with DOM snapshots and timelines",
      "Configure automatic screenshots, videos, and trace collection on failure",
      "Implement visual regression testing with toHaveScreenshot()",
      "Build custom reporters and integrate with Allure, HTML, and JSON reporters",
      "Set up test result dashboards for team-wide visibility"
    ],
    estimatedTime: "50 min",
    sections: [
      {
        id: "l9-s1",
        title: "The Architecture of Playwright Tracing",
        content: `<p>In legacy frameworks, debugging a CI failure relies on stack traces and log dumps. Playwright redefines observability through **Trace Viewer**. A trace file (a compressed <code>.zip</code> file containing execution telemetry) records the entire test runtime, capturing every single browser event.</p>

<h4>Trace Capture Dimensions</h4>
<ul>
  <li><strong>Timelines:</strong> Visual progression showing hover cards and browser rendering at every millisecond of the test.</li>
  <li><strong>Action Log:</strong> A list of actions (e.g., clicks, fills) showing the execution time and precise cursor positions.</li>
  <li><strong>DOM Snapshots:</strong> A fully interactive DOM snapshot at every action step. You can inspect elements, open DevTools, and hover over elements inside the captured page.</li>
  <li><strong>Network Harvester:</strong> Complete recording of every API request, header, response payload, and status code.</li>
  <li><strong>Console Logs:</strong> Capture of browser console errors and system warnings during execution.</li>
</ul>

<blockquote>Woolworths Debugging: If a Woolworths checkout flow fails dynamically on CI, opening the trace file allows you to inspect the console logs at the exact moment the checkout button was clicked, revealing if a network call failed or was blocked by a cookie consent overlay.</blockquote>`,
        codeExamples: [
          {
            title: "Configuring Trace collection on Failure",
            description: "Defining optimal trace collection rules in configuration files",
            typescript: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // 1. Capture traces only when a test fails on its initial run
    // Valid options: 'on', 'off', 'retain-on-failure', 'on-first-retry'
    trace: 'retain-on-failure',
    
    // 2. Capture screenshot on failure
    screenshot: 'only-on-failure',
    
    // 3. Capture video on failure
    video: 'retain-on-failure'
  }
});`
          }
        ]
      },
      {
        id: "l9-s2",
        title: "Visual Regression & Snapshot Matchers",
        content: `<p>UI elements can look visually broken (e.g. overlapping text, alignment shifts) while passing traditional functional locator tests. Playwright features built-in **Visual Regression Testing** via screenshot comparisons.</p>

<h4>Visual Assertions</h4>
<p>When you run <code>await expect(page).toHaveScreenshot('home-baseline.png')</code>, Playwright takes a snapshot of the active page and compares it against a saved baseline. If a pixel mismatch is detected, it fails the assertion and generates three image files: the baseline, the actual run, and a visual diff overlay highlighting the mismatches in red.</p>

<blockquote>Postcode localization on Coles: We can verify that the layout of the Coles header matches the visual baseline when postcode '2000' is selected.</blockquote>`,
        codeExamples: [
          {
            title: "Visual Regression Testing on Supermarket Portals",
            description: "Executing visual screenshot comparisons on the Coles specials banner",
            typescript: `import { test, expect } from '@playwright/test';

test('verify Coles specials visual baseline', async ({ page }) => {
  await page.goto('https://www.coles.com.au/shop/specials');
  
  // 1. Hide dynamic elements (like banners or loading wheels) to prevent flakiness
  const dynamicBanner = page.locator('.marketing-carousel');
  
  // 2. Execute visual assertion with pixel tolerance options
  await expect(page).toHaveScreenshot('coles-specials-page.png', {
    mask: [dynamicBanner], // Dynamic areas are blanked out with pink blocks
    maxDiffPixels: 100,    // Allow up to 100 pixels to differ
    threshold: 0.2         // Sensitivity threshold for color comparisons (0.0 to 1.0)
  });
});`
          }
        ]
      },
      {
        id: "l9-s3",
        title: "Standard & Custom Reporters",
        content: `<p>Test reporting is critical for tracking suite health over time. Playwright offers built-in reporters, as well as an extensible API for writing custom reporters.</p>

<h4>Built-in Reporters</h4>
<ul>
  <li><strong>List:</strong> Outputs a real-time console log of test suites progress, perfect for local terminal runs.</li>
  <li><strong>HTML:</strong> Generates a beautiful self-contained dashboard. Click any test to inspect the step-by-step logs, screenshots, and trace recordings.</li>
  <li><strong>JUnit:</strong> Outputs standard XML formats, compatible with CI dashboards on Jenkins, Azure DevOps, and GitLab.</li>
</ul>`,
        codeExamples: [
          {
            title: "Writing a Custom CI Reporter",
            description: "Implementing a custom reporter to post failure details directly to developer webhooks",
            typescript: `import { type Reporter, type TestCase, type TestResult } from '@playwright/test/reporter';

export default class SupermarketCustomReporter implements Reporter {
  onBegin(config: any, suite: any) {
    console.log('Test Execution Started! Total suites: ' + suite.allTests().length);
  }

  onTestBegin(test: TestCase) {
    console.log('Running test: ' + test.title);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    // 1. Intercept test failure state
    if (result.status !== 'passed') {
      console.error('ALERT: Test ' + test.title + ' FAILED on retry ' + result.retry);
      console.error('Error Details: ' + result.error?.message);
      
      // Here you can implement code to send webhook alerts to Slack or Teams
    } else {
      console.log('Test ' + test.title + ' completed successfully.');
    }
  }

  onEnd(result: any) {
    console.log('Execution Finished with status: ' + result.status);
  }
}`
          }
        ]
      },
      {
        id: "l9-s4",
        title: "Harvesting Console Errors & Network Logs",
        content: `<p>Web applications can encounter silent API failures or console errors that do not immediately break functional tests, but degrade performance. In high-trust suites, monitoring console warnings and network calls during execution is an excellent practice.</p>

<h4>Subscribing to Page Events</h4>
<p>Playwright's <code>page</code> fixture features an event emitter API. You can subscribe to events like <code>console</code> or <code>requestfailed</code>, and assert that no critical errors occurred during the test run.</p>`,
        codeExamples: [
          {
            title: "Monitoring Console Warnings and API Failures",
            description: "Asserting zero console errors occur during a Coles shopping session",
            typescript: `import { test, expect } from '@playwright/test';

test('verify zero console errors on Coles checkout', async ({ page }) => {
  const consoleErrors: string[] = [];

  // 1. Subscribe to browser console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 2. Subscribe to failed network requests
  page.on('requestfailed', request => {
    console.warn('Network Request Failed: ' + request.url() + ' - ' + request.failure()?.errorText);
  });

  await page.goto('https://www.coles.com.au/checkout');
  
  // 3. Assert that no console errors occurred
  expect(consoleErrors).toHaveLength(0);
});`
          }
        ]
      },
      {
        id: "l9-s5",
        title: "Recording Videos and Screenshots on Failure",
        content: `<p>Visual evidence is crucial for debugging UI failures. Playwright allows you to record videos and capture screenshots of your test runs. By configuring these to run only on failure, you minimize storage overhead while ensuring every failing test is actionable.</p>

<h4>Media Capture Parameters</h4>
<ul>
  <li><code>screenshot: 'only-on-failure'</code> — Captures a full-page snapshot at the exact moment of failure.</li>
  <li><code>video: 'retain-on-failure'</code> — Records the entire test run, saving the video only if the test fails.</li>
</ul>`,
        codeExamples: [
          {
            title: "Configuring Media Captures inside playwright.config.ts",
            description: "Toggling screenshot and video parameters for localized test suites",
            typescript: `import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    // 1. Capture screenshot on failure
    screenshot: 'only-on-failure',

    // 2. Record video only if a test fails
    video: 'retain-on-failure',

    // 3. Define video viewport resolution matching emulated devices
    viewport: { width: 1280, height: 720 }
  }
});`
          }
        ]
      },
      {
        id: "l9-s6",
        title: "Multi-Project Report Consolidation",
        content: `<p>When sharding is enabled or when tests run across desktop and mobile devices concurrently, each project generates its own report file. To get a unified view of your test suite, you must consolidate these reports.</p>

<h4>Using Blob Reports</h4>
<p>Playwright supports the <code>blob</code> reporter format, which outputs a zip file containing raw test results. You can download these blob files from your CI runners and merge them into a single HTML report dashboard.</p>`,
        codeExamples: [
          {
            title: "Command Pipeline for Report Consolidation",
            description: "Scripted process to download and merge sharded test reports",
            typescript: `// ============================================
// merge-reports.ts (Node.js script)
// ============================================
import { execSync } from 'child_process';
import * as fs from 'fs';

// 1. Consolidate reports from multiple CI runners
try {
  console.log('Merging sharded blob reports into unified dashboard...');
  execSync('npx playwright merge-reports ./all-blob-reports-dir --reporter=html', { stdio: 'inherit' });
  console.log('Successfully generated HTML report dashboard.');
} catch (error) {
  console.error('Failed to merge reports:', error);
  process.exit(1);
}`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F4C9}",
      title: "The Aircraft Black Box",
      analogy: "If a plane experiences an issue, investigators don't guess what happened. They look at the Flight Data Recorder—the Black Box. Playwright's Trace Viewer is that Black Box. It records every pilot action (clicks, keypresses), dashboard reading (network calls), and cockpit camera frame (DOM snapshots) in perfect synchronicity. You can rewind and inspect the exact state of the plane at any millisecond of the flight.",
      explanation: "Playwright captures complete timeline snapshots, network responses, and console warnings programmatically during execution. When a test fails, you don't debug by guessing; you open the trace zip file to step through the browser state in a full interactive timeline."
    },
    interviewQuestions: [
      {
        id: "l9-q1",
        question: "What is Playwright Trace Viewer, and list 4 major categories of diagnostic data it records.",
        answer: `<p><strong>Playwright Trace Viewer</strong> is an observability tool that captures complete telemetry data during test runs. 4 major categories of diagnostic data it records are:</p>
<ul>
  <li><strong>DOM Snapshots:</strong> Interactive snapshots of the application UI at every test action.</li>
  <li><strong>Network Log:</strong> Complete recording of every API request, header, response payload, and status code.</li>
  <li><strong>Console Logs:</strong> Browser console errors and system warnings captured during execution.</li>
  <li><strong>Source:</strong> Highlights the exact line of code that triggered the active action.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l9-q2",
        question: "How do you configure Playwright to capture traces only when a test fails?",
        answer: `<p>You set the <code>trace</code> property to <code>'retain-on-failure'</code> in the <code>use</code> config block. This captures the trace for every test, but deletes the trace file if the test passes, minimizing storage overhead.</p>
<pre><code class="language-typescript">export default {
  use: {
    trace: 'retain-on-failure'
  }
};</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l9-q3",
        question: "What is the screenshot option 'only-on-failure', and where is it configured?",
        answer: `<p>The <code>screenshot: 'only-on-failure'</code> option captures a full-page snapshot of the browser at the exact moment a test fails. It is configured within the <code>use</code> block of your <code>playwright.config.ts</code> file.</p>`,
        difficulty: "basic"
      },
      {
        id: "l9-q4",
        question: "How do you open a trace file (.zip) locally using the Playwright CLI?",
        answer: `<p>You open trace files using the Playwright CLI <code>show-trace</code> command followed by the path to the zip file:</p>
<pre><code class="language-typescript">npx playwright show-trace path/to/trace.zip</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l9-q5",
        question: "What are visual assertions in Playwright, and what matcher is used to execute them?",
        answer: `<p><strong>Visual Assertions</strong> compare the active page screenshot against a saved baseline image to verify visual layouts. The matcher used is <code>toHaveScreenshot()</code>.</p>
<pre><code class="language-typescript">await expect(page).toHaveScreenshot('home-baseline.png');</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l9-q6",
        question: "List 3 built-in reporters supported by the Playwright Test Runner.",
        answer: `<p>Playwright supports the following primary built-in reporters:</p>
<ul>
  <li><code>list</code>: Outputs a real-time console progress log.</li>
  <li><code>html</code>: Generates a searchable, self-contained dashboard.</li>
  <li><code>junit</code>: Outputs XML reports compatible with CI dashboards.</li>
</ul>`,
        difficulty: "basic"
      },
      {
        id: "l9-q7",
        question: "How do you implement visual regression testing with dynamic content (e.g. ads or loading banners) to prevent flakiness?",
        answer: `<p>You use the <code>mask</code> option inside the <code>toHaveScreenshot()</code> matcher to cover dynamic components with solid color blocks, preventing pixel comparisons in those areas.</p>
<pre><code class="language-typescript">await expect(page).toHaveScreenshot('home.png', {
  mask: [page.locator('.marketing-banner')]
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q8",
        question: "How do you subscribe to page events to capture and assert that no console errors occurred during execution?",
        answer: `<p>You subscribe to the <code>console</code> event on the <code>page</code> fixture, check for error types, and assert that your error log remains empty.</p>
<pre><code class="language-typescript">test('verify clean console', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  await page.goto('https://www.coles.com.au');
  expect(consoleErrors).toHaveLength(0);
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q9",
        question: "What is the difference between blob reports and unified HTML reports in sharded pipelines?",
        answer: `<p><strong>Blob Reports</strong> are zip files containing raw test results generated by individual runners in a sharded pipeline. **Unified HTML Reports** are generated by merging these blob files using the <code>merge-reports</code> command, providing a consolidated view of the entire test run.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q10",
        question: "How do you configure Playwright to record video of your test execution, and where are the video files saved?",
        answer: `<p>You set <code>video: 'retain-on-failure'</code> in your configuration's <code>use</code> block. The video files are saved in the <code>test-results</code> output directory inside a folder matching the test name.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q11",
        question: "How do you create a custom reporter class in Playwright, and what hooks must it implement?",
        answer: `<p>You create a class implementing the <code>Reporter</code> interface, defining hooks like <code>onBegin</code>, <code>onTestBegin</code>, <code>onTestEnd</code>, and <code>onEnd</code> to handle execution lifecycle events.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q12",
        question: "How do you define pixel difference thresholds in visual regression matchers?",
        answer: `<p>You configure threshold options like <code>maxDiffPixels</code> (maximum pixel mismatch count) or <code>maxDiffPixelRatio</code> (mismatch ratio) inside the <code>toHaveScreenshot()</code> call.</p>
<pre><code class="language-typescript">await expect(page).toHaveScreenshot('home.png', {
  maxDiffPixels: 50,
  threshold: 0.1
});</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l9-q13",
        question: "Explain the visual regression pixel comparison algorithm. How does Playwright handle difference comparisons across operating systems?",
        answer: `<p>Playwright uses screenshot color comparisons (YUV color space) to detect visual differences. Since text rendering and anti-aliasing differ across Windows, macOS, and Linux, visual tests run on macOS may fail on Linux. Best practice: execute visual tests within a **Docker container** (e.g. the official Playwright Docker image) on both local machines and CI to guarantee identical OS layouts.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l9-q14",
        question: "How do you construct a custom reporter that automatically logs flaky test cases into a database?",
        answer: `<p>You implement a custom reporter class, check the status of completed tests in the <code>onTestEnd</code> hook, and execute a database write if a test passes after a retry.</p>
<pre><code class="language-typescript">class FlakyLogReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status === 'passed' && result.retry > 0) {
      db.logFlakyTest(test.title, result.retry);
    }
  }
}</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l9-q15",
        question: "How do you configure tracing dynamically inside a specific test case, bypassing global configurations?",
        answer: `<p>While tracing is usually configured globally, you can control it programmatically inside specific tests using the <code>tracing</code> API on the active <code>context</code> fixture.</p>
<pre><code class="language-typescript">test('trace this test', async ({ page, context }) => {
  await context.tracing.start({ screenshots: true, snapshots: true });
  await page.goto('https://www.coles.com.au');
  await context.tracing.stop({ path: 'trace-capture.zip' });
});</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l9-q16",
        question: "What are the performance implications of capturing traces on every test run, and how do you mitigate them on CI?",
        answer: `<p>Capturing traces on every test run increases execution times and consumes significant disk space. To mitigate this on CI, set <code>trace: 'retain-on-failure'</code>. This captures the trace for every test, but deletes the trace file if the test passes, minimizing storage overhead.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l9-q17",
        question: "How do you capture and extract specific network response payloads from a trace file programmatically?",
        answer: `<p>You read and unzip the trace file programmatically using Node's <code>unzipper</code> and parse the raw JSON events (usually in the <code>trace.network</code> files) to extract API request headers and response bodies.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l9-q18",
        question: "How do you integrate Playwright visual regression assertions with third-party dashboards like Applitools or Percy?",
        answer: `<p>You integrate visual regression testing with third-party dashboards by installing their SDKs and wrapping your page interactions in their custom snapshot capture calls, which upload visual layouts to their cloud engines for review.</p>`,
        difficulty: "advanced"
      }
    ]
  },
  {
    id: 10,
    title: "CI/CD Pipelines & Enterprise Patterns",
    subtitle: "Architect Production-Grade Playwright Suites for GitHub Actions, Docker, and Beyond",
    category: "advanced",
    icon: "\u{1F504}",
    objectives: [
      "Set up Playwright in GitHub Actions with caching, sharding, and artifact collection",
      "Dockerize Playwright tests with the official Playwright Docker image",
      "Implement test sharding across multiple CI jobs for maximum speed",
      "Apply design patterns (Factory, Builder, Strategy) to Playwright frameworks",
      "Build a zero-flakiness pipeline with retries, quarantine, and reporting"
    ],
    estimatedTime: "65 min",
    sections: [
      {
        id: "l10-s1",
        title: "Orchestrating Playwright in GitHub Actions CI Pipelines",
        content: `<p>Running tests on local machines is a developer-centric task. In enterprise development, automation suites must be integrated into Continuous Integration (CI) pipelines. Every pull request should trigger tests automatically, blocking changes that introduce regressions.</p>

<h4>Core Pipeline Requirements</h4>
<ul>
  <li><strong>Browser Caching:</strong> Playwright's browser executables are large (700MB+). Caching these binaries between CI runs reduces build times.</li>
  <li><strong>System Dependencies:</strong> The runner host must install required system dependencies (like graphic libraries) using <code>npx playwright install --with-deps</code>.</li>
  <li><strong>Report Uploads:</strong> When tests fail, CI must upload HTML reports and traces as build artifacts, making them accessible to developers.</li>
</ul>`,
        codeExamples: [
          {
            title: "Production-Grade GitHub Actions Workflow",
            description: "A complete, self-contained CI pipeline definition with caching and report uploads",
            typescript: `# .github/workflows/playwright.yml
name: Enterprise Playwright CI
on:
  pull_request:
    branches: [ main, develop ]
  push:
    branches: [ main ]

jobs:
  regression-test:
    timeout-minutes: 30
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Codebase
        uses: actions/checkout@v3

      - name: Setup Node.js Environment
        uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'npm' # Caches node_modules

      - name: Install Dependencies
        run: npm ci

      # Caching Playwright Browser Binaries
      - name: Cache Playwright Browsers
        id: cache-browsers
        uses: actions/cache@v3
        with:
          path: ~/.cache/ms-playwright
          key: \${{ runner.os }}-playwright-\${{ hashFiles('package-lock.json') }}

      - name: Install Playwright Browsers & System Deps
        if: steps.cache-browsers.outputs.cache-hit != 'true'
        run: npx playwright install --with-deps

      - name: Install System Deps only (on cache hit)
        if: steps.cache-browsers.outputs.cache-hit == 'true'
        run: npx playwright install-deps

      - name: Execute Regression Test Suite
        run: npx playwright test
        env:
          ENV_MODE: staging
          SUPERMARKET_BRAND: coles

      - name: Upload HTML Test Report
        uses: actions/upload-artifact@v3
        if: always() # Upload reports even if tests fail
        with:
          name: regression-html-report
          path: playwright-report/
          retention-days: 14`
          }
        ]
      },
      {
        id: "l10-s2",
        title: "Dockerizing Playwright Executions",
        content: `<p>A common source of test instability is layout drift across environments. Variations in font-rendering engines between a developer's macOS laptop and a CI runner's Ubuntu Linux host can cause visual assertions (<code>toHaveScreenshot()</code>) to fail.</p>

<h4>The Docker Solution</h4>
<p>By executing tests inside the official Playwright Docker container (<code>mcr.microsoft.com/playwright</code>), you guarantee that every test runs in a pixel-perfect, standardized Linux environment, eliminating visual regression discrepancies.</p>`,
        codeExamples: [
          {
            title: "Enterprise Docker Configurations",
            description: "Defining a Dockerfile and docker-compose.yml for localized containerized runs",
            typescript: `# ============================================
# Dockerfile
# ============================================
FROM mcr.microsoft.com/playwright:v1.38.0-jammy

# Set working directory inside container
WORKDIR /app

# Copy package locks and install dependencies
COPY package*.json ./
RUN npm ci

# Copy the rest of the application files
COPY . .

# Run Playwright tests inside the container by default
CMD ["npx", "playwright", "test"]

# ============================================
# docker-compose.yml
# ============================================
# version: '3.8'
# services:
#   playwright-tests:
#     build: .
#     volumes:
#       - .:/app
#       - /app/node_modules
#     environment:
#       - process.env.NODE_ENV=staging`
          }
        ]
      },
      {
        id: "l10-s3",
        title: "Enterprise Design Patterns: The Builder Pattern",
        content: `<p>In large-scale frameworks, test scripts can become cluttered with verbose page configuration boilerplate. The **Builder Pattern** decouples object creation, allowing developers to configure complex test preconditions through readable, chained method calls.</p>

<blockquote>Coles Cart Builder: A cart builder can chain items adding flows (e.g. <code>const cart = await new ColesCartBuilder(page).addMilk().addBread().build();</code>), simplifying shopping cart scenarios.</blockquote>`,
        codeExamples: [
          {
            title: "Implementing the Builder Pattern for Shopping Trolleys",
            description: "Chaining e-commerce cart setups for Coles testing",
            typescript: `import { type Page, expect } from '@playwright/test';

export class ColesCartBuilder {
  constructor(private readonly page: Page) {}

  async init() {
    await this.page.goto('https://www.coles.com.au');
    return this;
  }

  async addMilk() {
    const searchBar = this.page.getByPlaceholder('Search products');
    await searchBar.fill('Coles Full Cream Milk 2L');
    await searchBar.press('Enter');
    await this.page.getByRole('button', { name: 'Add to trolley' }).first().click();
    return this; // Return this to allow method chaining
  }

  async addBread() {
    const searchBar = this.page.getByPlaceholder('Search products');
    await searchBar.fill('Coles Bakery White Sandwich Bread');
    await searchBar.press('Enter');
    await this.page.getByRole('button', { name: 'Add to trolley' }).first().click();
    return this;
  }

  // Terminal build method returning the finalized cart page
  async build(): Promise<ColesCartPage> {
    await this.page.goto('https://www.coles.com.au/cart');
    return new ColesCartPage(this.page);
  }
}

export class ColesCartPage {
  constructor(private readonly page: Page) {}
  async verifyCartCount(expected: string) {
    await expect(this.page.getByTestId('trolley-badge-quantity')).toHaveText(expected);
  }
}`
          }
        ]
      },
      {
        id: "l10-s4",
        title: "Enterprise Design Patterns: The Factory Pattern",
        content: `<p>The **Factory Pattern** provides an interface for instantiating objects without exposing concrete class names. In supermarket frameworks, factories can dynamically instantiate the correct Page Object based on the active e-commerce project (Coles or Woolworths).</p>`,
        codeExamples: [
          {
            title: "Cross-Brand Page Object Factory",
            description: "Dynamically instantiating home page objects using the Factory Pattern",
            typescript: `import { type Page } from '@playwright/test';

export interface SupermarketHomePage {
  searchProduct(query: string): Promise<void>;
}

export class ColesHomePage implements SupermarketHomePage {
  constructor(private page: Page) {}
  async searchProduct(query: string) {
    await this.page.goto('https://www.coles.com.au');
    await this.page.getByPlaceholder('Search products').fill(query);
    await this.page.getByPlaceholder('Search products').press('Enter');
  }
}

export class WoolworthsHomePage implements SupermarketHomePage {
  constructor(private page: Page) {}
  async searchProduct(query: string) {
    await this.page.goto('https://www.woolworths.com.au');
    await this.page.getByPlaceholder('Search groceries...').fill(query);
    await this.page.getByPlaceholder('Search groceries...').press('Enter');
  }
}

// 1. Concrete Factory Class
export class SupermarketFactory {
  static getHomePage(brand: 'coles' | 'woolworths', page: Page): SupermarketHomePage {
    if (brand === 'coles') {
      return new ColesHomePage(page);
    } else if (brand === 'woolworths') {
      return new WoolworthsHomePage(page);
    }
    throw new Error('Unsupported brand: ' + brand);
  }
}`
          }
        ]
      },
      {
        id: "l10-s5",
        title: "Enterprise Design Patterns: The Strategy Pattern",
        content: `<p>The **Strategy Pattern** defines a family of algorithms, encapsulating each one and making them interchangeable. In test suites, this allows you to toggle execution strategies (e.g. running checkouts using a real credit card payment vs a mock API gateway) without modifying the main test logic.</p>`,
        codeExamples: [
          {
            title: "Interchangeable Checkout Strategies",
            description: "Executing checkout tests using interchangeable strategy patterns",
            typescript: `import { type Page } from '@playwright/test';

export interface PaymentStrategy {
  pay(page: Page, amount: number): Promise<void>;
}

// Strategy A: Credit Card Checkout Flow
export class CreditCardPayment implements PaymentStrategy {
  async pay(page: Page, amount: number) {
    await page.getByLabel('Card Number').fill('4111222233334444');
    await page.getByLabel('Expiry').fill('12/28');
    await page.getByRole('button', { name: 'Submit Payment' }).click();
  }
}

// Strategy B: PayPal Integration Flow
export class PayPalPayment implements PaymentStrategy {
  async pay(page: Page, amount: number) {
    await page.getByRole('button', { name: 'Checkout with PayPal' }).click();
    await page.getByLabel('PayPal Email').fill('shopper@paypal.au');
    await page.getByRole('button', { name: 'Authorize' }).click();
  }
}

export class CheckoutContext {
  private paymentStrategy: PaymentStrategy;
  
  setPaymentStrategy(strategy: PaymentStrategy) {
    this.paymentStrategy = strategy;
  }

  async executePayment(page: Page, amount: number) {
    await this.paymentStrategy.pay(page, amount);
  }
}`
          }
        ]
      },
      {
        id: "l10-s6",
        title: "The Quarantine Pattern & Zero-Flakiness Pipelines",
        content: `<p>In large-scale continuous delivery pipelines, **flaky tests** (tests that pass and fail intermittently without code changes) can block releases and erode developer trust in automation suites.</p>

<h4>Quarantine Pattern Architecture</h4>
<p>The **Quarantine Pattern** isolates flaky tests from the main CI build. When a test is flagged as flaky, it is tagged with a <code>@quarantine</code> annotation. The main CI runner is configured to skip quarantined tests (running <code>npx playwright test --grep-invert "@quarantine"</code>). Quarantined tests are executed in a separate, non-blocking pipeline where their behavior is analyzed until they are resolved, preventing them from blocking critical releases.</p>`,
        codeExamples: [
          {
            title: "Implementing the Quarantine Pattern",
            description: "Isolating flaky tests in non-blocking pipelines",
            typescript: `import { test, expect } from '@playwright/test';

// 1. Quarantined test: Runs in a separate pipeline, skipped in primary CI runs
test('verify Everyday Rewards points sync - Quarantined @quarantine', async ({ page }) => {
  await page.goto('https://www.woolworths.com.au/shop/dashboard');
  
  // Flaky interaction under high parallel load
  const balance = page.locator('.points-balance-badge');
  await expect(balance).toContainText('Everyday Rewards Points', { timeout: 15000 });
});

// 2. Stable test: Runs in primary blocking CI pipeline
test('verify Woolworths search loads category links @smoke', async ({ page }) => {
  await page.goto('https://www.woolworths.com.au');
  await page.getByPlaceholder('Search groceries...').fill('Milk');
  await page.getByPlaceholder('Search groceries...').press('Enter');
  
  await expect(page.getByRole('link', { name: 'Dairy' }).first()).toBeVisible();
});`
          }
        ]
      }
    ],
    memoryHook: {
      emoji: "\u{1F504}",
      title: "The NASA Launch Protocol",
      analogy: "Imagine launching a rocket. You don't have engineers manually checking pressure valves and fuel gauges one by one at launch time. You build automated telemetry systems, standardized containers (Docker), parallel verification stages (Sharding), and strict launch criteria (CI check gates). When the countdown ends, the entire pipeline executes flawlessly, and any anomaly (flaky tests) is quarantined without aborting the main mission.",
      explanation: "Enterprise automation requires standardizing the runtime environment via Docker, distributing execution via CI sharding, and decoupling operations using clean design patterns. This turns your test suite from a developer tool into a high-trust, continuous delivery launch gate."
    },
    interviewQuestions: [
      {
        id: "l10-q1",
        question: "How do you configure a GitHub Actions pipeline to run Playwright tests, and how do you cache browser binaries?",
        answer: `<p>You configure a GitHub Actions pipeline using a YAML workflow file (placed in <code>.github/workflows</code>). You cache browser binaries using the <code>actions/cache</code> action, mapping the cache path to Playwright's local folder (e.g. <code>~/.cache/ms-playwright</code>) to reduce pipeline runtimes.</p>
<pre><code class="language-typescript">- name: Cache Playwright Browsers
  id: cache-browsers
  uses: actions/cache@v3
  with:
    path: ~/.cache/ms-playwright
    key: \${{ runner.os }}-playwright-\${{ hashFiles('package-lock.json') }}</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l10-q2",
        question: "What is the purpose of running Playwright tests inside a Docker container, and what official image is used?",
        answer: `<p>Running tests inside a **Docker container** guarantees a standardized, consistent execution environment, eliminating layout and font rendering differences across operating systems (macOS vs Linux) that can cause visual regression tests to fail. The official image used is <code>mcr.microsoft.com/playwright</code>.</p>`,
        difficulty: "basic"
      },
      {
        id: "l10-q3",
        question: "How do you configure GitHub Actions to upload HTML test reports as build artifacts?",
        answer: `<p>You use the <code>actions/upload-artifact</code> action, configuring it with the path of the generated HTML report (e.g. <code>playwright-report/</code>). Setting <code>if: always()</code> ensures reports are uploaded even if previous steps (like running the tests) failed.</p>
<pre><code class="language-typescript">- name: Upload Report
  uses: actions/upload-artifact@v3
  if: always()
  with:
    name: playwright-report
    path: playwright-report/</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l10-q4",
        question: "What is the Builder Pattern, and how can it be used in Playwright page object designs?",
        answer: `<p>The **Builder Pattern** separates complex object construction from its representation. In page objects, it is used to chain e-commerce preconditions (e.g. <code>new ColesCartBuilder(page).addMilk().addBread().build()</code>), keeping test scripts readable and decoupled from low-level page interactions.</p>`,
        difficulty: "basic"
      },
      {
        id: "l10-q5",
        question: "What is the Factory Pattern, and when would you use it in e-commerce automation frameworks?",
        answer: `<p>The **Factory Pattern** instantiates classes without exposing concrete creation logic. In e-commerce, it is used to dynamically instantiate the correct home page object (Coles vs. Woolworths) at runtime based on active configuration properties.</p>`,
        difficulty: "basic"
      },
      {
        id: "l10-q6",
        question: "How do you instruct your CI pipeline to skip quarantined tests during regression runs?",
        answer: `<p>You flag flaky tests with a unique tag (like <code>@quarantine</code>) and configure the CLI run command in your CI configuration file to invert grep matches, skipping annotated tests:</p>
<pre><code class="language-typescript">npx playwright test --grep-invert "@quarantine"</code></pre>`,
        difficulty: "basic"
      },
      {
        id: "l10-q7",
        question: "How do you configure a matrix build strategy in GitHub Actions to execute Playwright sharding in parallel?",
        answer: `<p>You define a matrix job configuration in your workflow file mapping a shard array. Each shard job then executes in parallel, passing matrix indices to the sharding CLI parameters.</p>
<pre><code class="language-typescript">strategy:
  matrix:
    shard: [1, 2, 3, 4]
steps:
  - run: npx playwright test --shard=\${{ matrix.shard }}/4</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q8",
        question: "Explain the Strategy Pattern. How is it implemented to support different supermarket checkout payment flows?",
        answer: `<p>The **Strategy Pattern** encapsulates interchangeable payment algorithms (e.g. credit cards vs PayPal). You define a common payment interface, implement concrete payment strategy classes, and inject the selected strategy into your checkout page object at runtime.</p>
<pre><code class="language-typescript">interface PaymentStrategy { pay(page: Page): Promise<void>; }
class CreditCardPayment implements PaymentStrategy { ... }
class PayPalPayment implements PaymentStrategy { ... }</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q9",
        question: "What is the Quarantine Pattern in CI pipeline architectures, and how does it prevent flakiness?",
        answer: `<p>The **Quarantine Pattern** isolates flaky tests by tagging them with a <code>@quarantine</code> annotation. Quarantined tests are skipped in primary, blocking build pipelines, and executed in separate, non-blocking pipelines. This prevents transient flakiness from blocking releases while allowing developers to analyze and resolve flaky tests in isolation.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q10",
        question: "How do you run Playwright tests headlessly inside a Docker container without triggering GUI display errors?",
        answer: `<p>The official Playwright Docker image includes built-in Xvfb configurations. To run tests inside the container headlessly without GUI display errors, you run the container with the <code>xvfb-run</code> wrapper:</p>
<pre><code class="language-typescript">xvfb-run --server-args="-screen 0 1280x1024x24" npx playwright test</code></pre>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q11",
        question: "What is a multi-stage Docker build, and why is it preferred for deploying automation runners?",
        answer: `<p>A **multi-stage Docker build** uses multiple <code>FROM</code> instructions to separate build environments from runtime environments. It is preferred because it allows developers to build test frameworks in a heavy compilation stage, and copy only the compiled JS binaries and required runtime packages into a minimal production container, reducing image sizes and deployment times.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q12",
        question: "Explain the difference between CI matrix sharding and CLI workers allocation.",
        answer: `<p>**CI Matrix Sharding** distributes the test suite across separate, physical CI runner machines (agents) concurrently. **CLI Workers Allocation** controls parallel execution thread counts *within a single machine's CPU*. Combining both (e.g. sharding across 4 runners with 4 workers each) scales execution to 16 parallel threads across your CI pipeline.</p>`,
        difficulty: "intermediate"
      },
      {
        id: "l10-q13",
        question: "How do you construct a pipeline that automatically captures flaky test reports from multiple sharded CI nodes and merges them?",
        answer: `<p>You instruct each sharded CI job to save its results using the <code>blob</code> reporter format, upload the generated blob files to a central artifact store, and execute the <code>merge-reports</code> command in a final, consolidated pipeline stage.</p>
<pre><code class="language-typescript"># Consolidated final step
- name: Merge Reports
  run: npx playwright merge-reports ./blob-reports-dir --reporter=html</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l10-q14",
        question: "Explain the architectural trade-offs of the Page Object Model versus the Screenplay design pattern in enterprise suites.",
        answer: `<p>**Page Object Model** groups locators and actions by page area, which is highly intuitive but can lead to large, bloated page classes. The **Screenplay Pattern** decouples locators (targets), actions (tasks), and assertions (questions) into isolated classes. Screenplay is highly modular and adheres strictly to Single Responsibility Principles, but requires significant boilerplates and is harder for QA teams to adopt due to its steep learning curve.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l10-q15",
        question: "How do you implement a dynamic, self-healing pipeline that automatically triggers a rerun of only failed tests on a different browser project?",
        answer: `<p>You capture failed test cases from the JSON report in a CI step, extract their titles, and execute a dynamic retry command targeting another browser project using the CLI <code>--project</code> and matching parameters.</p>
<pre><code class="language-typescript">npx playwright test --project=Desktop-Firefox --grep "only failed tests"</code></pre>`,
        difficulty: "advanced"
      },
      {
        id: "l10-q16",
        question: "Explain how to build a custom test quarantine manager that reads test results via JUnit XML and tags them on Git branches.",
        answer: `<p>You write a Node.js utility script that runs in your post-test pipeline stage. The script parses the JUnit XML output to identify failing test cases, checks if they exceed a flakiness threshold, and programmatically edits the spec file to append the <code>@quarantine</code> tag, committing changes to the branch automatically.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l10-q17",
        question: "How do you configure an enterprise pipeline to support running a subset of tests on a real staging environment while using mocked API fixtures for local development runs?",
        answer: `<p>You declare a custom configuration parameter (like <code>useMockAPI</code>) inside your <code>playwright.config.ts</code> file. The main test suite imports a custom network-mocking fixture that checks this parameter, bypassing mocks on CI staging environments while enabling page routing interceptors locally.</p>`,
        difficulty: "advanced"
      },
      {
        id: "l10-q18",
        question: "What are the security best practices for managing corporate API tokens, Everyday Rewards secrets, and proxy configurations in shared enterprise CI servers?",
        answer: `<p>Enterprise security practices include:</p>
<ol>
  <li><strong>Secret Masking:</strong> Store tokens as encrypted secrets (e.g. GitHub Secrets) and inject them as environment variables without printing them to logs.</li>
  <li><strong>StorageState Isolation:</strong> Encrypt generated <code>storageState.json</code> files containing session cookies, and ensure they are written to ignored temporary directories (<code>state/</code>).</li>
  <li><strong>Corporate Proxy Gateways:</strong> Configure corporate proxies securely inside the <code>use: { proxy: { ... } }</code> block of <code>playwright.config.ts</code> using environment variables, avoiding hardcoding VPN configurations.</li>
</ol>`,
        difficulty: "advanced"
      }
    ]
  }
];

