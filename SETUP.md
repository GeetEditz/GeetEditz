# Publishing the profile README

## 1. Review the page

The username is already set to `GeetEditz`. Read through `README.md` once:
everything in it becomes public, including your email address.

## 2. Create the repository

Go to https://github.com/new

- Repository name: exactly `GeetEditz`
- Visibility: **Public**
- Do **not** add a README, .gitignore or licence (the repo must start empty)

## 3. Push

Your commit email is public. To keep your address private, copy the
`...@users.noreply.github.com` address from
https://github.com/settings/emails and use it below.

```powershell
git init -b main
git config user.email "<your-noreply-address>"
git add .
git status          # NEW_DP.jpeg must NOT be listed
git commit -m "Add profile README"
git remote add origin https://github.com/GeetEditz/GeetEditz.git
git push -u origin main
```

## 4. Check your profile

Open `https://github.com/GeetEditz`. No GitHub Actions setup is needed.

## If the streak card doesn't load

It comes from a free public service. Wait and refresh, or delete its
`<picture>` block from `README.md`.

## Changing the photo

`assets/avatar.png` is the published image. `NEW_DP.jpeg` is ignored by git.
