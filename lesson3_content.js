/* ============================================================
   LESSON 3 — Complex Interactions & Browser Contexts
   100% Playwright-Focused | TypeScript
   ============================================================ */

const LESSON_3_DATA = {
  id: 3,
  title: "Complex Interactions & Browser Contexts",
  subtitle: "Master iFrames, Multi-Tab Workflows, Dialogs, File I/O, Mouse Actions, and Keyboard Simulation",
  category: "basics",
  icon: "\u{1F9E9}",
  objectives: [
    "Interact with elements inside iframes and nested iframes using frameLocator()",
    "Handle multi-tab and multi-window scenarios with browser contexts and page events",
    "Intercept and respond to native browser dialogs (alert, confirm, prompt, beforeunload)",
    "Automate file uploads with setInputFiles() and handle downloads with Playwright\u2019s download API",
    "Perform drag & drop, hover effects, and complex mouse interactions with precision",
    "Simulate keyboard shortcuts, clipboard operations, and advanced input sequences"
  ],
  estimatedTime: "70 min",

  sections: [

    // ================================================================
    //  SECTION 1 — iFrames with frameLocator()
    // ================================================================
    {
      id: "l3-s1",
      title: "iFrames with frameLocator()",
      content: `<p>iFrames are embedded browsing contexts \u2014 essentially a web page inside another web page. They\u2019re commonly used for third-party payment forms, embedded widgets, ads, and rich text editors. In Playwright, you interact with iframe content through the <strong>frameLocator()</strong> API, which provides a scoped locator that targets elements inside a specific frame.</p>

<h4>Why frameLocator() Exists</h4>
<p>Unlike the main page, elements inside an <code>&lt;iframe&gt;</code> belong to a separate DOM. Standard <code>page.locator()</code> calls cannot reach into iframe content \u2014 the browser\u2019s same-origin security model isolates each frame\u2019s DOM tree. Playwright\u2019s <code>frameLocator()</code> bridges this gap by creating a <strong>scoped entry point</strong> into the frame, after which you can chain any locator method (<code>getByRole()</code>, <code>getByText()</code>, <code>locator()</code>, etc.) just as you would on the main page.</p>

<h4>frameLocator() vs. frame() \u2014 Two Approaches</h4>
<p>Playwright actually offers two ways to work with frames:</p>
<ul>
  <li><strong><code>page.frameLocator(selector)</code></strong> \u2014 Returns a <code>FrameLocator</code> object. You chain locators directly off it. This is the <strong>recommended</strong> approach because it integrates with auto-waiting and the locator API.</li>
  <li><strong><code>page.frame({ name: '...' })</code> or <code>page.frame({ url: /pattern/ })</code></strong> \u2014 Returns a <code>Frame</code> object (like a mini-page). Useful when you need Frame-level APIs like <code>frame.goto()</code> or <code>frame.evaluate()</code>, but does not auto-wait for the frame to appear.</li>
</ul>

<h4>Nested iFrames</h4>
<p>When iframes are nested (an iframe inside another iframe), you <strong>chain multiple <code>frameLocator()</code></strong> calls, one for each nesting level. Each call descends one level into the frame hierarchy. This is far simpler than the "switch to frame, switch to child frame, switch back to parent" dance required by other tools.</p>

<blockquote>Key Difference from Other Tools: In Playwright, there is no global \u201Cframe switching\u201D state. You don\u2019t need to \u201Cswitch to\u201D a frame and then \u201Cswitch back.\u201D Each <code>frameLocator()</code> is a scoped reference. You can interact with elements in the main page and multiple different iframes in the same test without any switching overhead.</blockquote>

<h4>Common frameLocator() Selectors</h4>
<ul>
  <li><code>page.frameLocator('#payment-frame')</code> \u2014 By iframe\u2019s ID</li>
  <li><code>page.frameLocator('iframe[name="editor"]')</code> \u2014 By iframe\u2019s name attribute</li>
  <li><code>page.frameLocator('iframe[src*="stripe"]')</code> \u2014 By partial src URL</li>
  <li><code>page.frameLocator('iframe').first()</code> \u2014 First iframe on the page</li>
  <li><code>page.frameLocator('iframe').nth(2)</code> \u2014 Third iframe (0-indexed)</li>
</ul>`,

      codeExamples: [
        {
          title: "Working with iFrames and Nested iFrames",
          description: "Complete examples of frameLocator() usage including nested frames and multiple frame interaction",
          typescript: `import { test, expect } from '@playwright/test';

test('interact with elements inside an iframe', async ({ page }) => {
  await page.goto('https://app.example.com/checkout');

  // Locate the payment iframe by its ID
  const paymentFrame = page.frameLocator('#payment-iframe');

  // Use standard locator methods inside the frame
  await paymentFrame.getByLabel('Card Number').fill('4242424242424242');
  await paymentFrame.getByLabel('Expiry Date').fill('12/28');
  await paymentFrame.getByLabel('CVC').fill('123');
  await paymentFrame.getByRole('button', { name: 'Pay Now' }).click();

  // Assert inside the frame
  await expect(
    paymentFrame.getByText('Payment successful')
  ).toBeVisible();

  // Back to main page — no "switching" needed!
  await expect(
    page.getByRole('heading', { name: 'Order Confirmed' })
  ).toBeVisible();
});

test('nested iframes — chain frameLocator() calls', async ({ page }) => {
  await page.goto('https://app.example.com/embed-demo');

  // Outer iframe contains an inner iframe
  const outerFrame = page.frameLocator('#outer-widget');
  const innerFrame = outerFrame.frameLocator('#inner-editor');

  // Interact with deeply nested content
  await innerFrame.getByRole('textbox').fill('Hello from nested frame!');
  await innerFrame.getByRole('button', { name: 'Save' }).click();

  // Verify in the outer frame (not the inner one)
  await expect(
    outerFrame.getByText('Content saved')
  ).toBeVisible();
});

test('multiple iframes on the same page', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Chat widget iframe
  const chatFrame = page.frameLocator('iframe[src*="chat-widget"]');
  await chatFrame.getByPlaceholder('Type a message...').fill('Help!');
  await chatFrame.getByRole('button', { name: 'Send' }).click();

  // Analytics iframe — interact independently, no switching
  const analyticsFrame = page.frameLocator('iframe[name="analytics"]');
  await expect(
    analyticsFrame.getByText('Page Views')
  ).toBeVisible();

  // Main page is always accessible
  await page.getByRole('button', { name: 'Logout' }).click();
});`
        },
        {
          title: "Using frame() for Frame-Level Operations",
          description: "When you need Frame object APIs like evaluate() or goto() inside an iframe",
          typescript: `import { test, expect } from '@playwright/test';

test('use frame() for advanced frame operations', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  // Get Frame object by name attribute
  const editorFrame = page.frame({ name: 'rich-editor' });

  // frame() can return null if the frame doesn't exist yet
  if (!editorFrame) {
    throw new Error('Editor frame not found');
  }

  // Frame-level APIs: evaluate JavaScript inside the frame's context
  const frameTitle = await editorFrame.evaluate(() => document.title);
  console.log('Frame document title:', frameTitle);

  // Use locator within the Frame object
  await editorFrame.locator('.editor-body').click();
  await editorFrame.locator('.editor-body').fill('Rich text content');

  // Get Frame by URL pattern
  const adFrame = page.frame({ url: /ads\.partner\.com/ });
  if (adFrame) {
    const adCount = await adFrame.locator('.ad-banner').count();
    console.log('Ad banners in frame:', adCount);
  }

  // List all frames on the page
  const allFrames = page.frames();
  console.log('Total frames on page:', allFrames.length);
  for (const frame of allFrames) {
    console.log(' - Frame URL:', frame.url());
  }
});`
        }
      ]
    },

    // ================================================================
    //  SECTION 2 — Multi-Tab & Multi-Window Handling
    // ================================================================
    {
      id: "l3-s2",
      title: "Multi-Tab & Multi-Window Handling",
      content: `<p>Modern web applications frequently open new tabs or windows \u2014 for OAuth login flows, document previews, terms and conditions links, or payment processors. Playwright provides elegant APIs for handling these multi-page scenarios through <strong>browser contexts</strong> and <strong>page events</strong>.</p>

<h4>Understanding Browser Contexts and Pages</h4>
<p>In Playwright\u2019s architecture, a <strong>BrowserContext</strong> is an isolated browser session (like an incognito window). Each context can contain multiple <strong>Page</strong> objects (tabs). When a link opens a new tab or a popup appears, a new <code>Page</code> is created within the same context. The key APIs are:</p>
<ul>
  <li><code>context.pages()</code> \u2014 Returns an array of all currently open pages in the context</li>
  <li><code>context.waitForEvent('page')</code> \u2014 Waits for a new page (tab) to be created</li>
  <li><code>page.waitForEvent('popup')</code> \u2014 Waits for a popup opened by an action on this specific page</li>
</ul>

<h4>The Promise.all Pattern for New Tabs</h4>
<p>When clicking a link that opens a new tab, you need to <strong>listen for the new page before triggering the action</strong>. If you click first and then try to capture the new page, you might miss it. The standard pattern uses <code>Promise.all()</code> to set up the listener and trigger the action simultaneously:</p>

<blockquote>Critical Pattern: Always set up the <code>waitForEvent('page')</code> or <code>waitForEvent('popup')</code> listener BEFORE (or simultaneously with) the action that triggers the new tab. If you click first and listen second, the event may have already fired.</blockquote>

<h4>Working with Popup Windows</h4>
<p>Popups (opened via <code>window.open()</code>) are handled similarly to new tabs. The <code>page.waitForEvent('popup')</code> method captures popup windows specifically triggered by actions on that page. Once you have the popup\u2019s Page object, you interact with it using the same API as any other page.</p>

<h4>Switching Between Pages</h4>
<p>Unlike other tools that require a \u201Cswitch to window\u201D command, Playwright gives you <strong>direct references</strong> to each Page object. You simply call methods on whichever page you want to interact with \u2014 no switching overhead. You can bring a page to the foreground with <code>page.bringToFront()</code>, but most actions don\u2019t require the page to be in focus.</p>

<h4>Closing Pages and Cleanup</h4>
<p>Close a specific tab with <code>page.close()</code>. When a context is closed, all its pages close automatically. Listen for page closure with <code>page.on('close', callback)</code>. In Playwright Test, each test gets a fresh context by default, so cleanup is automatic.</p>`,

      codeExamples: [
        {
          title: "Handling New Tabs and Popups",
          description: "Capturing new pages from link clicks and window.open() calls",
          typescript: `import { test, expect } from '@playwright/test';

test('handle new tab from target="_blank" link', async ({ page, context }) => {
  await page.goto('https://app.example.com/dashboard');

  // Wait for the new page AND trigger the click simultaneously
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'View Documentation' }).click(),
  ]);

  // Wait for the new tab to fully load
  await newPage.waitForLoadState('domcontentloaded');

  // Interact with the new tab
  await expect(newPage).toHaveURL(/.*docs\.example\.com/);
  await expect(
    newPage.getByRole('heading', { name: 'Documentation' })
  ).toBeVisible();

  // Go back to the original page — no "switching" needed
  await page.getByRole('button', { name: 'Settings' }).click();

  // Close the new tab when done
  await newPage.close();
});

test('handle popup window from window.open()', async ({ page }) => {
  await page.goto('https://app.example.com/share');

  // Use page.waitForEvent('popup') for popups from this page
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('button', { name: 'Share on Social' }).click(),
  ]);

  // Wait for popup to load
  await popup.waitForLoadState();

  // Interact with the popup
  await popup.getByRole('textbox', { name: 'Message' }).fill('Check this out!');
  await popup.getByRole('button', { name: 'Post' }).click();

  // Popup may close itself, or you can close it
  await popup.close();

  // Verify back on original page
  await expect(page.getByText('Shared successfully')).toBeVisible();
});

test('work with multiple tabs simultaneously', async ({ page, context }) => {
  await page.goto('https://app.example.com/reports');

  // Open multiple reports in new tabs
  const pages: any[] = [];
  for (const report of ['Q1 Sales', 'Q2 Sales', 'Q3 Sales']) {
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('link', { name: report }).click(),
    ]);
    await newPage.waitForLoadState();
    pages.push(newPage);
  }

  // All pages are accessible — check all open pages
  console.log('Total open pages:', context.pages().length); // 4 (original + 3)

  // Interact with each tab independently
  for (const reportPage of pages) {
    await expect(reportPage.getByRole('table')).toBeVisible();
  }

  // Bring a specific tab to the front
  await pages[1].bringToFront();

  // Close all report tabs
  for (const reportPage of pages) {
    await reportPage.close();
  }
});`
        }
      ]
    },

    // ================================================================
    //  SECTION 3 — Native Dialogs: Alert, Confirm, Prompt
    // ================================================================
    {
      id: "l3-s3",
      title: "Native Dialogs: Alert, Confirm, Prompt",
      content: `<p>Native browser dialogs \u2014 <code>alert()</code>, <code>confirm()</code>, and <code>prompt()</code> \u2014 are modal UI elements created by JavaScript that block page interaction until dismissed. They are not part of the DOM, so you cannot locate them with regular selectors. Playwright provides the <strong><code>page.on('dialog')</code></strong> event listener to intercept and respond to these dialogs programmatically.</p>

<h4>How Dialog Handling Works in Playwright</h4>
<p>When a native dialog appears, Playwright fires a <code>'dialog'</code> event on the page. The event handler receives a <code>Dialog</code> object with these key methods:</p>
<ul>
  <li><code>dialog.type()</code> \u2014 Returns <code>'alert'</code>, <code>'confirm'</code>, <code>'prompt'</code>, or <code>'beforeunload'</code></li>
  <li><code>dialog.message()</code> \u2014 Returns the text displayed in the dialog</li>
  <li><code>dialog.defaultValue()</code> \u2014 Returns the default text in a prompt dialog (empty string for others)</li>
  <li><code>dialog.accept(promptText?)</code> \u2014 Accepts the dialog. For prompts, pass the text to enter</li>
  <li><code>dialog.dismiss()</code> \u2014 Dismisses the dialog (clicks Cancel for confirm/prompt, OK for alert)</li>
</ul>

<h4>Critical: Set Up the Listener BEFORE the Action</h4>
<p>You must register the dialog handler <strong>before</strong> the action that triggers the dialog. If you trigger the dialog first, Playwright will auto-dismiss it (default behavior is to cancel/dismiss unhandled dialogs), and your handler will never fire. This is a common mistake that leads to subtle test failures.</p>

<blockquote>Playwright Default Behavior: If no dialog handler is registered, Playwright will <strong>automatically dismiss</strong> all dialogs. This means <code>alert()</code> is acknowledged, <code>confirm()</code> returns false (cancel), and <code>prompt()</code> returns null. Always set up a handler if you need specific dialog interaction.</blockquote>

<h4>The beforeunload Dialog</h4>
<p>The <code>beforeunload</code> dialog is special \u2014 it\u2019s triggered when a user tries to leave a page with unsaved changes. Browsers intentionally limit what you can control about this dialog for security reasons. In Playwright, you can only <code>accept()</code> or <code>dismiss()</code> it; you cannot read or set its message text reliably across browsers. Use <code>page.on('dialog')</code> with a type check for <code>'beforeunload'</code> to handle it.</p>

<h4>One-Time vs. Persistent Handlers</h4>
<p>Use <code>page.on('dialog', handler)</code> for a persistent handler that catches every dialog during the test. Use <code>page.once('dialog', handler)</code> for a one-shot handler that auto-removes itself after the first dialog. For maximum control, the <code>Promise.all()</code> pattern with <code>page.waitForEvent('dialog')</code> lets you await a specific dialog occurrence.</p>`,

      codeExamples: [
        {
          title: "Handling Alert, Confirm, and Prompt Dialogs",
          description: "Complete dialog handling patterns for all native dialog types",
          typescript: `import { test, expect } from '@playwright/test';

test('handle an alert() dialog', async ({ page }) => {
  await page.goto('https://app.example.com/notifications');

  // Set up dialog handler BEFORE triggering it
  page.once('dialog', async (dialog) => {
    // Verify dialog properties
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Item has been saved!');

    // Accept the alert (only option for alerts)
    await dialog.accept();
  });

  // Now trigger the alert
  await page.getByRole('button', { name: 'Save Item' }).click();

  // Continue after the dialog is handled
  await expect(page.getByText('Save complete')).toBeVisible();
});

test('handle a confirm() dialog — accept and dismiss', async ({ page }) => {
  await page.goto('https://app.example.com/items');

  // Test 1: Accept the confirmation
  page.once('dialog', async (dialog) => {
    expect(dialog.type()).toBe('confirm');
    expect(dialog.message()).toBe('Are you sure you want to delete this item?');
    await dialog.accept(); // Click "OK"
  });

  await page.getByRole('button', { name: 'Delete' }).first().click();
  await expect(page.getByText('Item deleted')).toBeVisible();

  // Test 2: Dismiss (cancel) the confirmation
  page.once('dialog', async (dialog) => {
    await dialog.dismiss(); // Click "Cancel"
  });

  await page.getByRole('button', { name: 'Delete' }).first().click();
  // Item should still be present after cancellation
  await expect(page.getByText('Item deleted')).not.toBeVisible();
});

test('handle a prompt() dialog with input text', async ({ page }) => {
  await page.goto('https://app.example.com/workspace');

  // Accept with a custom value
  page.once('dialog', async (dialog) => {
    expect(dialog.type()).toBe('prompt');
    expect(dialog.message()).toBe('Enter a name for the workspace:');
    expect(dialog.defaultValue()).toBe('My Workspace');

    // Pass the text to type into the prompt
    await dialog.accept('Production Workspace');
  });

  await page.getByRole('button', { name: 'Rename Workspace' }).click();

  // Verify the new name is applied
  await expect(
    page.getByRole('heading', { name: 'Production Workspace' })
  ).toBeVisible();
});`
        },
        {
          title: "Advanced Dialog Patterns: beforeunload and Multiple Dialogs",
          description: "Handling beforeunload events and persistent dialog handlers",
          typescript: `import { test, expect } from '@playwright/test';

test('handle beforeunload dialog', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  // Type something to create unsaved changes
  await page.getByRole('textbox', { name: 'Document' }).fill('Unsaved content');

  // Set up handler for the beforeunload dialog
  page.on('dialog', async (dialog) => {
    if (dialog.type() === 'beforeunload') {
      // Accept = leave the page; Dismiss = stay on the page
      await dialog.accept();
    }
  });

  // Navigate away — this triggers the beforeunload dialog
  await page.goto('https://app.example.com/home');

  // Verify we successfully navigated away
  await expect(page).toHaveURL(/.*home/);
});

test('handle multiple sequential dialogs', async ({ page }) => {
  await page.goto('https://app.example.com/wizard');

  // Persistent handler for multiple dialogs in sequence
  const dialogMessages: string[] = [];

  page.on('dialog', async (dialog) => {
    dialogMessages.push(dialog.message());

    if (dialog.type() === 'confirm') {
      await dialog.accept();
    } else if (dialog.type() === 'prompt') {
      await dialog.accept('User Input');
    } else {
      await dialog.accept();
    }
  });

  // Trigger a multi-step process that shows several dialogs
  await page.getByRole('button', { name: 'Start Wizard' }).click();

  // Wait for the process to complete
  await expect(page.getByText('Wizard complete')).toBeVisible();

  // Verify all dialogs were intercepted
  expect(dialogMessages.length).toBeGreaterThanOrEqual(2);
  console.log('Dialog messages captured:', dialogMessages);
});

test('use waitForEvent for precise dialog control', async ({ page }) => {
  await page.goto('https://app.example.com/settings');

  // Use Promise.all for precise synchronization
  const [dialog] = await Promise.all([
    page.waitForEvent('dialog'),
    page.getByRole('button', { name: 'Reset All' }).click(),
  ]);

  // Inspect the dialog before responding
  console.log('Dialog type:', dialog.type());
  console.log('Dialog message:', dialog.message());

  // Respond after inspection
  await dialog.accept();
});`
        }
      ]
    },

    // ================================================================
    //  SECTION 4 — File Upload & Download
    // ================================================================
    {
      id: "l3-s4",
      title: "File Upload & Download",
      content: `<p>File uploads and downloads are fundamental to many web applications \u2014 from profile photo uploads to CSV report exports. Playwright provides dedicated APIs that make these operations reliable and straightforward, without needing to interact with native OS file dialogs.</p>

<h4>File Upload with setInputFiles()</h4>
<p>The primary method for file uploads is <code>locator.setInputFiles()</code>. It works directly on <code>&lt;input type="file"&gt;</code> elements by programmatically setting the file(s) without opening the native file chooser dialog. Key features:</p>
<ul>
  <li><strong>Single file:</strong> <code>setInputFiles('path/to/file.pdf')</code></li>
  <li><strong>Multiple files:</strong> <code>setInputFiles(['file1.pdf', 'file2.pdf'])</code></li>
  <li><strong>Clear selection:</strong> <code>setInputFiles([])</code> \u2014 removes all selected files</li>
  <li><strong>Buffer upload:</strong> Pass <code>{ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('content') }</code> to upload dynamically generated content without a real file on disk</li>
</ul>

<h4>The fileChooser Event for Non-Standard Uploads</h4>
<p>Some applications use custom upload buttons that don\u2019t expose the <code>&lt;input type="file"&gt;</code> directly (e.g., the input is hidden and triggered by JavaScript). In these cases, use the <code>page.waitForEvent('filechooser')</code> pattern to intercept the file chooser dialog and set files through it:</p>

<blockquote>When to use which: Use <code>setInputFiles()</code> when you can directly locate the file input element. Use <code>waitForEvent('filechooser')</code> when the input is hidden or the upload is triggered by a custom button/drag-drop zone.</blockquote>

<h4>File Download Handling</h4>
<p>Playwright intercepts downloads through the <code>page.waitForEvent('download')</code> event. When a download starts, you receive a <code>Download</code> object with these essential methods:</p>
<ul>
  <li><code>download.suggestedFilename()</code> \u2014 The filename suggested by the server (from Content-Disposition header)</li>
  <li><code>download.saveAs(path)</code> \u2014 Save the downloaded file to a specific path</li>
  <li><code>download.path()</code> \u2014 Path to the temporary downloaded file (auto-deleted after test)</li>
  <li><code>download.url()</code> \u2014 The URL the download was initiated from</li>
  <li><code>download.failure()</code> \u2014 Returns error message if download failed, or null if successful</li>
  <li><code>download.createReadStream()</code> \u2014 Returns a readable stream of the downloaded content</li>
</ul>

<h4>Download Path Configuration</h4>
<p>By default, Playwright saves downloads to a temporary directory. You can configure a custom download directory in <code>playwright.config.ts</code> or when creating a browser context. This is useful for CI pipelines where you need to archive downloaded files as test artifacts.</p>

<h4>Upload from Buffer \u2014 No File System Needed</h4>
<p>For tests that need to upload dynamically generated content, Playwright supports buffer-based uploads. You create the file content in memory and pass it directly \u2014 no need to write temporary files to disk. This is cleaner and faster for CI environments.</p>`,

      codeExamples: [
        {
          title: "File Upload: setInputFiles() and fileChooser Event",
          description: "All upload patterns including single, multiple, buffer, and hidden input scenarios",
          typescript: `import { test, expect } from '@playwright/test';
import path from 'path';

test('upload a single file via visible file input', async ({ page }) => {
  await page.goto('https://app.example.com/profile');

  // Direct upload via <input type="file">
  const fileInput = page.getByLabel('Profile Picture');
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'avatar.png'));

  // Verify the file name appears in the UI
  await expect(page.getByText('avatar.png')).toBeVisible();
  await page.getByRole('button', { name: 'Upload' }).click();
  await expect(page.getByText('Upload successful')).toBeVisible();
});

test('upload multiple files', async ({ page }) => {
  await page.goto('https://app.example.com/documents');

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles([
    path.join(__dirname, 'fixtures', 'report.pdf'),
    path.join(__dirname, 'fixtures', 'spreadsheet.xlsx'),
    path.join(__dirname, 'fixtures', 'image.png'),
  ]);

  // Verify all files are listed
  await expect(page.getByText('report.pdf')).toBeVisible();
  await expect(page.getByText('spreadsheet.xlsx')).toBeVisible();
  await expect(page.getByText('image.png')).toBeVisible();
});

test('upload from buffer — no file on disk needed', async ({ page }) => {
  await page.goto('https://app.example.com/import');

  const csvContent = 'name,email\\nJane,jane@test.com\\nJohn,john@test.com';

  const fileInput = page.getByLabel('Import CSV');
  await fileInput.setInputFiles({
    name: 'users.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csvContent),
  });

  await page.getByRole('button', { name: 'Import' }).click();
  await expect(page.getByText('2 users imported')).toBeVisible();
});

test('upload via hidden input using fileChooser event', async ({ page }) => {
  await page.goto('https://app.example.com/gallery');

  // The "Add Photo" button triggers a hidden <input type="file">
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Add Photo' }).click(),
  ]);

  // Verify fileChooser properties
  expect(fileChooser.isMultiple()).toBe(false);

  // Set the file through the fileChooser object
  await fileChooser.setFiles(path.join(__dirname, 'fixtures', 'photo.jpg'));

  await expect(page.getByAltText('Uploaded photo')).toBeVisible();
});

test('clear selected files', async ({ page }) => {
  await page.goto('https://app.example.com/upload');

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(path.join(__dirname, 'fixtures', 'doc.pdf'));
  await expect(page.getByText('doc.pdf')).toBeVisible();

  // Clear the selection by passing an empty array
  await fileInput.setInputFiles([]);
  await expect(page.getByText('No file selected')).toBeVisible();
});`
        },
        {
          title: "File Download: Capturing and Saving Downloads",
          description: "Download handling patterns including saving, streaming, and download path configuration",
          typescript: `import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('download a file and verify its properties', async ({ page }) => {
  await page.goto('https://app.example.com/reports');

  // Wait for download AND trigger it simultaneously
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download Q4 Report' }).click(),
  ]);

  // Inspect download metadata
  console.log('Suggested filename:', download.suggestedFilename());
  console.log('Download URL:', download.url());

  // Check for download failure
  const failure = await download.failure();
  expect(failure).toBeNull(); // null means success

  // Save to a specific path
  const savePath = path.join(__dirname, 'downloads', download.suggestedFilename());
  await download.saveAs(savePath);

  // Verify the file exists and has content
  expect(fs.existsSync(savePath)).toBe(true);
  const stats = fs.statSync(savePath);
  expect(stats.size).toBeGreaterThan(0);
});

test('read download content as stream', async ({ page }) => {
  await page.goto('https://app.example.com/export');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export as CSV' }).click(),
  ]);

  // Read content directly from the download stream
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];

  await new Promise<void>((resolve, reject) => {
    stream!.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream!.on('end', resolve);
    stream!.on('error', reject);
  });

  const content = Buffer.concat(chunks).toString('utf-8');
  expect(content).toContain('name,email');
  expect(download.suggestedFilename()).toBe('export.csv');
});

test('configure download directory in browser context', async ({ browser }) => {
  // Create a context with a custom download path
  const downloadDir = path.join(__dirname, 'test-downloads');

  const context = await browser.newContext({
    acceptDownloads: true,
  });

  const page = await context.newPage();
  await page.goto('https://app.example.com/files');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download Archive' }).click(),
  ]);

  // Save the file to our custom directory
  const filePath = path.join(downloadDir, download.suggestedFilename());
  await download.saveAs(filePath);

  console.log('File saved to:', filePath);

  await context.close();
});`
        }
      ]
    },

    // ================================================================
    //  SECTION 5 — Drag & Drop, Hover & Complex Mouse Actions
    // ================================================================
    {
      id: "l3-s5",
      title: "Drag & Drop, Hover & Complex Mouse Actions",
      content: `<p>Many modern web applications rely on rich mouse interactions: drag-and-drop interfaces for kanban boards and file managers, hover-triggered tooltips and dropdown menus, and complex interactions that combine mouse movement with keyboard modifiers. Playwright provides both high-level convenience methods and low-level mouse control for these scenarios.</p>

<h4>Drag & Drop with locator.dragTo()</h4>
<p>The simplest way to perform drag-and-drop in Playwright is the <code>locator.dragTo(targetLocator)</code> method. It handles the full sequence: hover over the source, press the mouse button, move to the target, and release. This works for most standard HTML5 drag-and-drop implementations and many JavaScript-based drag libraries.</p>

<h4>Low-Level Mouse Control with page.mouse</h4>
<p>When <code>dragTo()</code> doesn\u2019t work (some custom drag libraries intercept events differently), you can use the low-level <code>page.mouse</code> API for pixel-perfect control:</p>
<ul>
  <li><code>page.mouse.move(x, y)</code> \u2014 Move the mouse to absolute coordinates</li>
  <li><code>page.mouse.down()</code> \u2014 Press the mouse button</li>
  <li><code>page.mouse.up()</code> \u2014 Release the mouse button</li>
  <li><code>page.mouse.click(x, y)</code> \u2014 Click at specific coordinates</li>
  <li><code>page.mouse.dblclick(x, y)</code> \u2014 Double-click at coordinates</li>
  <li><code>page.mouse.wheel(deltaX, deltaY)</code> \u2014 Scroll the mouse wheel</li>
</ul>

<h4>Hover Effects and Tooltips</h4>
<p>Use <code>locator.hover()</code> to trigger CSS <code>:hover</code> states and JavaScript <code>mouseenter</code>/<code>mouseover</code> events. This is essential for testing tooltips, dropdown menus that appear on hover, and visual hover states. After hovering, you can assert that the hover-triggered element becomes visible.</p>

<blockquote>Important: Hover states are transient \u2014 they only persist while the mouse remains over the element. If you need to interact with a hover-revealed element (like a dropdown menu item), chain the hover and click actions without any unrelated mouse movements in between.</blockquote>

<h4>Keyboard Modifiers with Mouse Actions</h4>
<p>Many applications support modifier-key combinations: Ctrl+Click to open in a new tab, Shift+Click for range selection, Alt+Click for special actions. Playwright supports modifiers on click actions through the <code>modifiers</code> option: <code>locator.click({ modifiers: ['Control'] })</code>. Available modifiers are <code>'Alt'</code>, <code>'Control'</code>, <code>'Meta'</code> (Cmd on Mac), and <code>'Shift'</code>.</p>

<h4>Force Clicking and Position Options</h4>
<p>Sometimes you need to click a specific point within an element (e.g., a canvas or map). Use the <code>position</code> option: <code>locator.click({ position: { x: 10, y: 20 } })</code>. The coordinates are relative to the element\u2019s top-left corner. For elements obscured by overlays, use <code>{ force: true }</code> to bypass actionability checks \u2014 but use this sparingly, as it can mask real UI issues.</p>`,

      codeExamples: [
        {
          title: "Drag & Drop and Hover Interactions",
          description: "High-level dragTo(), low-level mouse control, and hover effect testing",
          typescript: `import { test, expect } from '@playwright/test';

test('drag and drop with locator.dragTo()', async ({ page }) => {
  await page.goto('https://app.example.com/kanban');

  // Simple drag from one column to another
  const taskCard = page.getByText('Implement login page');
  const doneColumn = page.locator('[data-column="done"]');

  await taskCard.dragTo(doneColumn);

  // Verify the card moved to the "Done" column
  await expect(
    doneColumn.getByText('Implement login page')
  ).toBeVisible();
});

test('drag and drop with low-level mouse API', async ({ page }) => {
  await page.goto('https://app.example.com/sortable-list');

  // Get bounding boxes for source and target
  const source = page.locator('[data-item="3"]');
  const target = page.locator('[data-item="1"]');

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();

  if (!sourceBox || !targetBox) throw new Error('Elements not found');

  // Manual drag sequence for custom drag libraries
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2
  );
  await page.mouse.down();

  // Move in steps for libraries that track mousemove events
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 10 }  // Smooth movement in 10 incremental steps
  );
  await page.mouse.up();

  // Verify new order
  const items = page.locator('[data-item]');
  await expect(items.first()).toContainText('Item 3');
});

test('hover to reveal tooltips and dropdown menus', async ({ page }) => {
  await page.goto('https://app.example.com/dashboard');

  // Hover to show a tooltip
  await page.getByRole('button', { name: 'Help' }).hover();
  await expect(
    page.getByRole('tooltip', { name: 'Click for help center' })
  ).toBeVisible();

  // Hover to reveal a dropdown menu, then click a menu item
  await page.getByRole('button', { name: 'Account' }).hover();
  const dropdown = page.getByRole('menu');
  await expect(dropdown).toBeVisible();
  await dropdown.getByRole('menuitem', { name: 'Settings' }).click();

  await expect(page).toHaveURL(/.*settings/);
});

test('click with keyboard modifiers', async ({ page }) => {
  await page.goto('https://app.example.com/file-manager');

  // Select first item
  await page.getByText('Document.pdf').click();

  // Ctrl+Click to add to selection (multi-select)
  await page.getByText('Image.png').click({ modifiers: ['Control'] });
  await page.getByText('Notes.txt').click({ modifiers: ['Control'] });

  // Verify 3 items are selected
  await expect(page.locator('.selected')).toHaveCount(3);

  // Shift+Click for range selection
  await page.getByText('File-A.doc').click();
  await page.getByText('File-D.doc').click({ modifiers: ['Shift'] });

  // Right-click for context menu
  await page.getByText('Document.pdf').click({ button: 'right' });
  await expect(page.getByRole('menu')).toBeVisible();

  // Click at specific position within an element
  const canvas = page.locator('#drawing-canvas');
  await canvas.click({ position: { x: 100, y: 50 } });
});`
        }
      ]
    },

    // ================================================================
    //  SECTION 6 — Clipboard, Keyboard & Input Simulation
    // ================================================================
    {
      id: "l3-s6",
      title: "Clipboard, Keyboard & Input Simulation",
      content: `<p>Beyond simple typing and clicking, many web applications rely on keyboard shortcuts, clipboard operations, and special key combinations for power-user workflows. Playwright\u2019s <strong><code>keyboard</code></strong> API provides complete control over keyboard input, from individual keystrokes to complex modifier combinations.</p>

<h4>keyboard.press() vs. keyboard.type()</h4>
<p>These two methods serve different purposes:</p>
<ul>
  <li><strong><code>keyboard.type(text)</code></strong> \u2014 Types text character by character, firing <code>keydown</code>, <code>keypress</code>, and <code>keyup</code> events for each character. Use this for simulating real user typing. Accepts a <code>delay</code> option for realistic typing speed.</li>
  <li><strong><code>keyboard.press(key)</code></strong> \u2014 Presses a single key or key combination. Use this for special keys (<code>Enter</code>, <code>Tab</code>, <code>Escape</code>, <code>ArrowDown</code>) and keyboard shortcuts (<code>Control+C</code>, <code>Meta+A</code>). The key names follow the <a href="https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key">KeyboardEvent.key</a> specification.</li>
</ul>

<h4>Common Key Names</h4>
<ul>
  <li>Navigation: <code>ArrowUp</code>, <code>ArrowDown</code>, <code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>, <code>End</code>, <code>PageUp</code>, <code>PageDown</code></li>
  <li>Editing: <code>Backspace</code>, <code>Delete</code>, <code>Enter</code>, <code>Tab</code>, <code>Escape</code>, <code>Space</code></li>
  <li>Modifiers: <code>Control</code>, <code>Shift</code>, <code>Alt</code>, <code>Meta</code> (Cmd on Mac)</li>
  <li>Function keys: <code>F1</code> through <code>F12</code></li>
</ul>

<h4>Keyboard Shortcuts and Combinations</h4>
<p>Playwright supports shortcut notation with the <code>+</code> separator: <code>keyboard.press('Control+A')</code> selects all text, <code>keyboard.press('Control+C')</code> copies to clipboard, <code>keyboard.press('Control+V')</code> pastes. For multi-modifier combinations, chain them: <code>keyboard.press('Control+Shift+K')</code>. On macOS, use <code>Meta</code> instead of <code>Control</code> for Cmd-based shortcuts.</p>

<blockquote>Pro Tip: When writing cross-platform tests, use <code>Meta</code> for macOS and <code>Control</code> for Windows/Linux. You can detect the platform in your test and use the appropriate modifier, or use Playwright\u2019s <code>keyboard.press('ControlOrMeta+C')</code> shorthand (Playwright 1.29+) which automatically maps to the correct modifier.</blockquote>

<h4>Clipboard Operations</h4>
<p>Playwright can interact with the clipboard in two ways: (1) Using keyboard shortcuts (<code>Ctrl+C</code>, <code>Ctrl+V</code>) which simulate real user clipboard interaction, and (2) Using <code>page.evaluate()</code> with the Clipboard API for programmatic clipboard access. For tests that need to verify clipboard content, grant clipboard permissions in the browser context configuration.</p>

<h4>keyboard.down() and keyboard.up() for Hold Sequences</h4>
<p>For scenarios requiring a key to be held down while performing other actions (e.g., holding Shift while clicking multiple items), use <code>keyboard.down('Shift')</code> and <code>keyboard.up('Shift')</code>. These give you fine-grained control over the key state without releasing it between actions.</p>

<h4>locator.fill() vs. keyboard.type() vs. locator.pressSequentially()</h4>
<p>Understanding when to use each input method is crucial:</p>
<ul>
  <li><code>locator.fill(text)</code> \u2014 Clears the field and sets the value instantly. Does NOT trigger individual keystrokes. Best for most form-filling scenarios.</li>
  <li><code>locator.pressSequentially(text)</code> \u2014 Types character by character, triggering individual key events. Use when the app has keystroke-dependent behavior (autocomplete, live validation, character counting).</li>
  <li><code>keyboard.type(text)</code> \u2014 Same as pressSequentially but operates on whatever element has focus. Use after focusing an element manually.</li>
</ul>`,

      codeExamples: [
        {
          title: "Keyboard Shortcuts and Input Simulation",
          description: "Complete keyboard interaction patterns: shortcuts, special keys, and typing simulation",
          typescript: `import { test, expect } from '@playwright/test';

test('keyboard shortcuts for text editing', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  const editor = page.getByRole('textbox', { name: 'Document' });
  await editor.click();

  // Type text character by character (triggers key events)
  await page.keyboard.type('Hello World', { delay: 50 });

  // Select all text with Ctrl+A
  await page.keyboard.press('Control+A');

  // Copy to clipboard
  await page.keyboard.press('Control+C');

  // Move to end and paste
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Control+V');

  // Verify duplicated text
  await expect(editor).toHaveValue('Hello World\\nHello World');

  // Undo the paste with Ctrl+Z
  await page.keyboard.press('Control+Z');
  await expect(editor).toHaveValue('Hello World');
});

test('special keys and navigation', async ({ page }) => {
  await page.goto('https://app.example.com/form');

  // Tab between form fields
  await page.getByLabel('First Name').fill('Jane');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Doe'); // Types into the focused field (Last Name)

  // Press Enter to submit
  await page.keyboard.press('Enter');

  // Escape to close a modal
  await page.getByRole('button', { name: 'Open Modal' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();

  // Arrow keys for dropdown navigation
  await page.getByRole('combobox', { name: 'Country' }).click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter'); // Select the highlighted option
});

test('fill() vs pressSequentially() for autocomplete', async ({ page }) => {
  await page.goto('https://app.example.com/search');

  const searchBox = page.getByRole('searchbox');

  // pressSequentially triggers key events — needed for autocomplete
  await searchBox.pressSequentially('play', { delay: 100 });

  // Wait for autocomplete suggestions
  await expect(page.getByRole('listbox')).toBeVisible();
  await expect(page.getByRole('option', { name: 'Playwright' })).toBeVisible();

  // Select the suggestion
  await page.getByRole('option', { name: 'Playwright' }).click();
  await expect(searchBox).toHaveValue('Playwright');
});

test('hold modifier keys during multi-step actions', async ({ page }) => {
  await page.goto('https://app.example.com/spreadsheet');

  // Click cell A1
  await page.locator('[data-cell="A1"]').click();

  // Hold Shift and click A5 for range selection
  await page.keyboard.down('Shift');
  await page.locator('[data-cell="A5"]').click();
  await page.keyboard.up('Shift');

  // Verify range is selected
  await expect(page.locator('.cell-selected')).toHaveCount(5);

  // Delete selected content
  await page.keyboard.press('Delete');
});`
        },
        {
          title: "Clipboard API and Cross-Platform Keyboard Handling",
          description: "Programmatic clipboard access, permission granting, and platform-aware shortcuts",
          typescript: `import { test, expect } from '@playwright/test';

test('clipboard operations with permission', async ({ browser }) => {
  // Grant clipboard permissions in the context
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  await page.goto('https://app.example.com/clipboard-demo');

  // Write to clipboard programmatically
  await page.evaluate(() => navigator.clipboard.writeText('Copied via API'));

  // Paste using keyboard shortcut
  const input = page.getByRole('textbox', { name: 'Paste Here' });
  await input.click();
  await page.keyboard.press('Control+V');

  await expect(input).toHaveValue('Copied via API');

  // Read clipboard content programmatically
  const clipboardText = await page.evaluate(
    () => navigator.clipboard.readText()
  );
  expect(clipboardText).toBe('Copied via API');

  await context.close();
});

test('platform-aware keyboard shortcuts', async ({ page }) => {
  await page.goto('https://app.example.com/editor');

  const editor = page.getByRole('textbox');
  await editor.fill('Select me');

  // ControlOrMeta maps to Cmd on Mac, Ctrl on Windows/Linux
  await page.keyboard.press('ControlOrMeta+A'); // Select all
  await page.keyboard.press('ControlOrMeta+C'); // Copy

  // Navigate to a new field and paste
  await page.getByRole('textbox', { name: 'Output' }).click();
  await page.keyboard.press('ControlOrMeta+V'); // Paste

  await expect(
    page.getByRole('textbox', { name: 'Output' })
  ).toHaveValue('Select me');
});

test('function keys and app-specific shortcuts', async ({ page }) => {
  await page.goto('https://app.example.com/ide');

  // F2 to rename
  await page.getByText('myFile.ts').click();
  await page.keyboard.press('F2');
  await page.keyboard.type('renamedFile.ts');
  await page.keyboard.press('Enter');

  // Ctrl+Shift+P for command palette
  await page.keyboard.press('Control+Shift+P');
  await expect(page.getByPlaceholder('Type a command')).toBeVisible();
  await page.keyboard.type('Format Document');
  await page.keyboard.press('Enter');

  // Ctrl+/ for comment toggle
  await page.locator('.code-line').first().click();
  await page.keyboard.press('Control+/');

  // F5 to run
  await page.keyboard.press('F5');
  await expect(page.getByText('Running...')).toBeVisible();
});`
        }
      ]
    }
  ],

  // ================================================================
  //  MEMORY HOOK
  // ================================================================
  memoryHook: {
    emoji: "\u{1F3AA}",
    title: "The Circus Ringmaster Analogy",
    analogy: "Think of Playwright as a circus ringmaster controlling multiple acts simultaneously. iFrames are stages within stages \u2014 a small performance platform inside the main arena. Multi-tab handling is like managing three rings at once, each with its own performers, and the ringmaster (your test) can direct any ring at any time without leaving the arena. Native dialogs are hecklers from the audience \u2014 you must acknowledge them (accept/dismiss) before the show can continue. File uploads are props being handed to performers on stage, while downloads are souvenirs tossed to the audience. Drag & drop is the acrobat passing from one trapeze to another \u2014 sometimes the high-level swing works, sometimes you need pixel-perfect manual guidance. And keyboard simulation is the orchestra \u2014 individual key presses are single notes, shortcuts are chords, and pressSequentially is playing a melody note by note.",
    explanation: "Use this in interviews: 'Complex interactions in Playwright follow the ringmaster pattern \u2014 I never lose control of the main stage when working with sub-stages (iframes), parallel acts (tabs), audience interruptions (dialogs), or coordinated performances (mouse + keyboard). Each API gives me the right level of control for the scenario.'"
  },

  // ================================================================
  //  INTERVIEW QUESTIONS (18 total: 6 basic, 6 intermediate, 6 advanced)
  // ================================================================
  interviewQuestions: [

    // ---- BASIC (6) ----
    {
      id: "l3-q1",
      question: "How do you interact with elements inside an iframe in Playwright?",
      answer: `<p>Use <code>page.frameLocator(selector)</code> which returns a <code>FrameLocator</code> object. Chain any standard locator method after it to interact with elements inside the frame. Unlike other tools, Playwright does <strong>not</strong> require you to "switch" into a frame and "switch back" \u2014 each <code>frameLocator()</code> is a scoped reference that you can use alongside main-page locators freely.</p>
<pre><code class="language-typescript">// Target an element inside an iframe
const frame = page.frameLocator('#payment-iframe');
await frame.getByLabel('Card Number').fill('4242424242424242');
await frame.getByRole('button', { name: 'Pay' }).click();

// Main page is still directly accessible \u2014 no switching!
await expect(page.getByText('Order Confirmed')).toBeVisible();</code></pre>`,
      difficulty: "basic"
    },
    {
      id: "l3-q2",
      question: "How does Playwright handle native browser dialogs like alert(), confirm(), and prompt()?",
      answer: `<p>Playwright uses the <code>page.on('dialog', handler)</code> event listener to intercept native dialogs. The handler receives a <code>Dialog</code> object with methods like <code>dialog.type()</code>, <code>dialog.message()</code>, <code>dialog.accept()</code>, and <code>dialog.dismiss()</code>. <strong>Crucially</strong>, you must set up the handler BEFORE triggering the dialog. If no handler is registered, Playwright automatically dismisses all dialogs (alert is acknowledged, confirm returns false, prompt returns null).</p>
<pre><code class="language-typescript">page.once('dialog', async (dialog) =&gt; {
  expect(dialog.type()).toBe('confirm');
  expect(dialog.message()).toBe('Delete this item?');
  await dialog.accept(); // Click OK
});
await page.getByRole('button', { name: 'Delete' }).click();</code></pre>`,
      difficulty: "basic"
    },
    {
      id: "l3-q3",
      question: "How do you upload a file in Playwright?",
      answer: `<p>The primary method is <code>locator.setInputFiles()</code> on an <code>&lt;input type="file"&gt;</code> element. You can pass a single file path, an array of paths for multi-file upload, or an empty array to clear the selection. For hidden file inputs triggered by custom buttons, use <code>page.waitForEvent('filechooser')</code> to intercept the file chooser dialog.</p>
<pre><code class="language-typescript">// Direct file input
await page.getByLabel('Upload').setInputFiles('report.pdf');

// Hidden input via fileChooser event
const [chooser] = await Promise.all([
  page.waitForEvent('filechooser'),
  page.getByRole('button', { name: 'Upload' }).click(),
]);
await chooser.setFiles(['file1.pdf', 'file2.pdf']);</code></pre>`,
      difficulty: "basic"
    },
    {
      id: "l3-q4",
      question: "What is the difference between keyboard.type() and keyboard.press() in Playwright?",
      answer: `<p><code>keyboard.type(text)</code> types an entire string character by character, firing <code>keydown</code>, <code>keypress</code>, and <code>keyup</code> events for each character. It is used for simulating real user typing. <code>keyboard.press(key)</code> presses a single key or key combination (e.g., <code>'Enter'</code>, <code>'Control+A'</code>). It is used for special keys, navigation keys, and keyboard shortcuts. Think of <code>type()</code> as "typing a sentence" and <code>press()</code> as "pressing a button on the keyboard."</p>
<pre><code class="language-typescript">// type() for text input
await page.keyboard.type('Hello World', { delay: 50 });

// press() for shortcuts and special keys
await page.keyboard.press('Control+A');  // Select all
await page.keyboard.press('Enter');       // Submit</code></pre>`,
      difficulty: "basic"
    },
    {
      id: "l3-q5",
      question: "How do you handle a new tab opened by clicking a link in Playwright?",
      answer: `<p>Use <code>context.waitForEvent('page')</code> or <code>page.waitForEvent('popup')</code> combined with the click action in a <code>Promise.all()</code> pattern. The listener must be set up <strong>simultaneously</strong> with the click to ensure you capture the new page event. Once captured, the new page is a regular <code>Page</code> object you can interact with directly.</p>
<pre><code class="language-typescript">const [newPage] = await Promise.all([
  context.waitForEvent('page'),
  page.getByRole('link', { name: 'Open Docs' }).click(),
]);
await newPage.waitForLoadState();
await expect(newPage).toHaveURL(/.*docs/);</code></pre>`,
      difficulty: "basic"
    },
    {
      id: "l3-q6",
      question: "How do you perform drag and drop in Playwright?",
      answer: `<p>The simplest approach is <code>locator.dragTo(targetLocator)</code>, which handles the complete drag sequence (hover, mouse down, move, mouse up). For custom drag-and-drop implementations that don\u2019t work with <code>dragTo()</code>, use the low-level <code>page.mouse</code> API with <code>mouse.move()</code>, <code>mouse.down()</code>, and <code>mouse.up()</code> to manually control each step of the drag operation.</p>
<pre><code class="language-typescript">// High-level API
await page.getByText('Task A').dragTo(page.locator('#done-column'));

// Low-level API for custom drag libraries
await page.mouse.move(100, 200);
await page.mouse.down();
await page.mouse.move(300, 400, { steps: 10 });
await page.mouse.up();</code></pre>`,
      difficulty: "basic"
    },

    // ---- INTERMEDIATE (6) ----
    {
      id: "l3-q7",
      question: "What is the difference between frameLocator() and frame() in Playwright? When would you use each?",
      answer: `<p><code>page.frameLocator(selector)</code> returns a <code>FrameLocator</code> object optimized for element interaction \u2014 it integrates with the locator API and auto-waiting. It is the <strong>recommended</strong> approach for interacting with iframe content. <code>page.frame({ name })</code> or <code>page.frame({ url })</code> returns a <code>Frame</code> object (like a mini-page) that provides frame-level APIs like <code>frame.goto()</code>, <code>frame.evaluate()</code>, and <code>frame.url()</code>. Use <code>frame()</code> when you need these advanced frame operations; use <code>frameLocator()</code> for standard element interaction. Note that <code>frame()</code> does not auto-wait for the frame to appear.</p>`,
      difficulty: "intermediate"
    },
    {
      id: "l3-q8",
      question: "How do you handle file downloads in Playwright? How do you verify the downloaded file?",
      answer: `<p>Use <code>page.waitForEvent('download')</code> with <code>Promise.all()</code> to capture the download event when a download is triggered. The returned <code>Download</code> object provides <code>suggestedFilename()</code>, <code>saveAs(path)</code>, <code>path()</code> (temp file path), <code>url()</code>, <code>failure()</code>, and <code>createReadStream()</code>. To verify a download, save it and check its contents or properties.</p>
<pre><code class="language-typescript">const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('link', { name: 'Export CSV' }).click(),
]);
expect(download.suggestedFilename()).toBe('report.csv');
await download.saveAs('./downloads/report.csv');
expect(await download.failure()).toBeNull();</code></pre>`,
      difficulty: "intermediate"
    },
    {
      id: "l3-q9",
      question: "What is the difference between fill(), pressSequentially(), and keyboard.type() in Playwright? When would you use each?",
      answer: `<p><strong><code>fill()</code></strong> clears the field and sets the value instantly without triggering individual key events \u2014 use it for most form-filling. <strong><code>pressSequentially()</code></strong> (formerly <code>type()</code> on locators) types character by character, triggering individual <code>keydown</code>/<code>keyup</code> events \u2014 use it for autocomplete, live validation, or character counting that depends on keystroke events. <strong><code>keyboard.type()</code></strong> is similar to <code>pressSequentially()</code> but operates on whatever element currently has focus rather than targeting a specific locator. Use it after manually focusing an element or for typing into non-standard inputs.</p>
<pre><code class="language-typescript">// fill() \u2014 instant, no key events
await page.getByLabel('Email').fill('user@test.com');

// pressSequentially() \u2014 triggers autocomplete
await searchBox.pressSequentially('play', { delay: 100 });

// keyboard.type() \u2014 on focused element
await editor.click();
await page.keyboard.type('Hello');</code></pre>`,
      difficulty: "intermediate"
    },
    {
      id: "l3-q10",
      question: "How do you handle the beforeunload dialog in Playwright?",
      answer: `<p>The <code>beforeunload</code> dialog is triggered when navigating away from a page with unsaved changes. Handle it with <code>page.on('dialog')</code> and check <code>dialog.type() === 'beforeunload'</code>. Call <code>dialog.accept()</code> to allow navigation away, or <code>dialog.dismiss()</code> to stay on the page. Unlike alert/confirm/prompt, the message text of beforeunload dialogs is not reliably readable across browsers due to security restrictions.</p>
<pre><code class="language-typescript">page.on('dialog', async (dialog) =&gt; {
  if (dialog.type() === 'beforeunload') {
    await dialog.accept(); // Leave the page
  }
});
// Trigger navigation that causes beforeunload
await page.goto('https://other-site.com');</code></pre>`,
      difficulty: "intermediate"
    },
    {
      id: "l3-q11",
      question: "How do you upload a file from a buffer (without a file on disk) in Playwright?",
      answer: `<p>Pass an object with <code>name</code>, <code>mimeType</code>, and <code>buffer</code> properties to <code>setInputFiles()</code>. The <code>buffer</code> is created using <code>Buffer.from()</code> with the file content. This is ideal for CI environments and dynamically generated test data where you don\u2019t want to manage fixture files on disk.</p>
<pre><code class="language-typescript">await page.getByLabel('Import').setInputFiles({
  name: 'test-data.csv',
  mimeType: 'text/csv',
  buffer: Buffer.from('name,email\\nJane,jane@test.com'),
});</code></pre>`,
      difficulty: "intermediate"
    },
    {
      id: "l3-q12",
      question: "How do you perform hover actions in Playwright, and what challenges do hover-triggered elements present?",
      answer: `<p>Use <code>locator.hover()</code> to trigger CSS <code>:hover</code> states and JavaScript mouseover events. The main challenge is that hover states are <strong>transient</strong> \u2014 they only persist while the mouse remains over the element. If you need to interact with a hover-revealed element (like a dropdown menu item), you must click it before moving the mouse elsewhere. Another challenge is that hover doesn\u2019t exist on touch devices, so hover-dependent tests won\u2019t work in mobile emulation mode.</p>
<pre><code class="language-typescript">// Hover to reveal dropdown, then click menu item
await page.getByRole('button', { name: 'Menu' }).hover();
await expect(page.getByRole('menu')).toBeVisible();
await page.getByRole('menuitem', { name: 'Settings' }).click();</code></pre>`,
      difficulty: "intermediate"
    },

    // ---- ADVANCED (6) ----
    {
      id: "l3-q13",
      question: "How would you handle nested iframes that are three levels deep, where the middle iframe loads dynamically?",
      answer: `<p>Chain three <code>frameLocator()</code> calls. Since <code>frameLocator()</code> participates in Playwright\u2019s auto-waiting, it will automatically wait for each iframe to appear in the DOM before attempting to locate children. For dynamically loaded middle frames, the auto-retry mechanism will keep trying until the frame appears or the timeout expires. If additional waiting is needed, you can add an explicit wait for the frame element before chaining.</p>
<pre><code class="language-typescript">// Three levels deep \u2014 auto-waits for each frame
const deepElement = page
  .frameLocator('#level-1')
  .frameLocator('#level-2')  // Waits for dynamic load
  .frameLocator('#level-3')
  .getByRole('button', { name: 'Submit' });
await deepElement.click();</code></pre>`,
      difficulty: "advanced"
    },
    {
      id: "l3-q14",
      question: "How would you implement a test for a drag-and-drop file upload zone (not an input element) that accepts dropped files?",
      answer: `<p>Drag-and-drop file upload zones typically listen for <code>drop</code> and <code>dragover</code> events. Since there\u2019s no <code>&lt;input type="file"&gt;</code>, you can\u2019t use <code>setInputFiles()</code>. Instead, use <code>page.dispatchEvent()</code> or <code>page.evaluate()</code> to programmatically construct a <code>DataTransfer</code> object with the file data and dispatch a synthetic <code>drop</code> event on the drop zone element. You build the <code>File</code> object in the browser context using <code>evaluate()</code>.</p>
<pre><code class="language-typescript">const dropZone = page.locator('.drop-zone');
await dropZone.evaluate(async (el) =&gt; {
  const dt = new DataTransfer();
  const file = new File(['file content'], 'test.txt', { type: 'text/plain' });
  dt.items.add(file);
  el.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }));
});</code></pre>`,
      difficulty: "advanced"
    },
    {
      id: "l3-q15",
      question: "How do you handle OAuth login flows that open a popup window and redirect back to the main application?",
      answer: `<p>Use the <code>page.waitForEvent('popup')</code> pattern to capture the OAuth popup. Interact with the popup\u2019s Page object to fill in credentials and complete authentication. After the OAuth provider redirects and the popup closes, control returns to the original page which now has the authenticated session. For complex flows, monitor the popup\u2019s URL changes with <code>popup.waitForURL()</code> to track the redirect chain.</p>
<pre><code class="language-typescript">const [popup] = await Promise.all([
  page.waitForEvent('popup'),
  page.getByRole('button', { name: 'Login with Google' }).click(),
]);
await popup.getByLabel('Email').fill('user@gmail.com');
await popup.getByRole('button', { name: 'Next' }).click();
await popup.getByLabel('Password').fill('password');
await popup.getByRole('button', { name: 'Sign in' }).click();
// Popup closes after OAuth redirect
await expect(page.getByText('Welcome, User')).toBeVisible();</code></pre>`,
      difficulty: "advanced"
    },
    {
      id: "l3-q16",
      question: "How would you test clipboard functionality across different operating systems in a CI pipeline?",
      answer: `<p>Grant clipboard permissions via <code>browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })</code>. For keyboard shortcuts, use <code>ControlOrMeta</code> (Playwright 1.29+) which automatically maps to Cmd on Mac and Ctrl on Windows/Linux. For programmatic clipboard access, use <code>page.evaluate(() =&gt; navigator.clipboard.writeText(...))</code> and <code>readText()</code>. In headless CI, clipboard permissions must be explicitly granted since there\u2019s no system clipboard \u2014 Playwright provides its own in-context clipboard. Test both keyboard-based and API-based clipboard operations for comprehensive coverage.</p>`,
      difficulty: "advanced"
    },
    {
      id: "l3-q17",
      question: "Design a robust test for a complex multi-step workflow: filling a form, handling a confirmation dialog, downloading a PDF, and verifying the download \u2014 all in one test.",
      answer: `<p>Structure the test as a sequential flow using Playwright\u2019s event-driven APIs. Set up the dialog handler before the form submission, then use <code>Promise.all()</code> to capture the download event. This approach avoids race conditions by ensuring all listeners are active before triggering actions.</p>
<pre><code class="language-typescript">// 1. Fill the form
await page.getByLabel('Report Name').fill('Q4 Summary');
// 2. Handle confirmation dialog
page.once('dialog', (d) =&gt; d.accept());
// 3. Submit and capture download simultaneously
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'Generate PDF' }).click(),
]);
// 4. Verify download
expect(download.suggestedFilename()).toMatch(/\\.pdf$/);
await download.saveAs('./output/report.pdf');</code></pre>`,
      difficulty: "advanced"
    },
    {
      id: "l3-q18",
      question: "What are the key differences in how Playwright handles iframes compared to other automation tools? What makes frameLocator() superior?",
      answer: `<p>The key differences are: (1) <strong>No global state switching</strong> \u2014 other tools require switching the driver\u2019s focus to a frame and then switching back to the main page. Playwright\u2019s <code>frameLocator()</code> is a scoped reference, so you can interact with multiple frames and the main page freely without any switching overhead. (2) <strong>Auto-waiting</strong> \u2014 <code>frameLocator()</code> participates in Playwright\u2019s auto-wait and retry mechanism. If the iframe hasn\u2019t loaded yet, Playwright waits automatically. Other tools throw immediate errors if the frame isn\u2019t present. (3) <strong>Locator API integration</strong> \u2014 all locator methods (<code>getByRole()</code>, <code>filter()</code>, <code>nth()</code>) work seamlessly after <code>frameLocator()</code>. (4) <strong>Chainable nesting</strong> \u2014 nested iframes are handled by chaining <code>frameLocator()</code> calls, which is far cleaner than the nested switch/switchBack pattern required by other tools.</p>`,
      difficulty: "advanced"
    }
  ]
};
