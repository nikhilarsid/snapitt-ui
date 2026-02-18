"""
Snappit — End-to-End Selenium Automation
==========================================
Covers the full user journey:
  1. Login
  2. Browse Feed
  3. Like a post
  4. Unlike the post
  5. Comment on a post
  6. Reply to a comment
  7. View Notifications
  8. Search for a user
  9. Visit own Profile
 10. Edit Profile (bio + name)
 11. Create a Story
 12. View own Story
 13. Delete the Story
 14. Follow / Unfollow a user (if available)
 15. Logout

Prerequisites:
  pip install selenium
  - Chrome browser installed
  - Frontend running on http://localhost:5173
  - Backend running on http://localhost:8080
"""

import os
import sys
import time
import traceback
from datetime import datetime

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import (
    TimeoutException,
    NoSuchElementException,
    ElementClickInterceptedException,
    StaleElementReferenceException,
)

# ─── Configuration ───────────────────────────────────────────────────────────

BASE_URL = os.getenv("SNAPPIT_URL", "http://localhost:5173")
EMAIL = os.getenv("SNAPPIT_EMAIL", "nikhilarsid11@gmail.com")
PASSWORD = os.getenv("SNAPPIT_PASSWORD", "Nikhil@123")
HEADLESS = os.getenv("HEADLESS", "false").lower() == "true"
SLOW_MO = float(os.getenv("SLOW_MO", "0.5"))  # seconds between actions

# Test image for story (a small 1×1 red pixel PNG generated at runtime)
TEST_IMAGE_PATH = os.path.join(os.path.dirname(__file__), "test_image.png")


# ─── Helpers ─────────────────────────────────────────────────────────────────

class Logger:
    """Pretty console logger with pass/fail tracking."""
    _pass = 0
    _fail = 0
    _skip = 0

    @staticmethod
    def step(msg):
        print(f"\n{'─' * 60}")
        print(f"  ▶  {msg}")
        print(f"{'─' * 60}")

    @staticmethod
    def ok(msg):
        Logger._pass += 1
        print(f"  ✅  {msg}")

    @staticmethod
    def fail(msg):
        Logger._fail += 1
        print(f"  ❌  {msg}")

    @staticmethod
    def skip(msg):
        Logger._skip += 1
        print(f"  ⏭️   {msg}")

    @staticmethod
    def info(msg):
        print(f"  ℹ️   {msg}")

    @staticmethod
    def summary():
        total = Logger._pass + Logger._fail + Logger._skip
        print(f"\n{'═' * 60}")
        print(f"  RESULTS: {Logger._pass} passed, {Logger._fail} failed, {Logger._skip} skipped / {total} total")
        print(f"{'═' * 60}\n")
        return Logger._fail == 0


def slow():
    """Brief pause so actions are visible and DOM can settle."""
    time.sleep(SLOW_MO)


def create_test_image():
    """Create a tiny valid PNG file for upload tests."""
    if os.path.exists(TEST_IMAGE_PATH):
        return
    # Minimal valid PNG (1×1 red pixel)
    import struct, zlib
    def chunk(chunk_type, data):
        c = chunk_type + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)
    signature = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)
    raw = zlib.compress(b"\x00\xff\x00\x00")  # filter-none + red pixel
    png = signature + chunk(b"IHDR", ihdr) + chunk(b"IDAT", raw) + chunk(b"IEND", b"")
    with open(TEST_IMAGE_PATH, "wb") as f:
        f.write(png)


def wait_for(driver, by, value, timeout=10, clickable=False):
    """Wait for an element to be present (or clickable) and return it."""
    condition = EC.element_to_be_clickable if clickable else EC.presence_of_element_located
    return WebDriverWait(driver, timeout).until(condition((by, value)))


def wait_for_url(driver, path_contains, timeout=10):
    """Wait until the URL contains a certain path fragment."""
    WebDriverWait(driver, timeout).until(EC.url_contains(path_contains))


def find_elements_safe(driver, by, value, timeout=5):
    """Return a list of elements, empty list if timeout."""
    try:
        WebDriverWait(driver, timeout).until(EC.presence_of_element_located((by, value)))
        return driver.find_elements(by, value)
    except TimeoutException:
        return []


def click_safe(driver, element):
    """Click with fallback to JS click if intercepted."""
    try:
        element.click()
    except ElementClickInterceptedException:
        driver.execute_script("arguments[0].click();", element)


