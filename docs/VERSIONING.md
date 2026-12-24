# Versioning

Versions look like `0.8.0`:

| Part | Goes up when | Example |
|---|---|---|
| First number | Old jobs or reports stop working. `1.0.0` comes after a real trial on everyday videos | `1.0.0` |
| Middle number | A function is added or changed | `0.9.0` |
| Last number | A bug is fixed or the documents improve | `0.8.1` |

The version is in `package.json`. The first two numbers are also in `bridge.mjs` as `SPEC`, and every report records them. A test fails if the two do not match.

## Releasing a change

1. Change one thing.
2. Add a test for it. For a bug, the test must fail before the fix.
3. Run `npm test`, then `node short-test.mjs --full`.
4. Keep the change only if accuracy is not worse.
5. Raise the version and add an entry to `CHANGELOG.md`: what changed and why.
6. Commit, tag and push:

```powershell
git add .
git commit -m "0.8.1: short description"
git tag v0.8.1
git push origin main --tags
```

## Going back

```powershell
git switch --detach v0.8.0
```

`git switch main` returns to the newest version.
