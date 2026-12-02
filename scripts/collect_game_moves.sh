#!/usr/bin/env bash
set -euo pipefail

if [[ -z "$(git ls-tree HEAD game/turns)" ]]; then
  exit 0
fi

commits=$(gh api "repos/$GITHUB_REPOSITORY/commits?sha=$(git rev-parse HEAD)&path=game/turns&per_page=100" \
  --paginate --jq '.[] | select(.author.login == "minggure" or .author.login == "ehdduddl") | [.sha, .author.login] | @tsv')
while IFS=$'\t' read -r sha player; do
  [[ "$sha" =~ ^[a-f0-9]{40}$ ]] || continue
  mapfile -t paths < <(git -c core.quotePath=false diff-tree --root --no-commit-id -r --diff-filter=A --name-only \
    "$sha" -- "game/turns/$player/")
  if (( ${#paths[@]} == 1 )); then
    printf '%s\t%s\t%s\n' "$sha" "$player" "${paths[0]}"
  fi
done < <(printf '%s\n' "$commits" | tac)