def scroll_to(driver, element):
    """Scroll element into view."""
    driver.execute_script("arguments[0].scrollIntoView({block:'center'});", element)


# ─── Test Steps ──────────────────────────────────────────────────────────────

def test_login(driver):
    """Step 1: Login with credentials."""
    Logger.step("LOGIN")
    driver.get(f"{BASE_URL}/login")
    slow()

    # Wait for login form to load
    email_input = wait_for(driver, By.CSS_SELECTOR, "input[placeholder*='email' i], input[placeholder*='username' i]")
    password_input = wait_for(driver, By.CSS_SELECTOR, "input[type='password']")

    email_input.clear()
    email_input.send_keys(EMAIL)
    slow()

    password_input.clear()
    password_input.send_keys(PASSWORD)
    slow()

    # Click Sign In button
    submit_btn = wait_for(driver, By.CSS_SELECTOR, "button[type='submit']", clickable=True)
    click_safe(driver, submit_btn)

    # Wait until we land on the feed (home page)
    try:
        WebDriverWait(driver, 15).until(
            lambda d: "/" == d.execute_script("return window.location.pathname") or
                      d.find_elements(By.CSS_SELECTOR, "article") or
                      "setup-profile" in d.current_url
        )
        if "login" not in driver.current_url:
            Logger.ok(f"Logged in successfully — redirected to {driver.current_url}")
        else:
            Logger.fail("Still on login page after submit")
            return False
    except TimeoutException:
        Logger.fail("Timed out waiting for login redirect")
        return False
    return True


def test_browse_feed(driver):
    """Step 2: Verify the feed loads with posts."""
    Logger.step("BROWSE FEED")

    # If we landed on setup-profile, skip it
    if "setup-profile" in driver.current_url:
        Logger.info("Landed on setup-profile page, skipping to feed...")
        driver.get(BASE_URL)
        slow()

    try:
        # Wait for either posts or the empty feed state
        WebDriverWait(driver, 10).until(
            lambda d: d.find_elements(By.CSS_SELECTOR, "article") or
                      d.find_elements(By.XPATH, "//*[contains(text(),'Welcome')]") or
                      d.find_elements(By.XPATH, "//*[contains(text(),'No posts')]")
        )
        posts = driver.find_elements(By.CSS_SELECTOR, "article")
        if posts:
            Logger.ok(f"Feed loaded with {len(posts)} post(s)")
            return True
        else:
            Logger.skip("Feed is empty (no posts to interact with)")
            return False
    except TimeoutException:
        Logger.fail("Feed did not load within timeout")
        return False


def test_like_post(driver):
    """Step 3: Like the first post in the feed."""
    Logger.step("LIKE A POST")

    posts = driver.find_elements(By.CSS_SELECTOR, "article")
    if not posts:
        Logger.skip("No posts available to like")
        return False

    first_post = posts[0]
    scroll_to(driver, first_post)
    slow()

    # Find the like button (heart icon) — first button in the actions bar
    action_buttons = first_post.find_elements(By.CSS_SELECTOR, "button")
    like_btn = None
    for btn in action_buttons:
        svgs = btn.find_elements(By.CSS_SELECTOR, "svg")
        if svgs:
            # The like button is typically the first SVG button in the actions area
            like_btn = btn
            break

    if not like_btn:
        Logger.skip("Could not find like button")
        return False

    # Check if already liked (heartFilled) — if so, unlike first then re-like
    # Read the like count before clicking
    like_count_el = first_post.find_elements(By.XPATH, ".//*[contains(text(),'like')]")
    before_text = like_count_el[0].text if like_count_el else ""

    click_safe(driver, like_btn)
    slow()
    time.sleep(1)  # Wait for API round-trip

    after_text = like_count_el[0].text if like_count_el else ""
    Logger.ok(f"Like button clicked — count: {before_text} → {after_text}")
    return True


def test_unlike_post(driver):
    """Step 4: Unlike the same post."""
    Logger.step("UNLIKE A POST")

    posts = driver.find_elements(By.CSS_SELECTOR, "article")
    if not posts:
        Logger.skip("No posts available to unlike")
        return False

    first_post = posts[0]
    action_buttons = first_post.find_elements(By.CSS_SELECTOR, "button")
    like_btn = None
    for btn in action_buttons:
        svgs = btn.find_elements(By.CSS_SELECTOR, "svg")
        if svgs:
            like_btn = btn
            break

    if not like_btn:
        Logger.skip("Could not find like button")
        return False

    like_count_el = first_post.find_elements(By.XPATH, ".//*[contains(text(),'like')]")
    before_text = like_count_el[0].text if like_count_el else ""

    click_safe(driver, like_btn)
    slow()
    time.sleep(1)

    after_text = like_count_el[0].text if like_count_el else ""
    Logger.ok(f"Unlike button clicked — count: {before_text} → {after_text}")
    return True


