#!/usr/bin/env bash
# Publish or remove the docs preview of one pull request.
# Used by .github/workflows/deploy-docs-pr.yml and docs-pr-cleanup.yml:
#
#   DOCS_BUCKET=... DOCS_DISTRIBUTION_ID=... bash infra/scripts/publish-pr-preview.sh publish <pr-number> [build dir]
#   DOCS_BUCKET=... DOCS_DISTRIBUTION_ID=... bash infra/scripts/publish-pr-preview.sh remove  <pr-number>
#
# DOCS_DISTRIBUTION_ID is the preview distribution (DOCS_NEXT_DISTRIBUTION_ID). The preview
# lives at s3://<bucket>/next/pr/<number>/, served at <preview host>/pr/<number>/. The build
# must have been made with DOCS_BASE_URL=/pr/<number>/. The role used (PrPreviewRole) can
# only write under next/pr/, so this script cannot reach anything else even if it is edited.
set -euo pipefail

: "${DOCS_BUCKET:?DOCS_BUCKET is not set (stack output BucketName)}"
: "${DOCS_DISTRIBUTION_ID:?DOCS_DISTRIBUTION_ID is not set (stack output PreviewDistributionId)}"
ACTION="${1:-}"
PR="${2:-}"
[[ "$PR" =~ ^[1-9][0-9]{0,8}$ ]] || { echo "✖ pull request number expected, got '$PR'" >&2; exit 1; }
DEST="s3://$DOCS_BUCKET/next/pr/$PR"

invalidate() {
  local id
  id=$(aws cloudfront create-invalidation \
    --distribution-id "$DOCS_DISTRIBUTION_ID" \
    --paths "/pr/$PR/*" \
    --query 'Invalidation.Id' --output text)
  echo "Invalidation $id started for /pr/$PR/*."
}

case "$ACTION" in
  publish)
    BUILD_DIR="${3:-apps/docs/build}"
    for file in index.html 404.html; do
      [ -f "$BUILD_DIR/$file" ] || { echo "✖ $BUILD_DIR/$file missing: build the docs first" >&2; exit 1; }
    done
    # One sync is enough here: a preview has no long-lived tabs to keep old bundles for.
    aws s3 sync "$BUILD_DIR" "$DEST" \
      --delete \
      --cache-control 'public, max-age=0, s-maxage=31536000, must-revalidate' \
      --only-show-errors
    invalidate
    echo "Uploaded $BUILD_DIR to $DEST."
    ;;
  remove)
    aws s3 rm "$DEST/" --recursive --only-show-errors
    invalidate
    echo "Removed $DEST/."
    ;;
  *)
    echo "usage: publish-pr-preview.sh publish|remove <pr-number> [build dir]" >&2
    exit 1
    ;;
esac
