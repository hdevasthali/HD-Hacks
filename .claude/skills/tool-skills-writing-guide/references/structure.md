# Skill Writing - Structure & Conventions

How to organize skills using the **tech-first** strategy: technology as the top-level organizer, topics as references within.

## Directory Structure

```
.cursor/skills/
├── code-shared/                # Technology-agnostic (base rules)
│   ├── SKILL.md                # Router + description (~50 lines max)
│   └── references/
│       ├── <topic>.md          # Topic-specific rules in pseudocode
│       └── project.md          # Project-specific overrides (optional)
├── code-<technology>/          # Technology name in kebab-case, prefixed with code-
│   ├── SKILL.md                # Router + description (~50 lines max)
│   └── references/
│       ├── <topic>.md          # Topic-specific rules for this technology
│       └── project.md          # Project-specific overrides (optional)
└── tool-skills-writing-guide/   # Tool skill for creating skills
    ├── SKILL.md
    └── references/
```

## Naming Conventions

### Skill Folders (Code Skills)

| Rule | Correct | Incorrect |
|------|---------|-----------|
| Prefix code skills with `code-` | `code-java`, `code-typescript-effect` | ~~`java`~~, ~~`typescript-effect`~~ |
| Use kebab-case after prefix | `code-typescript-effect` | ~~`code-effectTs`~~, ~~`code-Effect_TS`~~ |
| Be specific and descriptive | `code-typescript-effect` | ~~`code-typescript`~~, ~~`code-ts`~~ |
| Use `code-shared` for tech-agnostic | `code-shared` | ~~`code-default`~~, ~~`code-general`~~, ~~`code-common`~~ |

### Reference Files (Topics)

| File | Purpose | Required |
|------|---------|----------|
| `<topic>.md` | Rules for a specific topic within this technology | Per topic |
| `project.md` | Project-specific overrides | Optional |

### Topic File Names

Use these consistent topic identifiers across all technology skills:

| Topic | Filename |
|-------|----------|
| Error Handling | `error-handling.md` |
| Logging | `logging.md` |
| Naming Conventions | `naming-conventions.md` |
| Security | `security.md` |
| Testing | `testing.md` |
| API Design | `api-design.md` |
| Authorization | `authorization.md` |
| Database | `database.md` |

### Technology Folder Names

Use these consistent identifiers (all prefixed with `code-`):

| Technology | Folder Name |
|------------|-------------|
| Technology-agnostic | `code-shared` |
| Java | `code-java` |
| TypeScript + Effect | `code-typescript-effect` |
| Python | `code-python` |
| Go | `code-go` |
| Rust | `code-rust` |
| Node.js | `code-nodejs` |
| React | `code-react` |

## SKILL.md Template (Technology Skill)

```markdown
---
name: code-<technology>
description: <Technology>-specific coding patterns for <topics>. Use when writing <technology> code.
---

# <Technology>

<Technology>-specific rules that supplement the general coding patterns.

## Load Rules

1. **Always read the corresponding `code-shared/` reference first** for base rules on the same topic.

2. **Then read the technology-specific reference**:

| Topic | Reference | Purpose |
|-------|-----------|---------|
| Error Handling | [error-handling.md](references/error-handling.md) | <Tech> error handling patterns |
| Testing | [testing.md](references/testing.md) | <Tech> test patterns |

Technology-specific rules add to and override shared rules.
```

## SKILL.md Template (Shared Skill)

```markdown
---
name: code-shared
description: Technology-agnostic coding patterns for <topics>. Use when writing code in any language.
---

# Shared Coding Patterns

Technology-agnostic rules that apply regardless of language or framework.

## References

| Topic | Reference | Purpose |
|-------|-----------|---------|
| Error Handling | [error-handling.md](references/error-handling.md) | Validation, propagation, safe failures |
| Testing | [testing.md](references/testing.md) | Test structure, assertions, mocking |

Read the reference matching the topic you're working on.
```

## Reference File Templates

### Shared Topic Reference Template

```markdown
# <Topic> - Shared

Technology-agnostic rules for <topic>.

## 1. First Rule Title

Description of the rule.

```pseudo
// Example in pseudocode
```

## 2. Second Rule Title

Description of the rule.

...
```

### Technology-Specific Topic Reference Template

```markdown
# <Topic> - <Technology>

<Technology>-specific rules for <topic>. These supplement the shared rules.

## 1. First Tech-Specific Rule

Description with technology-specific example.

```<language>
// Example in actual language
```

...
```

### project.md Template

```markdown
# <Technology> - Project Overrides

Project-specific rules that override technology and shared rules.

## Overrides

- **<Topic> Override**: New behavior for this project

## Additions

- New rule specific to this project
```

## Precedence

```
project.md > code-<technology>/<topic>.md > code-shared/<topic>.md
```

1. **code-shared/<topic>.md**: Always loaded first (base rules)
2. **code-<technology>/<topic>.md**: Loaded based on technology (adds/overrides shared)
3. **project.md**: Loaded if exists (overrides everything)

## Adding a New Technology

1. Create `code-<technology>/SKILL.md` following the template
2. Create `code-<technology>/references/<topic>.md` for each topic
3. Reference the corresponding `code-shared/` topic for base rules

## Adding a New Topic to Existing Technology

1. Create `code-<technology>/references/<new-topic>.md`
2. Update `code-<technology>/SKILL.md` router table
3. If topic is cross-technology, also add to `code-shared/references/<new-topic>.md`

## Adding a New Topic Across All Technologies

1. Create `code-shared/references/<topic>.md` with tech-agnostic base rules
2. Create `code-<technology>/references/<topic>.md` for each technology that needs specific rules
3. Update all affected SKILL.md router tables

## Adding Project Overrides

1. Create `code-<technology>/references/project.md`
2. Document only rules that differ from the technology or shared rules
3. Mark overrides clearly with the topic and rule being overridden

## Anti-Patterns to Avoid

| Anti-Pattern | Why It's Wrong |
|--------------|----------------|
| `error-handling/java.md` | Topic as top-level folder (use tech-first) |
| `java/error-handling.md` | Missing `code-` prefix |
| `my-team-rules/` | Vague, not a technology |
| `utils/` | Not specific |
| `EffectTS/` | Wrong case (should be kebab-case) |
| `effect_ts/` | Wrong separator (use hyphen, not underscore) |
| Duplicating shared rules in tech files | Tech files should only add/override |
| SKILL.md with actual rules | SKILL.md is router only, rules go in references |
