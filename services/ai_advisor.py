import re
import time
import random
from data.courses_db import COURSES
from data.career_roles import CAREER_ROLES

STOP_WORDS = {
    'the', 'for', 'course', 'courses', 'recommend', 'recommendation',
    'want', 'need', 'find', 'best', 'give', 'show', 'please', 'tell', 'about', 'with', 'from',
    'that', 'this', 'have', 'what', 'which', 'how', 'who', 'some', 'good', 'learn', 'learning',
    'path', 'track', 'class', 'classes', 'suggest', 'suggestion', 'suggestions', 'can', 'you',
    'me', 'any', 'get', 'would', 'like', 'i', 'a', 'an', 'to', 'in', 'on', 'is', 'are',
    'do', 'does', 'did', 'be', 'been', 'being', 'has', 'had', 'having', 'it', 'its',
    'of', 'at', 'by', 'or', 'and', 'but', 'not', 'so', 'if', 'my', 'your', 'our', 'their'
}

OFF_TOPIC_KEYWORDS = [
    'news', 'weather', 'sports', 'movie', 'cinema', 'politics', 'song', 'joke', 'president',
    'stock', 'recipe', 'game', 'football', 'cricket', 'celebrity', 'gossip', 'score',
    'temperature', 'rain', 'today news', 'latest news'
]

GREETING_KEYWORDS = ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good evening', 'good afternoon', 'who are you', 'hii', 'hiii']

THANKS_KEYWORDS = ['thank', 'thanks', 'thx', 'thank you', 'thankyou', 'appreciate']

# ─────────────────────────────────────────────────────────
# Domain Detection
# ─────────────────────────────────────────────────────────
def detect_domain_topic(query):
    q = re.sub(r'[^a-z0-9\s]', ' ', query.lower())

    domains = [
        {
            'keys': ['ui', 'ux', 'design', 'figma', 'prototype', 'wireframe', 'user experience', 'user interface', 'graphic'],
            'domain': 'ui-ux', 'displayName': 'UI/UX & Product Design', 'categoryFilter': 'des'
        },
        {
            'keys': ['ai', 'ml', 'machine learning', 'deep learning', 'neural', 'pytorch', 'tensorflow',
                     'llm', 'andrew ng', 'artificial intelligence', 'gpt', 'transformer', 'karpathy', 'nlp'],
            'domain': 'ai-ml', 'displayName': 'AI & Machine Learning', 'categoryFilter': 'ai'
        },
        {
            'keys': ['web', 'react', 'next', 'html', 'css', 'frontend', 'backend', 'fullstack', 'full stack',
                     'javascript', 'node', 'angular', 'vue', 'django', 'flask'],
            'domain': 'web-dev', 'displayName': 'Full-Stack & Web Development', 'categoryFilter': 'web'
        },
        {
            'keys': ['data', 'analytics', 'sql', 'pandas', 'tableau', 'statistics', 'bi', 'business intelligence',
                     'data science', 'data analysis', 'big data', 'spark'],
            'domain': 'data-science', 'displayName': 'Data Science & Analytics', 'categoryFilter': 'data'
        },
        {
            'keys': ['security', 'cyber', 'hack', 'pentest', 'ethical', 'network security', 'siem', 'firewall'],
            'domain': 'cyber-security', 'displayName': 'Cybersecurity & Ethical Hacking', 'categoryFilter': 'sec'
        },
        {
            'keys': ['cloud', 'aws', 'devops', 'docker', 'kubernetes', 'terraform', 'ci cd', 'cicd', 'azure', 'gcp'],
            'domain': 'cloud-devops', 'displayName': 'Cloud Architecture & DevOps', 'categoryFilter': 'cloud'
        },
        {
            'keys': ['mobile', 'android', 'ios', 'flutter', 'react native', 'app dev', 'swift', 'kotlin'],
            'domain': 'mobile-dev', 'displayName': 'Mobile App Development', 'categoryFilter': 'mob'
        },
        {
            'keys': ['python', 'programming', 'coding', 'code', 'java', 'c++', 'go', 'rust', 'ruby'],
            'domain': 'programming', 'displayName': 'Programming & Software Engineering', 'categoryFilter': 'yt'
        },
        {
            'keys': ['git', 'github', 'version control'],
            'domain': 'git', 'displayName': 'Git & Version Control', 'categoryFilter': 'yt-05'
        },
    ]

    for d in domains:
        if any(k in q for k in d['keys']):
            return d
    return None