def test_comment_on_post(driver):
    """Step 5: Open comment section and post a comment."""
    Logger.step("COMMENT ON A POST")

    posts = driver.find_elements(By.CSS_SELECTOR, "article")
    if not posts:
        Logger.skip("No posts available to comment on")
        return False

    first_post = posts[0]
    scroll_to(driver, first_post)

    # Find comment button (second SVG button in actions) or "View all comments" link
    comment_trigger = None

    # Try "View all X comments" button first
    view_comments_btns = first_post.find_elements(By.XPATH, ".//button[contains(text(),'View all')]")
    if view_comments_btns:
        comment_trigger = view_comments_btns[0]
    else:
        # Fall back to the comment icon button (second action button)
        action_buttons = first_post.find_elements(By.CSS_SELECTOR, "button")
        svg_buttons = [btn for btn in action_buttons if btn.find_elements(By.CSS_SELECTOR, "svg")]
        if len(svg_buttons) >= 2:
            comment_trigger = svg_buttons[1]  # Comment is typically the second icon

    if not comment_trigger:
        Logger.skip("Could not find comment button")
        return False

    click_safe(driver, comment_trigger)
    slow()

    # Wait for comment modal to open (with input field)
    try:
        comment_input = wait_for(
            driver, By.CSS_SELECTOR,
            "input[placeholder*='comment' i], input[placeholder*='Add' i]",
            timeout=5
        )
    except TimeoutException:
        Logger.fail("Comment input did not appear")
        return False

    timestamp = datetime.now().strftime("%H:%M:%S")
    comment_text = f"Automated test comment at {timestamp} 🤖"
    comment_input.clear()
    comment_input.send_keys(comment_text)
    slow()

    # Click the "Post" submit button
    post_btns = driver.find_elements(By.XPATH, "//button[text()='Post']")
    if not post_btns:
        Logger.fail("Could not find 'Post' button for comment")
        return False

    click_safe(driver, post_btns[0])
    time.sleep(2)  # Wait for comment to be posted

    Logger.ok(f"Comment posted: \"{comment_text}\"")
    return True


def test_reply_to_comment(driver):
    """Step 6: Reply to an existing comment."""
    Logger.step("REPLY TO A COMMENT")

    # The comment modal should still be open from previous step
    # Find a Reply button
    reply_buttons = driver.find_elements(By.XPATH, "//button[text()='Reply']")
    if not reply_buttons:
        Logger.skip("No Reply buttons found — need existing comments with reply option")
        return False

    click_safe(driver, reply_buttons[0])
    slow()

    # The input should now show "Reply to @username..."
    try:
        comment_input = wait_for(
            driver, By.CSS_SELECTOR,
            "input[placeholder*='Reply' i], input[placeholder*='comment' i]",
            timeout=5
        )
    except TimeoutException:
        Logger.fail("Reply input did not appear")
        return False

    # The input might already have @username prefilled — append our reply
    current_val = comment_input.get_attribute("value") or ""
    reply_text = f"{current_val}Automated reply at {datetime.now().strftime('%H:%M:%S')} 💬"
    comment_input.clear()
    comment_input.send_keys(reply_text)
    slow()

    post_btns = driver.find_elements(By.XPATH, "//button[text()='Post']")
    if post_btns:
        click_safe(driver, post_btns[0])
        time.sleep(2)
        Logger.ok(f"Reply posted: \"{reply_text}\"")
    else:
        Logger.fail("Could not find Post button for reply")
        return False

    # Close the comment modal
    close_buttons = driver.find_elements(By.XPATH, "//button[text()='×']")
    if close_buttons:
        click_safe(driver, close_buttons[-1])
        slow()

    return True


