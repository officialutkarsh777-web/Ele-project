# Directive: Publish this project to GitHub

## Goal
Keep the project folder under version control and publish it as a GitHub repository.

## Inputs
- Folder contents (website, Arduino sketch, assets, docs)
- Git identity (`user.name`, `user.email`)
- GitHub account or existing remote URL

## Tools
- `git` - local version control
- `gh` (GitHub CLI) - creates the remote repo, or use an existing remote URL from the user

## Steps
1. Check state: `git status`, `git remote -v`.
2. If no repo yet: `git init -b main`, then `git add -A` and `git commit -m "<message>"`.
3. Make sure secrets are not staged: `.env`, `credentials.json`, `token.json`, `.tmp/` are gitignored.
4. Create the remote and push:
   - With GitHub CLI: `gh repo create <name> --private|--public --source . --remote origin --push`
   - Or with an existing repo URL: `git remote add origin <url>` then `git push -u origin main`
5. Verify: `git remote -v` and `git log --oneline -1`.

## Edge cases
- `gh` not installed or not authenticated: ask the user to log in (`gh auth login`) or to provide a repo URL.
- Large binaries: the repo is ~9 MB, fine for GitHub. Do not commit `.tmp/`.
- Never force-push or rewrite history without explicit user confirmation.
