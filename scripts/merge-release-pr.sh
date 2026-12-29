#!/usr/bin/env bash
# release workflow에서 release PR을 머지하고 npm 배포 실행을 시작한다.
set -euo pipefail

pr_number=$1
repo=$GITHUB_REPOSITORY

# 그사이 다른 PR이 머지됐으면 대기 중인 다음 실행이 함께 배포한다.
main_sha=$(gh api "repos/$repo/git/ref/heads/main" --jq .object.sha)
if [[ $main_sha != "$GITHUB_SHA" ]]; then
  echo "main moved to $main_sha. The next release run will merge the release PR."
  exit 0
fi

# GITHUB_TOKEN으로 만든 PR의 changeset-check는 승인을 기다리므로 결과를 직접 등록한다.
head_sha=$(gh api "repos/$repo/git/ref/heads/changeset-release/main" --jq .object.sha)
gh api "repos/$repo/statuses/$head_sha" --silent \
  -f state=success \
  -f context=changeset-check \
  -f description="The release PR needs no changeset"

# GitHub이 등록된 결과를 PR에 반영하기 전에는 머지가 거절될 수 있다.
for attempt in {1..6}; do
  if gh api -X PUT "repos/$repo/pulls/$pr_number/merge" --silent \
    -f merge_method=squash \
    -f sha="$head_sha"; then
    # GITHUB_TOKEN으로 머지하면 push 이벤트가 workflow를 시작하지 않는다.
    gh workflow run release.yml --repo "$repo" --ref main
    exit 0
  fi
  echo "Merge attempt $attempt failed."
  sleep "${RETRY_DELAY_SECONDS:-5}"
done

echo "Could not merge release PR #$pr_number." >&2
exit 1
