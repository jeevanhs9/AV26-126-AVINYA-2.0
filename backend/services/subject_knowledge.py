from __future__ import annotations

from typing import Dict, List


SUBJECT_DATASET: Dict[str, Dict] = {
    "python fundamentals": {
        "canonical_topic": "Python Fundamentals",
        "aliases": ["python", "python basics", "python programming", "python functions"],
        "overview": "Python is a beginner-friendly programming language used for automation, web apps, data work, AI, scripting, and problem solving.",
        "why_it_matters": "It is one of the easiest ways to start programming while still being powerful enough for real industry projects.",
        "core_ideas": [
            "syntax and indentation",
            "variables and data types",
            "conditions and loops",
            "functions and parameters",
            "lists, tuples, sets, and dictionaries",
            "input, output, and debugging",
        ],
        "learning_path": [
            {"title": "What Python is", "goal": "Explain what Python is, where it is used, and why it is a good first language."},
            {"title": "Building blocks", "goal": "Teach variables, values, expressions, and indentation as the base grammar of Python."},
            {"title": "Decision making and repetition", "goal": "Teach if statements and loops so the student sees how programs react and repeat."},
            {"title": "Functions and organization", "goal": "Show how functions package logic into reusable blocks with inputs and outputs."},
            {"title": "Mini program and recap", "goal": "Combine the main ideas in one small program and summarize how the pieces connect."},
        ],
        "foundation_concepts": [
            "A Python program is a sequence of instructions read from top to bottom.",
            "Variables are labels that point to values such as numbers, text, or collections.",
            "Indentation is part of the language grammar, not just formatting.",
            "Control flow decides which lines run and how many times they run.",
            "Functions help break one large problem into smaller reusable steps.",
        ],
        "teaching_frames": [
            "recipe steps for code execution",
            "labeled boxes for variables",
            "forks in a road for conditionals",
            "loops as repeated conveyor-belt passes",
            "functions as small named machines",
        ],
        "beginner_examples": [
            "printing a greeting",
            "checking whether a number is even or odd",
            "looping through a shopping list",
            "writing a function that calculates total marks",
        ],
        "worked_examples": [
            "Take a list of marks, loop through it, and compute the average.",
            "Write a function that greets a user by name and returns a personalized message.",
            "Use an if-else block to decide whether a student passed or needs revision.",
        ],
        "common_misconceptions": [
            "Indentation is just styling",
            "Variables permanently store only one type of value",
            "A loop runs forever unless Python stops it automatically",
            "Functions are only for advanced programmers",
        ],
        "quick_checks": [
            "What changes if indentation is wrong in Python?",
            "Why would you use a function instead of repeating the same lines three times?",
            "What is the difference between a variable name and the value stored in it?",
        ],
        "practice_prompts": [
            "Write a program that counts how many even numbers are in a list.",
            "Create a function that takes marks and returns pass or fail.",
            "Use a loop to print the multiplication table of a number.",
        ],
        "real_world_links": [
            "automating repeated office tasks",
            "building backend APIs",
            "analyzing data with pandas",
            "training machine learning models",
        ],
        "detail_ladder": {
            "basic": "Python lets you give readable instructions to a computer.",
            "intermediate": "Python combines clear syntax with strong built-in data structures and libraries, so one language can solve many kinds of problems.",
            "advanced": "Python supports modular design, file handling, APIs, testing, data pipelines, and AI workflows, so the same fundamentals scale into professional software.",
        },
    },
    "data structures": {
        "canonical_topic": "Data Structures",
        "aliases": ["dsa", "data structure", "arrays and linked lists"],
        "overview": "Data structures are different ways of organizing data so a program can store, find, update, and process information efficiently.",
        "why_it_matters": "Choosing the right structure changes speed, memory use, scalability, and even how simple the solution feels to build.",
        "core_ideas": [
            "arrays and lists",
            "linked lists",
            "stacks and queues",
            "hash tables",
            "trees and graphs",
            "time and space complexity",
        ],
        "learning_path": [
            {"title": "Why data structures matter", "goal": "Explain why storing data in the right shape makes programs faster and easier to reason about."},
            {"title": "Core structure families", "goal": "Compare linear, lookup-based, hierarchical, and network-style structures."},
            {"title": "Operations and tradeoffs", "goal": "Teach lookup, insertion, deletion, traversal, and how structures optimize them differently."},
            {"title": "Choosing the right tool", "goal": "Use one practical problem to show how task requirements drive the structure choice."},
            {"title": "Complexity and recap", "goal": "Tie the topic back to performance thinking and summarize when each structure shines."},
        ],
        "foundation_concepts": [
            "A data structure is not just storage; it defines how operations behave.",
            "Some structures optimize order, others optimize speed of lookup, insertion, or traversal.",
            "The same data can be represented in many ways depending on the problem.",
            "Complexity is a way to compare growth in cost as input size gets larger.",
            "Good structure choice can simplify the algorithm itself.",
        ],
        "teaching_frames": [
            "shelves and labeled drawers for hash maps",
            "stacks of plates for stacks",
            "lines of people for queues",
            "family trees for trees",
            "city maps for graphs",
        ],
        "beginner_examples": [
            "using a stack like a pile of plates",
            "using a queue like people standing in line",
            "using a dictionary like a labeled cupboard",
            "using a tree like folders inside folders",
        ],
        "worked_examples": [
            "Design a browser back button using a stack.",
            "Track student records using a hash map keyed by roll number.",
            "Represent friendships in a social network as a graph.",
        ],
        "common_misconceptions": [
            "One structure is best for all problems",
            "Complexity only matters in huge companies",
            "Arrays and linked lists behave the same in practice",
            "Hash tables keep items sorted automatically",
        ],
        "quick_checks": [
            "Why is a queue a better fit than a stack for printer jobs?",
            "What operation becomes fast when you use a hash table?",
            "Why might a tree feel more natural than a list for nested folders?",
        ],
        "practice_prompts": [
            "Choose the best structure for undo operations and justify it.",
            "Compare when to use an array versus a linked list.",
            "Explain a real app feature that naturally uses a queue.",
        ],
        "real_world_links": [
            "search suggestions and caches",
            "task scheduling",
            "file systems",
            "navigation and route finding",
        ],
        "detail_ladder": {
            "basic": "A data structure is a smart way to arrange information.",
            "intermediate": "Different structures optimize different operations such as lookup, insertion, deletion, and traversal.",
            "advanced": "Data structure choice shapes algorithm design, memory behavior, runtime guarantees, and how well a system scales as data grows.",
        },
    },
    "sql and databases": {
        "canonical_topic": "SQL & Databases",
        "aliases": ["sql", "database", "databases", "mysql", "postgresql", "dbms"],
        "overview": "Databases store structured information reliably, and SQL is the language used to query, filter, combine, and update that data.",
        "why_it_matters": "Most software systems depend on storing users, products, transactions, logs, and relationships in a reliable and searchable way.",
        "core_ideas": [
            "tables, rows, and columns",
            "primary keys and relationships",
            "SELECT, WHERE, ORDER BY",
            "INSERT, UPDATE, DELETE",
            "JOINs",
            "normalization and indexing",
        ],
        "learning_path": [
            {"title": "What a database is", "goal": "Explain why apps need databases and how tables organize structured data."},
            {"title": "Reading data with SQL", "goal": "Teach SELECT, filtering, sorting, and basic conditions."},
            {"title": "Changing data safely", "goal": "Teach INSERT, UPDATE, and DELETE with an emphasis on careful conditions."},
            {"title": "Connecting tables", "goal": "Explain keys and JOINs so learners can combine related information."},
            {"title": "Performance and recap", "goal": "Introduce indexing and good schema thinking, then summarize the full workflow."},
        ],
        "foundation_concepts": [
            "A table is like a spreadsheet, but a database manages many tables with rules and relationships.",
            "Each row is one record and each column describes one attribute of that record.",
            "Keys make records identifiable and connect one table to another.",
            "A query asks the database a precise question.",
            "Indexes trade extra storage for faster lookup on repeated search patterns.",
        ],
        "teaching_frames": [
            "a digital library catalog",
            "tables as organized classroom registers",
            "JOINs as linking two lists through a common ID",
            "indexes as a book index rather than reading every page",
        ],
        "beginner_examples": [
            "a students table with marks and attendance",
            "an orders table and a customers table",
            "filtering products by price and category",
        ],
        "worked_examples": [
            "Find all students who scored above 80 and sort them by mark.",
            "Join customers and orders to see who bought what.",
            "Update attendance for one student using a WHERE clause.",
        ],
        "common_misconceptions": [
            "SQL is only for very large companies",
            "A database is just one big file with no structure",
            "JOINs duplicate data permanently",
            "DELETE without WHERE only removes one row",
        ],
        "quick_checks": [
            "Why is a primary key important?",
            "What problem does a JOIN solve?",
            "Why can UPDATE without WHERE be dangerous?",
        ],
        "practice_prompts": [
            "Write a query to list the top 5 marks in descending order.",
            "Explain the difference between filtering rows and selecting columns.",
            "Design two related tables for students and courses.",
        ],
        "real_world_links": [
            "e-commerce orders",
            "school management systems",
            "banking transactions",
            "inventory tracking",
        ],
        "detail_ladder": {
            "basic": "A database stores information in an organized way, and SQL asks useful questions about that information.",
            "intermediate": "SQL can filter, sort, aggregate, update, and combine data across related tables.",
            "advanced": "Good database work also involves schema design, normalization, indexing, constraints, transactions, and careful control of data integrity.",
        },
    },
    "data science": {
        "canonical_topic": "Data Science",
        "aliases": ["data analysis", "analytics", "eda"],
        "overview": "Data science combines statistics, programming, business understanding, and communication to learn useful things from data.",
        "why_it_matters": "It helps people make better decisions, detect patterns, forecast outcomes, and understand what is really happening in complex systems.",
        "core_ideas": [
            "problem framing",
            "data collection",
            "data cleaning",
            "exploratory analysis and visualization",
            "basic modeling",
            "insight communication",
        ],
        "learning_path": [
            {"title": "What data science is", "goal": "Define data science clearly and separate it from just coding or just statistics."},
            {"title": "The data workflow", "goal": "Teach the full path from raw data to cleaned data to insight."},
            {"title": "Analysis and storytelling", "goal": "Show how charts, summary measures, and interpretation create meaning from numbers."},
            {"title": "Mini project lens", "goal": "Walk through one simple project from question to recommendation."},
            {"title": "Decision quality and recap", "goal": "Summarize why good data science depends on both technical work and clear communication."},
        ],
        "foundation_concepts": [
            "Data science starts with a question, not just a dataset.",
            "Raw data is usually messy and must be cleaned before trustable analysis.",
            "Visualization helps humans spot trends, outliers, and relationships.",
            "Statistics helps decide whether patterns are meaningful or misleading.",
            "A good insight becomes useful only when it is communicated clearly to decision-makers.",
        ],
        "teaching_frames": [
            "a pipeline from raw data to cleaned data to insight",
            "detective work for hidden patterns",
            "dashboard snapshots for storytelling",
            "question -> data -> analysis -> action",
        ],
        "beginner_examples": [
            "analyzing student marks to find weak topics",
            "finding sales trends over time",
            "understanding why customers stop using a product",
        ],
        "worked_examples": [
            "Use exam scores to identify which chapters need reteaching.",
            "Analyze monthly sales data to find seasonal peaks.",
            "Compare attendance and marks to see whether a relationship exists.",
        ],
        "common_misconceptions": [
            "Data science is only machine learning",
            "More data automatically means better answers",
            "Cleaning data is unimportant compared with modeling",
            "A pretty chart automatically proves a conclusion",
        ],
        "quick_checks": [
            "Why does data cleaning come before modeling?",
            "What is the difference between a trend and a conclusion?",
            "Why must a data scientist understand the business or subject context?",
        ],
        "practice_prompts": [
            "List the steps you would use to analyze class performance data.",
            "Describe one chart that would help compare sales across months.",
            "Explain why a misleading dataset can create a wrong business decision.",
        ],
        "real_world_links": [
            "education analytics",
            "marketing optimization",
            "healthcare reporting",
            "sports performance analysis",
        ],
        "detail_ladder": {
            "basic": "Data science is about learning useful things from data.",
            "intermediate": "It involves collecting, cleaning, analyzing, visualizing, and sometimes modeling data to support decisions.",
            "advanced": "Strong data science also includes validation, uncertainty, feature design, domain context, bias awareness, and translating findings into action.",
        },
    },
    "machine learning": {
        "canonical_topic": "Machine Learning",
        "aliases": ["ml", "machine learning basics", "supervised learning"],
        "overview": "Machine learning teaches systems to find patterns in data and use those patterns to make predictions, classifications, or decisions.",
        "why_it_matters": "It powers spam filters, recommendations, forecasts, anomaly detection, and adaptive software that improves from examples.",
        "core_ideas": [
            "training data",
            "features and labels",
            "supervised and unsupervised learning",
            "train-test split",
            "evaluation metrics",
            "overfitting and generalization",
        ],
        "learning_path": [
            {"title": "Big picture of machine learning", "goal": "Explain what machine learning is and how it differs from rule-based programming."},
            {"title": "Learning from examples", "goal": "Teach features, labels, and how models learn patterns from training data."},
            {"title": "Prediction and evaluation", "goal": "Explain how predictions are produced and how accuracy must be tested on unseen data."},
            {"title": "Common applications", "goal": "Use everyday applications to make the abstract idea concrete."},
            {"title": "Limits, bias, and recap", "goal": "Cover overfitting, data quality, and why evaluation matters before recapping."},
        ],
        "foundation_concepts": [
            "Machine learning is not magic understanding; it is pattern learning from examples.",
            "Features are the measurable inputs used by a model to make decisions.",
            "Labels are the correct answers used in supervised learning.",
            "A model can memorize training data instead of learning a general rule.",
            "Evaluation must happen on new data, not just the same data used for training.",
        ],
        "teaching_frames": [
            "teaching by examples instead of hard-coded rules",
            "student practice sheets for training data",
            "input features flowing into a prediction box",
            "fitting a curve without hugging every noisy point",
        ],
        "beginner_examples": [
            "spam email filtering",
            "movie recommendations",
            "predicting house prices",
            "detecting risky transactions",
        ],
        "worked_examples": [
            "Use house size, location, and rooms to predict price.",
            "Use email words and sender patterns to classify spam versus not spam.",
            "Group customers by behavior when no labels are given.",
        ],
        "common_misconceptions": [
            "More data always guarantees a good model",
            "A model understands meaning exactly like a human",
            "Training accuracy alone proves the model is good",
            "Machine learning can fix poor problem framing automatically",
        ],
        "quick_checks": [
            "Why do we split data into training and testing parts?",
            "What is overfitting in simple language?",
            "What is the role of features in a model?",
        ],
        "practice_prompts": [
            "Explain supervised learning using a classroom analogy.",
            "Describe a dataset you could use for house-price prediction.",
            "Give one reason a model might perform well in training but badly in real use.",
        ],
        "real_world_links": [
            "fraud detection",
            "search ranking",
            "voice assistants",
            "medical risk prediction",
        ],
        "detail_ladder": {
            "basic": "Machine learning helps computers improve by learning from examples.",
            "intermediate": "A model studies training data, learns useful patterns, and uses them to make predictions on new examples.",
            "advanced": "Reliable machine learning depends on data quality, feature design, evaluation, fairness checks, generalization, and understanding the business cost of mistakes.",
        },
    },
    "javascript es6+": {
        "canonical_topic": "JavaScript ES6+",
        "aliases": ["javascript", "js", "es6", "modern javascript", "react js basics"],
        "overview": "JavaScript is the language of the web, and ES6+ introduced modern syntax that makes code cleaner, safer, and easier to organize.",
        "why_it_matters": "It powers browser interactivity, frontend frameworks, many backend systems with Node.js, and a huge part of modern app development.",
        "core_ideas": [
            "let and const",
            "arrow functions",
            "objects and arrays",
            "destructuring",
            "template literals",
            "promises and async thinking",
        ],
        "learning_path": [
            {"title": "Why JavaScript matters", "goal": "Explain where JavaScript runs and why ES6+ made it easier to write modern code."},
            {"title": "Modern variable and function syntax", "goal": "Teach let, const, and arrow functions with simple comparisons to older style code."},
            {"title": "Working with objects and arrays", "goal": "Teach destructuring, spread syntax, and common collection patterns."},
            {"title": "Asynchronous thinking", "goal": "Introduce promises and async flow in beginner-friendly language."},
            {"title": "Mini app thinking and recap", "goal": "Combine the core features in one practical web example and summarize them."},
        ],
        "foundation_concepts": [
            "JavaScript often reacts to user events such as clicks, typing, and network responses.",
            "ES6+ focuses on cleaner syntax, clearer scope rules, and easier data handling.",
            "Objects group related properties and arrays store ordered collections.",
            "Async code handles things that finish later, like fetching data from a server.",
            "Modern syntax is not just shorter; it often makes intent clearer.",
        ],
        "teaching_frames": [
            "event-driven buttons and actions",
            "boxes for variable scope",
            "unpacking bags for destructuring",
            "waiting lines for async tasks",
        ],
        "beginner_examples": [
            "update text when a button is clicked",
            "map over an array of marks",
            "fetch data from an API and display it",
        ],
        "worked_examples": [
            "Convert a normal function into an arrow function and explain the syntax.",
            "Use destructuring to pull name and score from a student object.",
            "Fetch quiz data asynchronously and show a loading state.",
        ],
        "common_misconceptions": [
            "const means the object can never change internally",
            "Arrow functions are always identical to normal functions in behavior",
            "Async code runs faster just because it is asynchronous",
            "JavaScript only works in the browser",
        ],
        "quick_checks": [
            "When would you choose let instead of const?",
            "What does destructuring save you from writing repeatedly?",
            "Why do we need async handling when calling an API?",
        ],
        "practice_prompts": [
            "Create an object for a student and destructure two properties from it.",
            "Write an arrow function that doubles a number.",
            "Explain promises using a real-life waiting example.",
        ],
        "real_world_links": [
            "interactive dashboards",
            "single-page web apps",
            "real-time updates",
            "backend APIs with Node.js",
        ],
        "detail_ladder": {
            "basic": "JavaScript makes web pages interactive, and ES6+ gives it cleaner modern syntax.",
            "intermediate": "Modern JavaScript uses clearer variable scope, better collection handling, and asynchronous patterns to build dynamic applications.",
            "advanced": "Strong JavaScript work also involves module design, event-loop awareness, asynchronous control flow, state updates, and framework-friendly patterns.",
        },
    },
    "recursion": {
        "canonical_topic": "Recursion",
        "aliases": ["recursive functions", "recursive thinking"],
        "overview": "Recursion solves a problem by defining the solution in terms of a smaller version of the same problem.",
        "why_it_matters": "It is central to tree traversal, divide-and-conquer algorithms, parsing, and many elegant problem-solving patterns.",
        "core_ideas": [
            "base case",
            "recursive step",
            "problem reduction",
            "call stack",
            "tracing execution",
        ],
        "learning_path": [
            {"title": "Big picture of recursion", "goal": "Define recursion in a beginner-friendly way and explain when it is useful."},
            {"title": "Base case and stopping", "goal": "Show why every recursive solution needs a clear stopping condition."},
            {"title": "Recursive reduction", "goal": "Explain how each call shrinks the original problem."},
            {"title": "Tracing a full example", "goal": "Walk through one recursive example slowly so the call stack becomes visible."},
            {"title": "Mistakes and recap", "goal": "Address infinite recursion, stack growth, and when iteration may be simpler."},
        ],
        "foundation_concepts": [
            "A recursive function must know when to stop and how to make progress.",
            "The function works on a smaller version of the same problem each time.",
            "Each call waits for the smaller call to finish, which creates stack behavior.",
            "Tracing values step by step is more important than memorizing the definition.",
            "Some problems feel natural in recursion because their structure is nested or repeating.",
        ],
        "teaching_frames": [
            "Russian dolls inside Russian dolls",
            "stairs counting down to zero",
            "folders inside folders",
            "a stack of pending tasks",
        ],
        "beginner_examples": [
            "factorial",
            "counting down numbers",
            "sum of numbers from 1 to n",
            "traversing nested folders",
        ],
        "worked_examples": [
            "Trace factorial of 4 from the first call to the final return.",
            "Use recursion to sum a list by shrinking it one element at a time.",
            "Walk a folder tree where each folder may contain subfolders.",
        ],
        "common_misconceptions": [
            "Recursion is always faster than loops",
            "The base case is optional if the pattern looks right",
            "Recursive code is automatically elegant and easy to debug",
            "The call stack has no practical cost",
        ],
        "quick_checks": [
            "What two ingredients must every recursive function have?",
            "Why does a base case prevent infinite recursion?",
            "What does it mean to reduce the problem size?",
        ],
        "practice_prompts": [
            "Explain factorial as repeated smaller versions of the same task.",
            "Write the recursive idea for summing numbers from 1 to n.",
            "Compare when recursion feels more natural than a loop.",
        ],
        "real_world_links": [
            "folder systems",
            "tree data traversal",
            "divide-and-conquer algorithms",
            "backtracking puzzles",
        ],
        "detail_ladder": {
            "basic": "Recursion solves a problem by repeating the same kind of step on a smaller part.",
            "intermediate": "A recursive function needs both a base case and a recursive step that moves closer to that base case.",
            "advanced": "Understanding recursion also means tracing call stacks, comparing iterative tradeoffs, and reasoning about time and space cost.",
        },
    },
}