# ─────────────────────────────────────────────────────────
# Intelligent Course Matching (keyword + fuzzy)
# ─────────────────────────────────────────────────────────
def search_courses(query, max_results=4):
    clean_words = [
        w for w in re.sub(r'[^a-z0-9\s]', ' ', query.lower()).split()
        if len(w) > 2 and w not in STOP_WORDS
    ]

    if not clean_words:
        return [c for c in COURSES if c.get('featured')][:max_results]

    scored = []
    for course in COURSES:
        score = 0
        t = course['title'].lower()
        d = course['description'].lower()
        p = course['provider'].lower()
        i = course['instructor'].lower()
        skills = [s.lower() for s in course['skillsCovered']]

        for token in clean_words:
            if token in t: score += 8
            if any(token in s for s in skills): score += 6
            if token in i: score += 5
            if token in p: score += 4
            if token in d: score += 2

        scored.append((course, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    results = [s[0] for s in scored if s[1] > 0][:max_results]

    if not results:
        return [c for c in COURSES if c.get('featured')][:max_results]

    return results


# ─────────────────────────────────────────────────────────
# Build Student Profile Context String
# ─────────────────────────────────────────────────────────
def build_profile_context(student_profile):
    if not student_profile or not isinstance(student_profile, dict):
        return ""
    name = student_profile.get('name', '')
    if not name:
        return ""
    qual = student_profile.get('qualification', 'Not specified')
    year = student_profile.get('passoutYear', 'Not specified')
    field = student_profile.get('interestedField', '')
    return f"Based on your profile (**{name}**, {qual}, {year}), "


# ─────────────────────────────────────────────────────────
# Format Course List into Readable Markdown
# ─────────────────────────────────────────────────────────
def format_course_list(courses):
    lines = []
    for idx, c in enumerate(courses, 1):
        price_tag = c.get('priceAmount', c.get('pricing', ''))
        cert = "Certificate Available" if c.get('certificateAvailable') else "No Certificate"
        lines.append(
            f"{idx}. **{c['title']}**\n"
            f"   - Provider: {c['provider']} | Instructor: {c['instructor']}\n"
            f"   - Duration: {c['duration']} | Difficulty: {c['difficulty']}\n"
            f"   - Pricing: {price_tag} | {cert}\n"
            f"   - Skills: {', '.join(c['skillsCovered'][:4])}"
        )
    return '\n\n'.join(lines)


# ─────────────────────────────────────────────────────────
# OpenAI API Integration (ChatGPT / GPT-4o Support)
# ─────────────────────────────────────────────────────────
import os
import json
import urllib.request

def try_openai_advisor(user_query, target_role=None, student_profile=None):
    api_key = os.environ.get('OPENAI_API_KEY')
    
    # Try reading from .env file if environment variable not set
    if not api_key and os.path.exists('.env'):
        try:
            with open('.env', 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line.startswith('OPENAI_API_KEY='):
                        api_key = line.split('=', 1)[1].strip().strip("'\"")
                        break
        except Exception:
            pass

    if not api_key:
        return None

    # Compact Course Catalog for OpenAI context
    catalog_summary = []
    for c in COURSES:
        catalog_summary.append({
            'id': c['id'],
            'title': c['title'],
            'provider': c['provider'],
            'rating': c['rating'],
            'difficulty': c['difficulty'],
            'pricing': c.get('priceAmount', c.get('pricing')),
            'skills': c['skillsCovered']
        })

    system_prompt = (
        "You are CoursePulse AI, an expert AI course and career advisor assistant.\n"
        "You help students find top courses, understand career paths, compare programs, and choose learning paths.\n\n"
        "Available Course Catalog (JSON):\n" + json.dumps(catalog_summary) + "\n\n"
        "Instructions:\n"
        "1. Provide a helpful, clear, and encouraging Markdown response.\n"
        "2. Recommend 2 to 4 relevant course IDs from the catalog.\n"
        "3. Respond ONLY in JSON format with keys:\n"
        "   - 'reply': (markdown string)\n"
        "   - 'recommended_course_ids': (array of course ID strings from the catalog)\n"
    )

    user_payload = {"userQuery": user_query}
    if target_role:
        user_payload["targetRole"] = target_role
    if student_profile:
        user_payload["studentProfile"] = student_profile

    try:
        req_data = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": json.dumps(user_payload)}
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.7
        }

        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=json.dumps(req_data).encode('utf-8'),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}"
            }
        )

        with urllib.request.urlopen(req, timeout=12) as response:
            res_json = json.loads(response.read().decode('utf-8'))
            content = res_json['choices'][0]['message']['content']
            parsed = json.loads(content)

            return {
                'id': f"msg-{int(time.time() * 1000)}",
                'sender': 'agent',
                'text': parsed.get('reply', ''),
                'timestamp': time.strftime("%I:%M %p"),
                'recommendedCourseIds': parsed.get('recommended_course_ids', []),
                'actionType': None
            }
    except Exception as e:
        print(f"OpenAI API call error (falling back to built-in engine): {e}")
        return None


