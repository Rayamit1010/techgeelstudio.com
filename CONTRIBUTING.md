# Contributing to TechGeekStudio

Thank you for your interest in contributing! 🎉

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Convention](#commit-convention)
- [Pull Request Process](#pull-request-process)

---

## 📜 Code of Conduct

This project adheres to a standard of respectful, professional collaboration. All contributors are expected to:

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Gracefully accept constructive criticism
- Focus on what is best for the community

---

## 🛠️ How to Contribute

### Reporting Bugs
1. Check the [existing issues](https://github.com/Rayamit1010/techgeelstudio.com/issues) first
2. Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md)
3. Include as much detail as possible

### Suggesting Features
1. Check if a similar feature has already been requested
2. Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md)
3. Explain the problem your feature would solve

### Submitting Code
1. Fork the repository
2. Create a feature branch from `main`
3. Make your changes following the coding standards below
4. Write or update tests if applicable
5. Submit a Pull Request

---

## 💻 Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/techgeelstudio.com.git
cd techgeelstudio.com

# Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

---

## 📐 Coding Standards

### Frontend (TypeScript / Next.js)
- Use TypeScript — no `any` types
- Follow the existing component structure
- Use Tailwind CSS for styling (no inline styles)
- Use Framer Motion for animations
- All API calls go through `lib/api.ts`
- Run `npx tsc --noEmit` before committing — zero errors required

### Backend (PHP / Laravel)
- Follow PSR-12 coding standards
- Use Laravel conventions (Eloquent, Form Requests, Resource Controllers)
- Add validation to all request inputs
- Return consistent JSON responses
- Never commit `.env` files or credentials

---

## 📝 Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): short description

Types:
  feat      New feature
  fix       Bug fix
  docs      Documentation only
  style     Formatting, no logic change
  refactor  Code restructure, no feature change
  perf      Performance improvement
  test      Adding or fixing tests
  chore     Build process, tooling

Examples:
  feat(dashboard): add lead export to CSV
  fix(chatbot): handle empty API response gracefully
  docs(readme): update deployment instructions
  refactor(api): extract lead scoring to service class
```

---

## 🔀 Pull Request Process

1. **Branch naming:** `feature/your-feature`, `fix/bug-description`, `docs/update-readme`
2. **Keep PRs focused** — one feature or fix per PR
3. **Fill out the PR template** completely
4. **No secrets** — never include `.env` files, API keys, or passwords
5. **Pass CI checks** — TypeScript must compile, Laravel tests must pass
6. **Request review** — tag `@Rayamit1010` for review

---

## ❓ Questions?

Open a [GitHub Discussion](https://github.com/Rayamit1010/techgeelstudio.com/discussions) or email **hello@techgeekstudio.com**