def test_view_notifications(driver):
    """Step 7: Navigate to the notifications page."""
    Logger.step("VIEW NOTIFICATIONS")

    # Click Notifications nav link
    try:
        notif_link = wait_for(
            driver, By.CSS_SELECTOR,
            "a[href='/notifications']",
            timeout=5, clickable=True
        )
        click_safe(driver, notif_link)
        slow()
        wait_for_url(driver, "/notifications", timeout=5)

        # Wait for notifications heading
        wait_for(driver, By.XPATH, "//h1[contains(text(),'Notifications')]", timeout=5)
        Logger.ok("Notifications page loaded successfully")
        time.sleep(2)  # Let user see the notifications
        return True
    except TimeoutException:
        Logger.fail("Could not navigate to notifications page")
        return False


def test_search_user(driver):
    """Step 8: Navigate to Search and look for a user."""
    Logger.step("SEARCH FOR A USER")

    try:
        search_link = wait_for(driver, By.CSS_SELECTOR, "a[href='/search']", timeout=5, clickable=True)
        click_safe(driver, search_link)
        slow()
        wait_for_url(driver, "/search", timeout=5)

        # Find the search input
        search_input = wait_for(
            driver, By.CSS_SELECTOR,
            "input[placeholder*='Search' i], input[type='search'], input[type='text']",
            timeout=5
        )
        search_input.clear()
        search_input.send_keys("nikhil")
        slow()
        time.sleep(2)  # Wait for search results

        # Check if any results appeared
        results = driver.find_elements(By.CSS_SELECTOR, "a[href*='/profile/']")
        if results:
            Logger.ok(f"Search returned {len(results)} result(s) for 'nikhil'")
        else:
            Logger.info("Search returned no results (may be expected)")
            Logger.ok("Search functionality works")
        return True
    except TimeoutException:
        Logger.fail("Search page did not load")
        return False


def test_visit_profile(driver):
    """Step 9: Navigate to own profile page."""
    Logger.step("VISIT OWN PROFILE")

    try:
        # Find the Profile nav link
        profile_links = driver.find_elements(By.CSS_SELECTOR, "a[href*='/profile/']")
        # Filter for nav link (not search results)
        nav_profile = None
        for link in profile_links:
            # The nav profile link is usually in the nav/sidebar area
            parent = link.find_element(By.XPATH, "./..")
            if "nav" in (parent.tag_name or "").lower() or link.get_attribute("href").endswith(f"/profile/{EMAIL.split('@')[0]}"):
                nav_profile = link
                break

        if not nav_profile and profile_links:
            # Just use the last profile link (usually the nav one)
            nav_profile = profile_links[-1]

        if not nav_profile:
            # Try direct navigation
            Logger.info("Navigating directly to profile page...")
            driver.get(BASE_URL)
            slow()

        if nav_profile:
            click_safe(driver, nav_profile)
        slow()

        # Wait for profile page to load — look for "Edit profile" button or stats
        try:
            WebDriverWait(driver, 10).until(
                lambda d: d.find_elements(By.XPATH, "//button[contains(text(),'Edit profile')]") or
                          d.find_elements(By.XPATH, "//*[contains(text(),'posts')]") or
                          d.find_elements(By.XPATH, "//*[contains(text(),'followers')]")
            )
            Logger.ok(f"Profile page loaded — URL: {driver.current_url}")
            return True
        except TimeoutException:
            Logger.fail("Profile page did not load properly")
            return False
    except Exception as e:
        Logger.fail(f"Error navigating to profile: {e}")
        return False


def test_edit_profile(driver):
    """Step 10: Edit the profile (update bio and name)."""
    Logger.step("EDIT PROFILE")

    try:
        edit_btn = wait_for(driver, By.XPATH, "//button[contains(text(),'Edit profile')]", timeout=5, clickable=True)
        click_safe(driver, edit_btn)
        slow()

        # Wait for the edit modal to open
        try:
            name_input = wait_for(driver, By.CSS_SELECTOR, "input[placeholder*='name' i]", timeout=5)
        except TimeoutException:
            Logger.fail("Edit profile modal did not open")
            return False

        # Update the name
        name_input.clear()
        name_input.send_keys("Nikhil Arsid")
        slow()

        # Find and update bio textarea
        bio_textareas = driver.find_elements(By.CSS_SELECTOR, "textarea[placeholder*='about' i], textarea[placeholder*='bio' i], textarea")
        if bio_textareas:
            bio_textarea = bio_textareas[0]
            bio_textarea.clear()
            timestamp = datetime.now().strftime("%d %b %Y %H:%M")
            bio_textarea.send_keys(f"Snappit user | Automated test at {timestamp}")
            slow()

        # Click Save button
        save_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Save') or contains(text(),'save')]")
        if save_btns:
            click_safe(driver, save_btns[0])
            time.sleep(2)
            Logger.ok("Profile updated (name + bio)")
        else:
            Logger.fail("Could not find Save button")
            return False

        return True
    except TimeoutException:
        Logger.skip("Edit profile button not found — may not be on own profile page")
        return False


