CATEGORY_KEYWORDS = {
    # Transportation is checked first so "COSTCO GAS", "SHELL", etc. win over grocery keywords
    "Transportation": [
        "costco gas", "sam's gas", "bj's gas",
        "uber", "lyft", "taxi", "cab", "parking", "toll", "metro", "transit", "bus",
        "shell", "chevron", "exxon", "bp", "mobil", "76 gas", "circle k", "sunoco",
        "valero", "marathon", "speedway", "gas station", "fuel", "autozone", "jiffy lube",
        "kwik trip", "kwik star", "casey's", "pilot travel", "love's travel",
    ],
    "Groceries & Wholesale": [
        "safeway", "whole foods", "trader joe", "kroger", "publix", "aldi",
        "costco", "sam's club", "bj's wholesale", "h-e-b", "meijer", "wegmans",
        "sprouts", "fresh market", "food lion", "stop & shop", "giant",
        "total wine", "wine", "liquor", "spirits", "bevmo", "total bev",
        "instacart", "grocery", "supermarket", "market", "deli",
    ],
    "Food & Dining": [
        "restaurant", "cafe", "coffee", "pizza", "burger", "sushi", "taco", "diner",
        "doordash", "uber eats", "grubhub", "postmates", "seamless",
        "chipotle", "starbucks", "dunkin", "mcdonald", "subway", "panera", "chick-fil",
        "wendys", "popeyes", "domino", "papa john", "cheesecake factory",
        "bakery", "ice cream", "smoothie", "bar & grill", "steakhouse", "bistro",
        "barbeque", "bbq", "ramen", "pho", "noodle", "sandwich",
    ],
    "Travel": [
        "airline", "airways", "delta", "united", "southwest", "american air", "jetblue",
        "spirit", "frontier", "alaska air", "british airways", "lufthansa",
        "hotel", "marriott", "hilton", "hyatt", "sheraton", "westin", "holiday inn",
        "hampton inn", "best western", "airbnb", "vrbo", "expedia", "booking.com",
        "priceline", "kayak", "tripadvisor", "rental car", "hertz", "enterprise", "avis",
    ],
    "Shopping": [
        "amazon", "walmart", "target", "best buy", "apple store", "apple.com",
        "nike", "adidas", "gap", "old navy", "banana republic", "zara", "h&m",
        "nordstrom", "macy", "bloomingdale", "saks", "tj maxx", "marshalls",
        "home depot", "lowe", "ikea", "bed bath", "wayfair", "etsy", "ebay",
        "shopify", "online purchase",
    ],
    "Entertainment": [
        "netflix", "spotify", "hulu", "disney+", "hbo", "apple tv", "amazon prime",
        "youtube premium", "twitch", "crunchyroll", "peacock", "paramount",
        "steam", "playstation", "xbox", "nintendo", "gaming",
        "movie", "theater", "amc", "regal", "cinemark", "imax",
        "concert", "ticketmaster", "stubhub", "eventbrite", "museum", "zoo",
    ],
    "Healthcare": [
        "pharmacy", "cvs", "walgreens", "rite aid", "duane reade",
        "doctor", "physician", "hospital", "clinic", "urgent care", "emergency",
        "dental", "dentist", "orthodont", "vision", "optometrist", "eyecare",
        "health", "medical", "lab", "radiology", "prescription",
    ],
    "Utilities & Bills": [
        "electric", "electricity", "water bill", "gas utility", "pge", "con ed",
        "comcast", "xfinity", "spectrum", "cox", "at&t", "verizon", "t-mobile",
        "sprint", "metro pcs", "internet", "cable", "phone bill",
    ],
    "Subscriptions": [
        "subscription", "membership", "annual fee", "monthly fee",
        "adobe", "microsoft 365", "dropbox", "icloud", "google one",
        "audible", "kindle", "linkedin premium", "zoom",
    ],
    "Finance & Fees": [
        "interest charge", "late fee", "foreign transaction", "atm fee",
        "bank fee", "wire transfer", "payment", "credit card payment",
        "transfer", "venmo", "paypal", "zelle", "cash app",
    ],
}


def categorize(description: str, original_category: str = None) -> str:
    desc_lower = description.lower()

    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in desc_lower for kw in keywords):
            return category

    if original_category:
        orig_lower = original_category.lower()
        if "grocer" in orig_lower or "wholesale" in orig_lower or "liquor" in orig_lower or "wine" in orig_lower:
            return "Groceries & Wholesale"
        if "food" in orig_lower or "dining" in orig_lower or "restaurant" in orig_lower:
            return "Food & Dining"
        if "travel" in orig_lower or "transport" in orig_lower:
            return "Travel"
        if "shop" in orig_lower or "merchandise" in orig_lower:
            return "Shopping"
        if "entertain" in orig_lower:
            return "Entertainment"
        if "health" in orig_lower or "medical" in orig_lower:
            return "Healthcare"

    return "Other"
