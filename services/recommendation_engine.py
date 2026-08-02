from data.courses_db import COURSES

def calculate_course_match(course, diagnostic_input):
    score = 50.0
    match_reasons = []
    skill_gaps_addressed = []

    target_role = diagnostic_input.get('targetRole')
    user_skills = diagnostic_input.get('userSkills', {})
    weekly_hours = diagnostic_input.get('weeklyHours', 10)
    budget_pref = diagnostic_input.get('budgetPreference', 'Any')
    learning_style = diagnostic_input.get('learningStyle', 'Any')
    prompt_query = diagnostic_input.get('promptQuery', '')

    # 1. Skill Relevance & Gap Addressing
    if target_role and 'requiredSkills' in target_role:
        required_matched = 0
        for req in target_role['requiredSkills']:
            skill_name = req['name']
            target_level = req['targetLevel']
            user_level = user_skills.get(skill_name, 0)
            gap = target_level - user_level

            course_covers = any(
                skill_name.lower() in s.lower() or s.lower() in skill_name.lower()
                for s in course.get('skillsCovered', [])
            )

            if course_covers:
                required_matched += 1
                if gap > 0:
                    skill_gaps_addressed.append(f"{skill_name} (+{gap} levels gap)")
                    score += 6.0
                else:
                    score += 3.0

        if required_matched > 0:
            match_reasons.append(f"Directly targets {required_matched} required skills for {target_role.get('title')}")

    # 2. Prompt Query Match
    if prompt_query and len(prompt_query.strip()) > 0:
        query_tokens = [t.lower() for t in prompt_query.split() if len(t) > 2]
        token_matches = 0
        for token in query_tokens:
            if token in course['title'].lower():
                token_matches += 2
            elif any(token in s.lower() for s in course.get('skillsCovered', [])):
                token_matches += 2
            elif token in course['description'].lower() or token in course['provider'].lower():
                token_matches += 1

        if token_matches > 0:
            boost = min(20.0, token_matches * 4.0)
            score += boost
            match_reasons.append("Strong match with your search query")

    # 3. Time Commitment Fit
    needed_hours = course.get('weeklyHoursNeeded', 5)
    if weekly_hours > 0:
        if needed_hours <= weekly_hours:
            score += 15.0
            match_reasons.append(f"Fits your {weekly_hours} hrs/week availability ({needed_hours} hrs needed)")
        elif needed_hours <= weekly_hours + 3:
            score += 8.0
            match_reasons.append("Slightly above preferred weekly hours, but manageable")
        else:
            score -= 10.0

    # 4. Budget Fit
    if budget_pref and budget_pref != 'Any':
        c_pricing = course.get('pricing')
        if (budget_pref == 'Free' and c_pricing in ['Free', 'Free Audit']) or \
           (budget_pref == 'Paid' and c_pricing == 'Paid') or \
           (budget_pref == 'Subscription' and c_pricing == 'Subscription'):
            score += 15.0
            match_reasons.append(f"Matches your {budget_pref} pricing preference")
        elif budget_pref == 'Free' and c_pricing != 'Free':
            score -= 15.0

    # 5. Preferred Format
    if learning_style and learning_style != 'Any':
        if course.get('learningStyle') == learning_style:
            score += 10.0
            match_reasons.append(f"Matches your preferred {learning_style} format")

    # 6. Quality Rating Boost
    rating = course.get('rating', 4.5)
    if rating >= 4.8:
        score += 8.0
        match_reasons.append(f"Top rated ({rating}/5.0 by {course.get('reviewsCount', 0):,} learners)")

    final_score = int(min(99, max(42, round(score))))

    # Roadmap Phase determination
    diff = course.get('difficulty')
    phase = 2
    if diff == 'Beginner':
        phase = 1
    elif diff == 'Intermediate':
        phase = 2
    elif diff == 'Advanced':
        phase = 3

    if course.get('learningStyle') == 'Project-Based' and diff != 'Beginner':
        phase = 3

    return {
        'course': course,
        'matchScore': final_score,
        'matchReasons': match_reasons,
        'skillGapsAddressed': list(set(skill_gaps_addressed)),
        'recommendedPhase': phase
    }

def get_recommendations(diagnostic_input):
    results = [calculate_course_match(c, diagnostic_input) for c in COURSES]
    results.sort(key=lambda x: x['matchScore'], reverse=True)
    return results

def generate_roadmap_phases(target_role, recommended_results):
    role_title = target_role.get('title') if target_role else 'Selected Career Target'
    top_results = recommended_results[:8]

    phase1 = [r for r in top_results if r['recommendedPhase'] == 1 or r['course']['difficulty'] == 'Beginner']
    phase2 = [r for r in top_results if r['recommendedPhase'] == 2 or r['course']['difficulty'] == 'Intermediate']
    phase3 = [r for r in top_results if r['recommendedPhase'] == 3 or r['course']['difficulty'] == 'Advanced']

    p1_items = phase1 if len(phase1) > 0 else top_results[:2]
    p2_items = phase2 if len(phase2) > 0 else top_results[2:4]
    p3_items = phase3 if len(phase3) > 0 else top_results[4:6]

    return [
        {
            'phaseNumber': 1,
            'title': 'Phase 1: Fundamentals & Prerequisites',
            'description': f'Build essential foundational skills and core tools for {role_title}.',
            'estimatedWeeks': 4,
            'items': [
                {
                    'id': f'p1-item-{i}',
                    'title': f"Complete: {r['course']['title']}",
                    'skill': r['course']['skillsCovered'][0] if r['course']['skillsCovered'] else 'Core Concepts',
                    'courseId': r['course']['id'],
                    'completed': False
                } for i, r in enumerate(p1_items)
            ]
        },
        {
            'phaseNumber': 2,
            'title': 'Phase 2: Core Competencies & Deep Dives',
            'description': 'Master core tools, frameworks, and architecture needed for daily industry workflows.',
            'estimatedWeeks': 6,
            'items': [
                {
                    'id': f'p2-item-{i}',
                    'title': f"Mastery: {r['course']['title']}",
                    'skill': r['course']['skillsCovered'][1] if len(r['course']['skillsCovered']) > 1 else 'Advanced Tools',
                    'courseId': r['course']['id'],
                    'completed': False
                } for i, r in enumerate(p2_items)
            ]
        },
        {
            'phaseNumber': 3,
            'title': 'Phase 3: Applied Hands-On Projects',
            'description': 'Build real-world projects, portfolio pieces, and containerized deployments.',
            'estimatedWeeks': 5,
            'items': [
                {
                    'id': f'p3-item-{i}',
                    'title': f"Capstone: {r['course']['title']}",
                    'skill': 'Project Execution & Architecture',
                    'courseId': r['course']['id'],
                    'completed': False
                } for i, r in enumerate(p3_items)
            ]
        },
        {
            'phaseNumber': 4,
            'title': 'Phase 4: Industry Capstones & Interview Prep',
            'description': 'Refine your GitHub portfolio, practice technical interview challenges, and obtain certifications.',
            'estimatedWeeks': 3,
            'items': [
                {
                    'id': 'p4-item-1',
                    'title': f'Build 2 Custom Portfolio Capstone Projects for {role_title}',
                    'skill': 'Portfolio Development',
                    'completed': False
                },
                {
                    'id': 'p4-item-2',
                    'title': 'Mock Technical Interview & System Design Practice',
                    'skill': 'Technical Communication',
                    'completed': False
                }
            ]
        }
    ]