# ─────────────────────────────────────────────────────────
# Main Response Generator
# ─────────────────────────────────────────────────────────
def generate_ai_advisor_response(user_query, target_role=None, student_profile=None):
    # 1. Try OpenAI ChatGPT API if OPENAI_API_KEY is available
    openai_response = try_openai_advisor(user_query, target_role, student_profile)
    if openai_response:
        return openai_response

    # 2. Built-in Local Intelligence Fallback
    query_lower = user_query.lower().strip()
    profile_ctx = build_profile_context(student_profile)

    # ── OFF-TOPIC ──
    if any(kw in query_lower for kw in OFF_TOPIC_KEYWORDS):
        return _make_response(
            "I appreciate your curiosity! However, I'm **CoursePulse AI** — specialized in **course recommendations, career roadmaps, and skill-gap analysis**.\n\n"
            "I can help you with questions like:\n"
            "- \"Recommend Python courses for beginners\"\n"
            "- \"Compare Machine Learning vs Deep Learning courses\"\n"
            "- \"What free YouTube courses are available?\"\n"
            "- \"How to become a Full-Stack Developer?\"\n\n"
            "Feel free to ask me anything about courses and careers!",
            []
        )

    # ── THANKS ──
    if any(kw in query_lower for kw in THANKS_KEYWORDS):
        replies = [
            "You're welcome! Let me know if you'd like more course suggestions or career guidance. I'm always here to help!",
            "Happy to help! Feel free to ask about any other courses, skill roadmaps, or career paths anytime.",
            "Glad I could assist! If you need more course comparisons or recommendations, just ask."
        ]
        return _make_response(replies[random.randint(0, len(replies)-1)], [])

    # ── GREETINGS ──
    if any(query_lower == kw or query_lower.startswith(kw + ' ') or query_lower.startswith(kw + ',') for kw in GREETING_KEYWORDS):
        featured = [c for c in COURSES if c.get('featured')][:4]
        name_part = ""
        if student_profile and student_profile.get('name'):
            name_part = f", **{student_profile['name']}**"

        return _make_response(
            f"Hello{name_part}! I'm CoursePulse AI, your personal course and career advisor.\n\n"
            "Here are some things I can help you with:\n"
            "- Recommend courses based on your interests and skill level\n"
            "- Compare courses side-by-side\n"
            "- Find free YouTube video courses\n"
            "- Build a personalized learning roadmap\n"
            "- Analyze your skill gaps for a target career\n\n"
            "What would you like to explore today?",
            [c['id'] for c in featured]
        )

    # ── FREE COURSES ──
    if any(kw in query_lower for kw in ['free', 'no cost', 'without paying', 'zero cost', 'free course']):
        free_courses = [c for c in COURSES if c.get('pricing') in ['Free', 'Free Audit', 'Free Video']]
        if 'youtube' in query_lower:
            free_courses = [c for c in free_courses if c.get('provider') == 'YouTube']

        picks = free_courses[:4] if free_courses else [c for c in COURSES if c.get('featured')][:3]

        text = f"{profile_ctx}here are the best **free courses** I found for you:\n\n"
        text += format_course_list(picks)
        text += "\n\nAll these courses are completely free to access. Course cards are displayed below for quick enrollment!"

        return _make_response(text, [c['id'] for c in picks])

    # ── YOUTUBE SPECIFIC ──
    if 'youtube' in query_lower:
        yt_courses = [c for c in COURSES if c.get('provider') == 'YouTube']
        picks = yt_courses[:4] if yt_courses else []

        if picks:
            text = f"{profile_ctx}here are the best **free YouTube video courses** available:\n\n"
            text += format_course_list(picks)
            text += "\n\nYou can watch these directly inside CoursePulse AI — just click on any course card below and the video player will load!"
        else:
            text = "I don't have YouTube courses matching that specific topic right now. Try browsing the Course Explorer with the YouTube filter!"

        return _make_response(text, [c['id'] for c in picks])

    # ── BEGINNER / NO CODING ──
    no_coding_keywords = [
        "don't know coding", "dont know coding", "no coding", "no programming",
        "never coded", "zero experience", "no experience", "start from scratch",
        "absolute beginner", "where to start", "how to start", "non tech", "non-tech",
        "beginner", "new to", "just starting", "from scratch", "completely new"
    ]

    if any(kw in query_lower for kw in no_coding_keywords):
        beginner_courses = [
            c for c in COURSES
            if c.get('difficulty') == 'Beginner' and (
                any('none' in p.lower() for p in c.get('prerequisites', [])) or
                c.get('priceAmount') in ['Free', 'Free Video']
            )
        ][:4]

        if not beginner_courses:
            beginner_courses = [c for c in COURSES if c.get('difficulty') == 'Beginner'][:4]

        text = f"{profile_ctx}don't worry — everyone starts somewhere! Here's my recommended approach:\n\n"
        text += "### Getting Started as a Complete Beginner\n\n"
        text += "1. **Start with a structured, beginner-friendly course** that assumes zero background knowledge\n"
        text += "2. **Practice daily** — even 30 minutes of hands-on coding beats 3 hours of passive watching\n"
        text += "3. **Build small projects** as you learn — a simple calculator, a personal website, or a to-do app\n"
        text += "4. **Join communities** (Discord, Reddit, GitHub) to get help when you're stuck\n\n"
        text += "### Recommended Beginner Courses\n\n"
        text += format_course_list(beginner_courses)

        return _make_response(text, [c['id'] for c in beginner_courses])

    # ── COMPARISON ──
    if any(k in query_lower for k in ['compare', 'difference', 'vs', 'versus', 'better']):
        return _handle_comparison(query_lower, profile_ctx, user_query)

    # ── PRICING QUESTIONS ──
    if any(k in query_lower for k in ['price', 'cost', 'how much', 'pricing', 'expensive', 'cheap', 'affordable', 'budget']):
        matches = search_courses(query_lower, 4)
        text = f"{profile_ctx}here's a pricing breakdown of relevant courses:\n\n"
        for c in matches:
            price = c.get('priceAmount', c.get('pricing', 'N/A'))
            text += f"- **{c['title']}** ({c['provider']}) — **{price}**\n"
        text += "\nYou can filter by pricing in the Course Explorer tab (Free / Paid / Subscription)."
        return _make_response(text, [c['id'] for c in matches])

    # ── DURATION / TIME ──
    if any(k in query_lower for k in ['how long', 'duration', 'time', 'hours', 'weeks', 'months', 'fast', 'quick', 'short']):
        matches = search_courses(query_lower, 4)
        text = f"{profile_ctx}here are the time commitments for relevant courses:\n\n"
        for c in matches:
            text += f"- **{c['title']}** — {c['duration']} ({c['weeklyHoursNeeded']} hrs/week)\n"
        text += "\nI'd recommend choosing based on your available weekly study hours."
        return _make_response(text, [c['id'] for c in matches])

    # ── CERTIFICATE QUESTIONS ──
    if any(k in query_lower for k in ['certificate', 'certification', 'credential', 'certified', 'verify']):
        cert_courses = [c for c in COURSES if c.get('certificateAvailable')]
        matches = search_courses(query_lower, 4)
        cert_matches = [c for c in matches if c.get('certificateAvailable')]
        if not cert_matches:
            cert_matches = cert_courses[:4]

        text = f"{profile_ctx}here are courses that offer **verified certificates**:\n\n"
        text += format_course_list(cert_matches)
        text += "\n\nThese certificates are recognized by employers and can be added to your LinkedIn profile."

        return _make_response(text, [c['id'] for c in cert_matches])

    # ── CAREER / JOB QUESTIONS ──
    if any(k in query_lower for k in ['career', 'job', 'salary', 'hire', 'interview', 'placement', 'become',
                                       'role', 'position', 'get hired', 'switch career']):
        detected = detect_domain_topic(query_lower)
        if detected:
            domain_courses = [c for c in COURSES if c['id'].startswith(detected['categoryFilter'])]
            picks = domain_courses[:4] if domain_courses else search_courses(query_lower, 4)
        else:
            picks = search_courses(query_lower, 4)

        domain_name = detected['displayName'] if detected else "your target field"

        text = f"{profile_ctx}here's a career-focused learning plan for **{domain_name}**:\n\n"
        text += f"### Career Roadmap\n\n"
        text += f"1. **Learn the fundamentals** — Start with structured courses to build core skills\n"
        text += f"2. **Build a portfolio** — Complete 2-3 real projects that demonstrate your abilities\n"
        text += f"3. **Get certified** — Earn recognized certificates from Google, AWS, or Coursera\n"
        text += f"4. **Apply strategically** — Target entry-level roles and internships in {domain_name}\n\n"
        text += "### Recommended Courses to Get Started\n\n"
        text += format_course_list(picks)

        return _make_response(text, [c['id'] for c in picks])

    # ── DOMAIN-SPECIFIC QUERY ──
    detected = detect_domain_topic(query_lower)
    if detected:
        domain_courses = [c for c in COURSES if c['id'].startswith(detected['categoryFilter'])]
        if not domain_courses:
            domain_courses = search_courses(query_lower, 4)
        picks = domain_courses[:4]

        text = f"{profile_ctx}here are the top-rated **{detected['displayName']}** courses:\n\n"
        text += format_course_list(picks)
        text += f"\n\nThese are curated based on ratings, reviews, and industry relevance. Click on any course card below for full syllabus details!"

        return _make_response(text, [c['id'] for c in picks])

    # ── GENERAL KEYWORD SEARCH ──
    matches = search_courses(query_lower, 4)
    if matches:
        # Check if matches are meaningful (not just featured fallback)
        clean_words = [
            w for w in re.sub(r'[^a-z0-9\s]', ' ', query_lower).split()
            if len(w) > 2 and w not in STOP_WORDS
        ]

        if clean_words:
            text = f"{profile_ctx}I found these courses matching **\"{user_query}\"**:\n\n"
            text += format_course_list(matches)
            text += "\n\nCourse cards are displayed below — click any card to see the full syllabus, prerequisites, and enrollment link!"
        else:
            # User typed something too vague — ask for clarification
            text = f"I'd love to help! Could you be more specific about what you're looking for?\n\n"
            text += "For example, you can ask:\n"
            text += "- \"Recommend Python courses for beginners\"\n"
            text += "- \"What are the best free AI courses?\"\n"
            text += "- \"Compare web development bootcamps\"\n"
            text += "- \"How to become a data scientist?\"\n\n"
            text += "Or you can explore the **Course Explorer** tab to browse all available courses!"
            return _make_response(text, [])

        return _make_response(text, [c['id'] for c in matches])

    # ── FALLBACK ──
    text = (
        "I'm not sure I understood that completely. Could you try rephrasing?\n\n"
        "Here are some things I can help with:\n"
        "- **Course recommendations**: \"Recommend courses for web development\"\n"
        "- **Free courses**: \"Show me free YouTube courses for Python\"\n"
        "- **Comparisons**: \"Compare Machine Learning vs Deep Learning\"\n"
        "- **Career advice**: \"How to become an AI engineer?\"\n"
        "- **Pricing info**: \"How much does the AWS certification course cost?\"\n\n"
        "Feel free to try again!"
    )
    return _make_response(text, [])


