# Edda – website preview

Public preview of the modernised edda.lu front-end (variants A and B). This is **not** the official website.

- Preview: https://gatieng.github.io/edda-preview/ (opens variant B; the bar at the bottom switches to variant A)
- Static site served by GitHub Pages from the `main` branch (root folder). No build step on GitHub.
- Forms are a visual preview only: nothing is sent.

## Update the preview

```bash
python3 tools/build.py /path/to/edda-lifting-v2   # copies variants A and B + resources, checks every local path
git add -A && git commit -m "Update preview" && git push
```

GitHub Pages republishes automatically about a minute after the push.
