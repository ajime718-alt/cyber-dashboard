#!/usr/bin/env python3
"""Fetch cybersecurity RSS feeds server-side and write news.json."""
import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = [
    ("CyberScoop", "https://cyberscoop.com/feed/"),
    ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
    ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
    ("Krebs on Security", "https://krebsonsecurity.com/feed/"),
    ("CyberPress", "https://cyberpress.org/feed/"),
    ("Dark Reading", "https://www.darkreading.com/rss.xml"),
    ("SecurityWeek", "https://www.securityweek.com/feed/"),
    ("The Record", "https://therecord.media/feed"),
    ("Help Net Security", "https://www.helpnetsecurity.com/feed/"),
    ("Infosecurity Magazine", "https://www.infosecurity-magazine.com/rss/news/"),
]

ATOM = "{http://www.w3.org/2005/Atom}"

def clean(text):
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()

def parse_date(value):
    if not value:
        return None
    value = value.strip()
    try:
        dt = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)

def child_text(el, names):
    for name in names:
        child = el.find(name)
        if child is not None and child.text and child.text.strip():
            return child.text.strip()
    return ""

def fetch_feed(name, url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (cyber-dashboard news fetcher)"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    root = ET.fromstring(data)
    items = []
    entries = root.findall(".//item") or root.findall(f".//{ATOM}entry")
    for entry in entries[:10]:
        title = clean(child_text(entry, ["title", f"{ATOM}title"]))
        link = child_text(entry, ["link"])
        if not link:
            link_el = entry.find(f"{ATOM}link")
            if link_el is not None:
                link = link_el.get("href", "")
        date = parse_date(child_text(entry, ["pubDate", f"{ATOM}published", f"{ATOM}updated"]))
        desc = clean(child_text(entry, ["description", f"{ATOM}summary"]))[:300]
        if title and link and date:
            items.append({
                "title": title,
                "link": link,
                "pubDate": date.isoformat() if date else "",
                "description": desc,
                "source": name,
            })
    return items

def main():
    all_items = []
    ok = 0
    for name, url in FEEDS:
        try:
            items = fetch_feed(name, url)
            if items:
                ok += 1
                all_items.extend(items)
                print(f"OK {name}: {len(items)} items")
            else:
                print(f"EMPTY {name}")
        except Exception as exc:
            print(f"FAIL {name}: {exc}")
    all_items.sort(key=lambda i: i["pubDate"], reverse=True)
    output = {
        "updated": datetime.now(timezone.utc).isoformat(),
        "sources_ok": ok,
        "sources_total": len(FEEDS),
        "items": all_items[:100],
    }
    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)
    print(f"Wrote news.json: {len(output['items'])} items from {ok}/{len(FEEDS)} sources")

if __name__ == "__main__":
    main()