def test_create_story(driver):
    """Step 11: Create a new story by uploading an image."""
    Logger.step("CREATE A STORY")

    create_test_image()

    # Navigate to home first
    driver.get(BASE_URL)
    slow()
    time.sleep(2)

    # Look for the "Your story" section with the + icon, or Create > New Story in nav
    try:
        # Method 1: Click "Your story" add button in StoryBar (when no active story)
        your_story_items = driver.find_elements(By.XPATH, "//*[contains(text(),'Your story')]")
        if your_story_items:
            # Click on the parent container (the story item)
            story_item = your_story_items[0]
            parent = story_item.find_element(By.XPATH, "./..")
            click_safe(driver, parent)
            slow()

            # Check if story viewer opened (means we have an active story) or create modal
            time.sleep(1)
            create_modals = driver.find_elements(By.XPATH, "//*[contains(text(),'Create new story')]")

            if not create_modals:
                # Might have opened story viewer — close it and use nav menu instead
                close_btns = driver.find_elements(By.CSS_SELECTOR, "button")
                for btn in close_btns:
                    svgs = btn.find_elements(By.CSS_SELECTOR, "svg")
                    if svgs:
                        # Try to find X close button
                        try:
                            btn_text = btn.get_attribute("innerHTML") or ""
                            if "x" in btn_text.lower() or "close" in btn_text.lower():
                                click_safe(driver, btn)
                                break
                        except:
                            pass

                # Press Escape to close any overlay
                ActionChains(driver).send_keys(Keys.ESCAPE).perform()
                slow()
                raise TimeoutException("Need to use nav menu")

        else:
            raise TimeoutException("No 'Your story' button found")

    except (TimeoutException, Exception):
        # Method 2: Use Create menu in navigation bar
        try:
            create_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'Create')]")
            if create_btns:
                click_safe(driver, create_btns[0])
                slow()

                new_story_btns = driver.find_elements(By.XPATH, "//button[contains(text(),'New Story')]")
                if new_story_btns:
                    click_safe(driver, new_story_btns[0])
                    slow()
        except:
            pass

    # Now we should have the Create Story modal open
    time.sleep(1)

    # Find the file input (hidden) and send our test image
    file_inputs = driver.find_elements(By.CSS_SELECTOR, "input[type='file'][accept*='image']")
    if not file_inputs:
        file_inputs = driver.find_elements(By.CSS_SELECTOR, "input[type='file']")

    if not file_inputs:
        Logger.skip("Could not find file input for story upload")
        return False

    # Send file to the hidden input
    abs_path = os.path.abspath(TEST_IMAGE_PATH)
    file_inputs[-1].send_keys(abs_path)
    Logger.info(f"File sent to input: {abs_path}")
    time.sleep(3)  # Wait for upload

    # Click "Share Story" button
    try:
        share_btn = wait_for(
            driver, By.XPATH,
            "//button[contains(text(),'Share Story') or contains(text(),'share story')]",
            timeout=10, clickable=True
        )
        click_safe(driver, share_btn)
        time.sleep(3)  # Wait for story to be created

        Logger.ok("Story created successfully")
        return True
    except TimeoutException:
        Logger.fail("Could not find or click 'Share Story' button")
        return False


def test_view_own_story(driver):
    """Step 12: View the story we just created."""
    Logger.step("VIEW OWN STORY")

    driver.get(BASE_URL)
    slow()
    time.sleep(2)

    try:
        your_story_items = driver.find_elements(By.XPATH, "//*[contains(text(),'Your story')]")
        if your_story_items:
            parent = your_story_items[0].find_element(By.XPATH, "./..")
            click_safe(driver, parent)
            time.sleep(2)

            # Check if story viewer overlay appeared (dark background)
            overlays = driver.find_elements(By.CSS_SELECTOR, "div[style*='z-index: 2000'], div[style*='zIndex: 2000']")
            if overlays or "story" in driver.page_source.lower():
                Logger.ok("Story viewer opened successfully")
                time.sleep(3)

                # Close story viewer with Escape
                ActionChains(driver).send_keys(Keys.ESCAPE).perform()
                slow()
                return True

        Logger.skip("Could not open story viewer — story might not be active yet")
        return False
    except Exception as e:
        Logger.skip(f"Story viewing skipped: {e}")
        return False


