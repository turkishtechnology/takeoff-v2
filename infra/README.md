# Docs hosting on AWS

The docs site (`apps/docs`) is a static Docusaurus build served from a private
S3 bucket through CloudFront. This folder is the CDK app that creates it. The
site content is not deployed by CDK: `.github/workflows/deploy-docs.yml` builds
the docs and uploads them with `scripts/publish-site.sh`. The Release workflow
calls it on `develop` right after a successful npm publish; it can also be run
by hand on `develop`.

```
browser ──HTTPS──> CloudFront ──OAC──> S3 (private)
                    ├─ viewer-request function: /x and /x/ → /x/index.html
                    ├─ 403/404 from S3 → /404.html with status 404
                    └─ security headers (HSTS, nosniff, SAMEORIGIN, referrer policy)

GitHub Actions (release on develop) ──OIDC──> DeployRole ──> s3 sync + invalidation
```

The stack holds no secrets and no Lambda functions. Every resource carries the
tag `Project=<projectTag>` so it can be told apart from other projects in the
same account (activate the tag under Billing → Cost allocation tags to split the
bill).

### Develop preview (optional)

Set `preview` in `infra/config.json` to also publish the docs of the latest
`develop` (not the last release) on a second host such as
`next.v2.takeoffui.com`. It is a second CloudFront distribution over the `next/`
prefix of the same bucket, with `X-Robots-Tag: noindex`;
`.github/workflows/deploy-docs-next.yml` builds and uploads it on every docs
push to `develop`. The production publish never deletes `next/`.

1. ACM certificate in us-east-1 that covers the preview name (add it to the
   production certificate as a second name, or request a new one).
2. Add `preview` to `config.json`, `pnpm --filter infra diff`, then `deploy`.
3. DNS: CNAME the preview name to the `PreviewCloudFrontDomain` output.
4. Repository variables: `DOCS_NEXT_DISTRIBUTION_ID` (`PreviewDistributionId`)
   and `DOCS_NEXT_URL` (`PreviewSiteUrl`). The workflow is skipped until the
   first one is set.

### Pull request previews (needs the develop preview)

With `preview` set, every pull request from this repository that touches the
docs or `packages/` is also published at `<preview host>/pr/<number>/` (e.g.
`https://next.v2.takeoffui.com/pr/123/`) and gets a comment with the link. It
uses the same distribution and bucket as the develop preview, under the
`next/pr/<number>/` prefix, so there is no extra certificate, DNS record or
distribution. `deploy-docs-pr.yml` builds and uploads on every push to the pull
request, `docs-pr-cleanup.yml` deletes it when the pull request closes, and a
bucket lifecycle rule expires anything left under `next/pr/` after 30 days.

Who can publish: a second IAM role, `PrPreviewRole`, trusts the OIDC subject
`repo:<repository>:pull_request`. It can only write under `next/pr/` and
invalidate the preview distribution; it cannot touch production, the develop
preview or the stack. `DeployRole` (production, `develop` only) is unchanged.
Fork pull requests get no preview: GitHub gives them no OIDC token. Anyone who
can push a branch to this repository can change the workflow on their branch, so
treat the role's permissions, not the workflow, as the boundary: the worst a
branch can do is write or delete other pull requests' previews.

After the stack is deployed, set the repository variable
`DOCS_PR_PREVIEW_ROLE_ARN` (output `PrPreviewRoleArn`); the workflows are
skipped until it exists. `AWS_REGION`, `DOCS_BUCKET`,
`DOCS_NEXT_DISTRIBUTION_ID` and `DOCS_NEXT_URL` are the ones the develop preview
already uses.

### Moving an existing stack off `main`

Stacks deployed before the docs deploy moved to the Release workflow trust
`refs/heads/main`. Set `"branch": "develop"` in `infra/config.json`, then
`pnpm --filter infra diff` (only the DeployRole trust policy should change) and
`pnpm --filter infra deploy`. Until then, the OIDC step of the deploy fails. Not
needed with `oidcProvider: "none"` (access key, no branch check).

## One-time setup

You need AWS CLI credentials with admin rights on the target account
(`aws sts get-caller-identity` must work).

1. **Config**: `cp infra/config.example.json infra/config.json` and fill it in.
   `config.json` is git-ignored because it holds the account's certificate ARN.
   Leave `domain` out on the first deploy if the certificate is not issued yet;
   the site then runs on its `*.cloudfront.net` name.
2. **Certificate** (for the custom domain): AWS Console → Certificate Manager,
   region **us-east-1** (CloudFront only reads certificates from there) →
   Request a public certificate for the domain name, DNS validation. Add the
   CNAME it shows at the DNS provider, wait for _Issued_, and put the ARN in
   `domain.certificateArn`.
3. **GitHub OIDC provider**: an account has at most one provider for
   `token.actions.githubusercontent.com`. Use `"oidcProvider": "create"` if the
   account has none, or its ARN if another stack already made it. `"none"` is
   the fallback for an account whose service control policy forbids OIDC
   providers: the stack then creates an IAM user with the same rights, and you
   create its access key by hand in the console.
4. **CDK bootstrap** (once per account and region; skip if `CDKToolkit` already
   exists in CloudFormation):
   ```bash
   pnpm --filter infra cdk bootstrap aws://<ACCOUNT_ID>/<region>
   ```
5. **Deploy the stack**:
   ```bash
   pnpm --filter infra diff     # review
   pnpm --filter infra deploy   # writes infra/cdk-outputs.json
   ```
6. **DNS**: at the DNS provider, add a CNAME from the domain name to the
   `CloudFrontDomain` output.
7. **GitHub**: in the repository settings, Actions variables (all from the
   outputs): `AWS_REGION`, `DOCS_BUCKET`, `DOCS_DISTRIBUTION_ID`,
   `DOCS_SITE_URL` (`SiteUrl`), and `DOCS_DEPLOY_ROLE_ARN`. Actions secret:
   `ALGOLIA_SEARCH_API_KEY` (the search-only key). With `oidcProvider: "none"`,
   skip `DOCS_DEPLOY_ROLE_ARN` and set the `AWS_ACCESS_KEY_ID` /
   `AWS_SECRET_ACCESS_KEY` secrets from the user's access key.
8. **First upload**: run the _Deploy docs_ workflow on `develop` (Actions →
   Deploy docs → Run workflow), or from a laptop:
   ```bash
   pnpm turbo build --filter=@turkish-technology/spar
   DOCS_SITE_URL=<SiteUrl> ALGOLIA_SEARCH_API_KEY=<key> pnpm --filter docs build
   DOCS_BUCKET=<BucketName> DOCS_DISTRIBUTION_ID=<DistributionId> bash infra/scripts/publish-site.sh
   ```
9. **Algolia**: point the crawler at the new host (start URL, sitemap, and the
   domain verification that `apps/docs/static/robots.txt` carries) and recrawl.

## Caching

`publish-site.sh` sets the cache headers per object:

| Objects                          | Cache-Control                                           |
| -------------------------------- | ------------------------------------------------------- |
| `assets/**` (content-hashed)     | `public, max-age=31536000, immutable`                   |
| everything else (pages, sitemap) | `public, max-age=0, s-maxage=31536000, must-revalidate` |

Browsers revalidate pages on every visit; CloudFront keeps them until the
invalidation that each deploy ends with. Old hashed bundles are never deleted,
so a tab opened before a deploy keeps working.

## Changing the stack

Edit `lib/docs-stack.ts`, then `pnpm --filter infra test`, `diff` and `deploy`.
Deleting the stack keeps the bucket (empty it and delete it by hand if that is
the intent).
