#!/usr/bin/env bash
# Publishes live/ to its own branch as one commit without history, so refreshes pile up nowhere.
#
# Run it before a new README gets to the default branch: the images a page links to have to be there first. For the same
# reason an old image stays in the branch while the README that is published now mentions it, and goes away with the run after.
set -euo pipefail

branch=$1
default=$(git ls-remote --symref origin HEAD | sed -n 's|^ref: refs/heads/\(.*\)\tHEAD$|\1|p')
if [[ $branch == "$default" ]]; then
  echo "Refusing to overwrite $branch, the default branch" >&2
  exit 1
fi

# The new content of the branch is put together in an index of its own, away from the working copy.
GIT_INDEX_FILE=$(mktemp -d)/index
export GIT_INDEX_FILE

published=""
exists=$(git ls-remote origin "refs/heads/$branch")
if [[ -n $exists ]]; then
  git fetch --quiet origin "refs/heads/$default"
  readme=$(git show FETCH_HEAD:README.md)
  git fetch --quiet origin "refs/heads/$branch"
  published=$(git rev-parse "FETCH_HEAD^{tree}")
  git read-tree "$published"
  while IFS= read -r file; do
    [[ $readme == *"/$branch/$file"* ]] || git rm --quiet --cached -- "$file"
  done < <(git ls-files)
fi
git add --force --ignore-removal live

tree=$(git write-tree)
if [[ $tree == "$published" ]]; then
  echo "Nothing changed"
  exit 0
fi
commit=$(git commit-tree "$tree" -m "chore(profile): refresh live images")
git push --quiet --force origin "$commit:refs/heads/$branch"
git ls-tree -r --name-only "$commit"