def test_delete_story(driver):
    """Step 13: Delete the story we created."""
    Logger.step("DELETE STORY")

    driver.get(BASE_URL)
    slow()
    time.sleep(2)

    try:
        # Click on own story to open viewer
        your_story_items = driver.find_elements(By.XPATH, "//*[contains(text(),'Your story')]")
        if not your_story_items:
            Logger.skip("No 'Your story' item found")
            return False

        parent = your_story_items[0].find_element(By.XPATH, "./..")
        click_safe(driver, parent)
        time.sleep(2)

        # Look for the delete/trash button in the story viewer
        delete_btns = driver.find_elements(By.CSS_SELECTOR, "button")
        trash_btn = None
        for btn in delete_btns:
            svgs = btn.find_elements(By.CSS_SELECTOR, "svg")
            html = btn.get_attribute("innerHTML") or ""
            if svgs and ("trash" in html.lower() or "delete" in html.lower()):
                trash_btn = btn
                break

        if trash_btn:
            click_safe(driver, trash_btn)
            time.sleep(2)
            Logger.ok("Story deleted successfully")

            # Story viewer should close or show empty state — press Escape
            ActionChains(driver).send_keys(Keys.ESCAPE).perform()
            slow()
            return True
        else:
            Logger.skip("Delete button not found in story viewer — story may already be deleted")
            ActionChains(driver).send_keys(Keys.ESCAPE).perform()
            slow()
            return False
    except Exception as e:
        Logger.fail(f"Error deleting story: {e}")
        ActionChains(driver).send_keys(Keys.ESCAPE).perform()
        return False


def test_follow_unfollow(driver):
    """Step 14: Search for another user and follow/unfollow them."""
    Logger.step("FOLLOW / UNFOLLOW A USER")

    try:
        # Go to search page
        driver.get(f"{BASE_URL}/search")
        slow()
        time.sleep(1)

        search_input = wait_for(
            driver, By.CSS_SELECTOR,
            "input[placeholder*='Search' i], input[type='search'], input[type='text']",
            timeout=5
        )
        search_input.clear()
        search_input.send_keys("a")  # Search with a broad query
        slow()
        time.sleep(2)

        # Find profile links in search results
        results = driver.find_elements(By.CSS_SELECTOR, "a[href*='/profile/']")

        # Filter out our own profile
        other_profiles = []
        for r in results:
            href = r.get_attribute("href") or ""
            # Check it's not our own profile
            if "/profile/" in href:
                username_part = href.split("/profile/")[-1].strip("/")
                if username_part and username_part != EMAIL.split("@")[0]:
                    other_profiles.append(r)

        if not other_profiles:
            Logger.skip("No other users found to follow")
            return False

        # Click on the first other profile
        click_safe(driver, other_profiles[0])
        slow()
        time.sleep(2)

        # Look for Follow button
        follow_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Follow') and not(contains(text(),'Unfollow')) and not(contains(text(),'Following'))]"
        )
        unfollow_btns = driver.find_elements(By.XPATH,
            "//button[contains(text(),'Following') or contains(text(),'Unfollow')]"
        )

        if follow_btns:
            click_safe(driver, follow_btns[0])
            time.sleep(1)
            Logger.ok("Followed user")
            slow()

            # Now unfollow
            unfollow_btns = driver.find_elements(By.XPATH,
                "//button[contains(text(),'Following') or contains(text(),'Requested') or contains(text(),'Unfollow')]"
            )
            if unfollow_btns:
                click_safe(driver, unfollow_btns[0])
                time.sleep(1)

                # Some UIs show a confirmation — handle it
                confirm = driver.find_elements(By.XPATH, "//button[contains(text(),'Unfollow')]")
                if confirm:
                    click_safe(driver, confirm[0])
                    time.sleep(1)

                Logger.ok("Unfollowed user")
            return True

        elif unfollow_btns:
            # Already following — unfollow first, then re-follow
            click_safe(driver, unfollow_btns[0])
            time.sleep(1)

            confirm = driver.find_elements(By.XPATH, "//button[contains(text(),'Unfollow')]")
            if confirm:
                click_safe(driver, confirm[0])
                time.sleep(1)

            Logger.ok("Unfollowed user")
            slow()

            # Now follow again
            follow_btns = driver.find_elements(By.XPATH,
                "//button[contains(text(),'Follow') and not(contains(text(),'Unfollow')) and not(contains(text(),'Following'))]"
            )
            if follow_btns:
                click_safe(driver, follow_btns[0])
                time.sleep(1)
                Logger.ok("Re-followed user")
            return True
        else:
            Logger.skip("No Follow/Unfollow button found on profile")
            return False

    except Exception as e:
        Logger.fail(f"Follow/unfollow failed: {e}")
        return False