# ─────────────────────────────────────────────────────────
# Comparison Handler
# ─────────────────────────────────────────────────────────
def _handle_comparison(query_lower, profile_ctx, user_query):
    if 'machine learning' in query_lower and 'deep learning' in query_lower:
        ml = next((c for c in COURSES if c['id'] == 'ai-01'), None)
        dl = next((c for c in COURSES if c['id'] == 'ai-02'), None)
        courses = [c for c in [ml, dl] if c]
    elif any(k in query_lower for k in ['web', 'react', 'next', 'frontend', 'fullstack']):
        courses = [c for c in COURSES if c['id'].startswith('web')][:2]
    else:
        courses = search_courses(query_lower, 2)

    if len(courses) < 2:
        return _make_response(
            f"{profile_ctx}I need at least two courses to compare. Try something like:\n"
            "- \"Compare Machine Learning vs Deep Learning\"\n"
            "- \"Compare web development bootcamps\"",
            [c['id'] for c in courses]
        )

    text = f"{profile_ctx}here's a detailed comparison:\n\n"
    for c in courses:
        price = c.get('priceAmount', c.get('pricing', 'N/A'))
        cert = "Yes" if c.get('certificateAvailable') else "No"
        text += (
            f"### {c['title']}\n"
            f"- **Provider**: {c['provider']} | **Instructor**: {c['instructor']}\n"
            f"- **Duration**: {c['duration']} | **Difficulty**: {c['difficulty']}\n"
            f"- **Pricing**: {price} | **Certificate**: {cert}\n"
            f"- **Key Skills**: {', '.join(c['skillsCovered'][:4])}\n\n"
        )

    text += "---\n\n"
    if len(courses) >= 2:
        c1, c2 = courses[0], courses[1]
        if c1.get('difficulty') == 'Beginner' and c2.get('difficulty') != 'Beginner':
            text += f"**My recommendation**: Start with **{c1['title']}** first since it's beginner-friendly, then advance to **{c2['title']}**."
        elif c2.get('difficulty') == 'Beginner':
            text += f"**My recommendation**: Start with **{c2['title']}** first, then progress to **{c1['title']}**."
        else:
            text += f"**Both are excellent choices!** Pick **{c1['title']}** for a more comprehensive experience, or **{c2['title']}** if you prefer a different teaching style."

    return _make_response(text, [c['id'] for c in courses])


# ─────────────────────────────────────────────────────────
# Response Builder
# ─────────────────────────────────────────────────────────
def _make_response(text, recommended_ids, action_type=None):
    return {
        'id': f"msg-{int(time.time() * 1000)}",
        'sender': 'agent',
        'text': text,
        'timestamp': time.strftime("%I:%M %p"),
        'recommendedCourseIds': recommended_ids,
        'actionType': action_type
    }
