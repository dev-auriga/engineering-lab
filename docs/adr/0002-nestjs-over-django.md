# 0002: NestJS for the backend

Status: Accepted (assumptions to verify in Q3)
Date: 2026-12-07

## Context
So far I've only consumed APIs from the front end. Next I want to build a real backend:
replace `mock-api` with one where I design the APIs myself for different cases.
That is the step from "front-end only" to "front-end focused full-stack".

I considered Django, which I've used, but I prefer NestJS. It's the same language as my
front end, so I can spend my effort on backend concepts instead of a new language.

My L&D goals aren't tied to a specific technology, so either stack would satisfy them.

## What matters to me (decision criteria)
- Move from front-end only to front-end focused full-stack quickly.
- One language across the stack.
- L&D goals are met (they don't name a technology).
- Learn and grow.

## Options
- **NestJS**
  - Built with and fully supports TypeScript, while still letting you write plain JavaScript.
  - Suits projects "from a small API in one file to enterprise-grade systems with many teams."
  - Gives an "out-of-the-box application architecture," "heavily inspired by Angular." Uses Express by default.
  - (Source: https://docs.nestjs.com)
- **Django + DRF**
  - "A high-level Python web framework that encourages rapid development and clean, pragmatic design."
    (Source: https://www.djangoproject.com/)
  - Comes with an automatic admin interface, an object-relational mapper and a template system.
    (Source: https://www.djangoproject.com/)
  - Calls its own structure "MTV" (model, template, view), a loose take on MVC.
    (Source: https://docs.djangoproject.com/en/stable/faq/general/)
- **Express only** (what `mock-api` uses today)
  - "Fast, unopinionated, minimalist web framework for Node.js."
  - "A thin layer of fundamental web application features," meant to be extended with middleware modules.
  - (Source: https://expressjs.com)

## Comparison
| Criterion | NestJS | Django + DRF | Express only |
| --- | --- | --- | --- |
| Front-end → full-stack quickly | Same language as my React code; only backend concepts are new | New language (Python) and a new framework | Same language; I design the structure myself |
| One language across the stack | Yes, TypeScript | No, Python | Yes, TypeScript |
| L&D goals (not tied to a tech) | Fits | Fits | Fits, but teaches less structure (assumption) |
| Learn and grow | Built-in structure, Angular-style (docs) | Admin, ORM and templates built in (docs) | Fundamentals directly, little structure |

Nest and Django tie on most rows. What separates them is the language, so that is my real reason.

## Decision
Use NestJS for the Q3 backend, replacing `mock-api` step by step.

**Why:**
- Same language as my front end, so the jump to full-stack is smaller.
- Built-in structure (modules, dependency injection, validation) teaches patterns that Express alone leaves me to invent.
- It runs on Express by default, so what I learned from `mock-api` still applies.

## Consequences
**Good:**
- Types and tooling can be shared with the React front end.
- I can port `mock-api` one route at a time.
- The patterns I learn (layering, dependency injection) apply beyond Nest.

**Costs / risks:**
- Steeper start than plain Express (decorators, dependency injection, modules), so early progress will be slower.
- More structure than `mock-api` needs today, so small endpoints risk being over-engineered.
- Python-based data and ML work would still need a second stack.

## Assumptions and unknowns
**Assumptions** (I believe these but haven't verified them):
- TypeScript on both sides really speeds me up, and isn't just comfortable.
  *Check in Q3:* build one vertical slice (CRUD, auth, validation) and compare the time with my estimate.
- Frontend-leaning full-stack roles prefer people who know a JS/TS backend. (My observation.)
- The overall backend job market is wider for Python/Django than for Node/Nest.
  *Check for both:* read 20 frontend-leaning full-stack job posts and count Node/Nest versus Django mentions.
- Moving from `mock-api` can be incremental, because Nest runs on Express.
  *Check:* port one existing route into Nest and note what breaks.
- DRF is the usual way to build APIs on Django. (I haven't read its docs yet.)
- Nest also works well at a small size, as its docs claim. *Check in Q3.*

**Unknowns:**
- How much time would Django's built-in admin, ORM and migrations save, compared with assembling an ORM and auth in Nest?
- Is Nest's structure worth the extra code at `mock-api`'s current size?
- Would learning routing, middleware and auth directly on Express teach me more than behind Nest's abstractions?
- Which stack do other teams or the platform team at Auriga run in production?

## Revisit when
- My L&D goals or the platform team move to Python/Django, or the goals require Python/ML skills.
- A production need appears that Nest handles poorly, such as admin tooling where Django's built-in admin would save a lot of time.