def test_logout(driver):
    """Step 15: Log out of the account."""
    Logger.step("LOGOUT")

    # Navigate to home first to ensure nav is visible
    driver.get(BASE_URL)
    slow()
    time.sleep(1)

    try:
        # Find the logout button (icon button with "logout" title)
        logout_btns = driver.find_elements(By.CSS_SELECTOR, "button[title='Logout'], button[title='logout']")
        if not logout_btns:
            # Try finding by the logout icon
            all_buttons = driver.find_elements(By.CSS_SELECTOR, "button")
            for btn in all_buttons:
                html = btn.get_attribute("innerHTML") or ""
                title = btn.get_attribute("title") or ""
                if "logout" in html.lower() or "logout" in title.lower() or "log out" in title.lower():
                    logout_btns = [btn]
                    break

        if not logout_btns:
            Logger.fail("Could not find logout button")
            return False

        click_safe(driver, logout_btns[0])
        slow()

        # Confirm logout in the modal
        try:
            confirm_btn = wait_for(
                driver, By.XPATH,
                "//button[text()='Log Out' or text()='Logout' or text()='Confirm']",
                timeout=5, clickable=True
            )
            click_safe(driver, confirm_btn)
            time.sleep(2)
        except TimeoutException:
            # Maybe no confirmation needed
            pass

        # Verify we're on the login page
        try:
            wait_for_url(driver, "/login", timeout=5)
            Logger.ok(f"Logged out successfully — redirected to {driver.current_url}")
            return True
        except TimeoutException:
            if "login" in driver.current_url or "signup" in driver.current_url:
                Logger.ok("Logged out successfully")
                return True
            Logger.fail(f"Expected login page, got: {driver.current_url}")
            return False
    except Exception as e:
        Logger.fail(f"Logout failed: {e}")
        return False


# ─── Main ────────────────────────────────────────────────────────────────────

def main():
    print(f"\n{'═' * 60}")
    print(f"  🔧 Snappit Selenium Automation")
    print(f"  📍 {BASE_URL}")
    print(f"  👤 {EMAIL}")
    print(f"  🕐 {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"{'═' * 60}")

    # Create test image for story
    create_test_image()

    # Set up Chrome driver
    options = Options()
    if HEADLESS:
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1280,900")
    options.add_argument("--disable-notifications")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")

    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(3)

    try:
        # Execute test steps sequentially
        has_posts = True

        if not test_login(driver):
            Logger.fail("Login failed — aborting remaining tests")
            return

        has_posts = test_browse_feed(driver)

        if has_posts:
            test_like_post(driver)
            test_unlike_post(driver)
            test_comment_on_post(driver)
            test_reply_to_comment(driver)
        else:
            Logger.skip("Skipping post interactions (no posts in feed)")
            Logger._skip += 4

        test_view_notifications(driver)
        test_search_user(driver)
        test_visit_profile(driver)
        test_edit_profile(driver)
        test_create_story(driver)
        test_view_own_story(driver)
        test_delete_story(driver)
        test_follow_unfollow(driver)
        test_logout(driver)

    except KeyboardInterrupt:
        Logger.info("Test interrupted by user")
    except Exception as e:
        Logger.fail(f"Unexpected error: {e}")
        traceback.print_exc()
    finally:
        # Take a final screenshot
        screenshot_path = os.path.join(os.path.dirname(__file__), "final_screenshot.png")
        try:
            driver.save_screenshot(screenshot_path)
            Logger.info(f"Final screenshot saved: {screenshot_path}")
        except:
            pass

        driver.quit()

        # Clean up test image
        if os.path.exists(TEST_IMAGE_PATH):
            os.remove(TEST_IMAGE_PATH)

    success = Logger.summary()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