def _normalize_topic(topic: str) -> str:
    return " ".join((topic or "").strip().lower().replace("-", " ").replace("_", " ").split())


def get_subject_knowledge(topic: str) -> Dict:
    normalized = _normalize_topic(topic)
    if not normalized:
        return {}

    direct = SUBJECT_DATASET.get(normalized)
    if direct:
        return direct

    for key, knowledge in SUBJECT_DATASET.items():
        aliases = [_normalize_topic(alias) for alias in knowledge.get("aliases", [])]
        candidates = [key, _normalize_topic(knowledge.get("canonical_topic", "")), *aliases]

        if any(candidate and (candidate == normalized or candidate in normalized or normalized in candidate) for candidate in candidates):
            return knowledge
    return {}


def _join_list(values: List[str], fallback: str = "none listed") -> str:
    cleaned = [value for value in values if value]
    return ", ".join(cleaned) if cleaned else fallback


def format_knowledge_context(topic: str) -> str:
    knowledge = get_subject_knowledge(topic)
    if not knowledge:
        return "No structured subject dataset found for this topic. Teach from fundamentals to detail using standard pedagogy, one worked example, one misconception, and one quick understanding check."

    ladder = knowledge.get("detail_ladder", {})
    learning_path = knowledge.get("learning_path", [])
    path_line = " | ".join(f"{idx + 1}. {step['title']}" for idx, step in enumerate(learning_path)) or "No learning path listed"

    return (
        f"Subject overview: {knowledge.get('overview', '')}\n"
        f"Why it matters: {knowledge.get('why_it_matters', '')}\n"
        f"Core ideas: {_join_list(knowledge.get('core_ideas', []))}\n"
        f"Foundation concepts to teach explicitly: {_join_list(knowledge.get('foundation_concepts', []))}\n"
        f"Recommended lesson path: {path_line}\n"
        f"Good teaching frames and analogies: {_join_list(knowledge.get('teaching_frames', []))}\n"
        f"Good beginner examples: {_join_list(knowledge.get('beginner_examples', []))}\n"
        f"Worked examples you can adapt: {_join_list(knowledge.get('worked_examples', []))}\n"
        f"Quick checks to ask: {_join_list(knowledge.get('quick_checks', []))}\n"
        f"Practice prompts to suggest: {_join_list(knowledge.get('practice_prompts', []))}\n"
        f"Real-world links: {_join_list(knowledge.get('real_world_links', []))}\n"
        f"Common misconceptions to correct: {_join_list(knowledge.get('common_misconceptions', []))}\n"
        f"Basic level: {ladder.get('basic', '')}\n"
        f"Intermediate level: {ladder.get('intermediate', '')}\n"
        f"Advanced level: {ladder.get('advanced', '')}"
    ).strip()
