import * as cdk from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import type { DocsConfig } from './config.ts';

const GITHUB_OIDC_HOST = 'token.actions.githubusercontent.com';

/** Prefix of the `develop` preview inside the site bucket (scripts/publish-site.sh DOCS_PREFIX). */
export const PREVIEW_PREFIX = 'next';

/** Per-pull-request previews live under `next/pr/<number>/`, i.e. at `/pr/<number>/` on the preview host. */
export const PR_PREVIEW_PREFIX = `${PREVIEW_PREFIX}/pr`;

/** Days before an untouched pull request preview is expired (safety net; the workflow deletes it on close). */
export const PR_PREVIEW_EXPIRY_DAYS = 30;

/**
 * Docusaurus writes every route as `<route>/index.html` and links to it without the
 * trailing slash. S3 has no directory index, so map both `/x` and `/x/` to `/x/index.html`.
 * Paths whose last segment has a dot are files and pass through. Exported for the test.
 */
export const REWRITE_FUNCTION_CODE = `
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (uri.lastIndexOf('.') < uri.lastIndexOf('/')) {
    request.uri = uri + '/index.html';
  }
  return request;
}`;

/**
 * Content-Security-Policy, sent as Report-Only first: the browser logs what it would block
 * (DevTools console, "Content-Security-Policy-Report-Only") and blocks nothing, so a missing
 * source shows up as a console message instead of a broken page.
 *
 * Why each source is there:
 * - script `'unsafe-inline'`: Docusaurus inlines the color-mode / theme bootstrap script.
 * - script `'unsafe-eval'`: the live code examples (react-live) compile and run code at runtime.
 * - style `'unsafe-inline'`: Docusaurus and the components set inline styles.
 * - fonts.googleapis.com / fonts.gstatic.com: the JetBrains Mono stylesheet in docusaurus.config.ts.
 * - algolia hosts: DocSearch queries (`<app id>-dsn.algolia.net` and its fallbacks).
 * - img `https:` + `data:`: README badges, avatars and inline SVG in the examples.
 * - worker `blob:`: 3D / canvas helpers create blob workers.
 * Exported for the test.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.algolia.net https://*.algolianet.com https://*.algolia.io",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export interface DocsStackProps extends cdk.StackProps {
  config: DocsConfig;
}

export class DocsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: DocsStackProps) {
    super(scope, id, props);
    const { config } = props;

    // The build is reproducible from git, so no versioning. RETAIN (the default) still
    // keeps the bucket if the stack is deleted by mistake.
    const bucket = new s3.Bucket(this, 'SiteBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
      // Safety net for pull request previews whose cleanup run never happened. Scoped to the
      // PR prefix: production and the develop preview are never expired.
      lifecycleRules: config.preview
        ? [
            {
              id: 'ExpirePullRequestPreviews',
              prefix: `${PR_PREVIEW_PREFIX}/`,
              expiration: cdk.Duration.days(PR_PREVIEW_EXPIRY_DAYS),
              abortIncompleteMultipartUploadAfter: cdk.Duration.days(1),
            },
          ]
        : undefined,
    });

    const rewrite = new cloudfront.Function(this, 'IndexRewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: 'Serve /x and /x/ from /x/index.html',
      code: cloudfront.FunctionCode.fromInline(REWRITE_FUNCTION_CODE),
    });

    // The CSP is Report-Only on purpose: the site loads Algolia, Google Fonts and runs live
    // code examples, and an enforced wrong policy breaks pages silently. Switch it to an
    // enforced `securityHeadersBehavior.contentSecurityPolicy` once the console is quiet
    // on every page. The rest mirrors the old nginx config.
    const headers = new cloudfront.ResponseHeadersPolicy(this, 'SecurityHeaders', {
      comment: 'Takeoff docs security headers',
      customHeadersBehavior: {
        customHeaders: [{ header: 'Content-Security-Policy-Report-Only', value: CONTENT_SECURITY_POLICY, override: true }],
      },
      securityHeadersBehavior: {
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.SAMEORIGIN, override: true },
        referrerPolicy: {
          referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
          override: true,
        },
        strictTransportSecurity: {
          accessControlMaxAge: cdk.Duration.days(365),
          includeSubdomains: false,
          override: true,
        },
      },
    });

    // Without s3:ListBucket, OAC turns a missing key into 403. Both become the site's
    // own 404 page with a real 404 status (the old nginx answered unknown paths with
    // 200 + index.html, which let the Algolia crawler index junk URLs).
    const notFound = (httpStatus: number): cloudfront.ErrorResponse => ({
      httpStatus,
      responseHttpStatus: 404,
      responsePagePath: '/404.html',
      ttl: cdk.Duration.minutes(1),
    });

    const distribution = new cloudfront.Distribution(this, 'Distribution', {
      comment: 'Takeoff docs',
      ...(config.domain
        ? {
            domainNames: [config.domain.name],
            certificate: acm.Certificate.fromCertificateArn(this, 'Certificate', config.domain.certificateArn),
            minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
          }
        : {}),
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: cloudfront.PriceClass.PRICE_CLASS_ALL,
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        // Honours the Cache-Control that scripts/publish-site.sh puts on each object.
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: headers,
        compress: true,
        functionAssociations: [{ function: rewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      errorResponses: [notFound(403), notFound(404)],
    });

    // Optional `develop` preview: its own distribution, so it has its own host, cache and
    // noindex header, and serves the `next/` prefix of the same bucket. The production
    // distribution never reads `next/` (it has no path into it), and publish-site.sh keeps
    // the production sync away from it.
    let previewDistribution: cloudfront.Distribution | undefined;
    if (config.preview) {
      const previewHeaders = new cloudfront.ResponseHeadersPolicy(this, 'PreviewSecurityHeaders', {
        comment: 'Takeoff docs preview: security headers + noindex',
        customHeadersBehavior: {
          customHeaders: [
            { header: 'Content-Security-Policy-Report-Only', value: CONTENT_SECURITY_POLICY, override: true },
            { header: 'X-Robots-Tag', value: 'noindex, nofollow', override: true },
          ],
        },
        securityHeadersBehavior: {
          contentTypeOptions: { override: true },
          frameOptions: { frameOption: cloudfront.HeadersFrameOption.SAMEORIGIN, override: true },
          referrerPolicy: {
            referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
            override: true,
          },
          strictTransportSecurity: {
            accessControlMaxAge: cdk.Duration.days(365),
            includeSubdomains: false,
            override: true,
          },
        },
      });
      previewDistribution = new cloudfront.Distribution(this, 'PreviewDistribution', {
        comment: 'Takeoff docs preview (develop)',
        domainNames: [config.preview.name],
        certificate: acm.Certificate.fromCertificateArn(this, 'PreviewCertificate', config.preview.certificateArn),
        minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
        httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
        priceClass: cloudfront.PriceClass.PRICE_CLASS_ALL,
        defaultRootObject: 'index.html',
        defaultBehavior: {
          origin: origins.S3BucketOrigin.withOriginAccessControl(bucket, { originPath: `/${PREVIEW_PREFIX}` }),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          responseHeadersPolicy: previewHeaders,
          compress: true,
          functionAssociations: [{ function: rewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
        },
        errorResponses: [notFound(403), notFound(404)],
      });
    }

    // Exactly what scripts/publish-site.sh needs, nothing else.
    const deployPolicy = new iam.ManagedPolicy(this, 'DeployPolicy', {
      description: 'Upload the docs build and invalidate the CloudFront cache',
      statements: [
        new iam.PolicyStatement({ actions: ['s3:ListBucket'], resources: [bucket.bucketArn] }),
        new iam.PolicyStatement({
          actions: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
          resources: [bucket.arnForObjects('*')],
        }),
        new iam.PolicyStatement({
          actions: ['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation'],
          resources: [distribution.distributionArn, ...(previewDistribution ? [previewDistribution.distributionArn] : [])],
        }),
      ],
    });

    const { oidcProvider, repository, branch } = config.github;
    if (oidcProvider === 'none') {
      // Fallback for accounts that cannot have an OIDC provider. The access key is created
      // by hand in the console (a key made here would end up in CloudFormation's state).
      const user = new iam.User(this, 'DeployUser', { managedPolicies: [deployPolicy] });
      new cdk.CfnOutput(this, 'DeployUserName', { value: user.userName });
    } else {
      const providerArn =
        oidcProvider === 'create'
          ? new iam.OidcProviderNative(this, 'GitHubOidc', {
              url: `https://${GITHUB_OIDC_HOST}`,
              clientIds: ['sts.amazonaws.com'],
            }).oidcProviderArn
          : oidcProvider;

      const role = new iam.Role(this, 'DeployRole', {
        description: `GitHub Actions deploy of the docs site (${repository}@${branch})`,
        assumedBy: new iam.WebIdentityPrincipal(providerArn, {
          StringEquals: {
            [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com',
            [`${GITHUB_OIDC_HOST}:sub`]: `repo:${repository}:ref:refs/heads/${branch}`,
          },
        }),
        managedPolicies: [deployPolicy],
        maxSessionDuration: cdk.Duration.hours(1),
      });
      new cdk.CfnOutput(this, 'DeployRoleArn', { value: role.roleArn });

      // Pull request previews. A pull_request run can be started by anyone who can push a
      // branch, and the workflow it runs is the one on that branch, so this role gets far
      // less than DeployRole: it can only write under `next/pr/` and only invalidate the
      // preview distribution. It cannot touch production, the develop preview or the stack.
      // Fork pull requests never get an OIDC token from GitHub, so they cannot assume it.
      if (previewDistribution) {
        const prPolicy = new iam.ManagedPolicy(this, 'PrPreviewPolicy', {
          description: 'Upload and remove pull request docs previews under next/pr/',
          statements: [
            new iam.PolicyStatement({
              actions: ['s3:ListBucket'],
              resources: [bucket.bucketArn],
              conditions: { StringLike: { 's3:prefix': [`${PR_PREVIEW_PREFIX}/*`] } },
            }),
            new iam.PolicyStatement({
              actions: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
              resources: [bucket.arnForObjects(`${PR_PREVIEW_PREFIX}/*`)],
            }),
            new iam.PolicyStatement({
              actions: ['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation'],
              resources: [previewDistribution.distributionArn],
            }),
          ],
        });
        const prRole = new iam.Role(this, 'PrPreviewRole', {
          description: `GitHub Actions pull request docs previews (${repository}, pull_request events)`,
          assumedBy: new iam.WebIdentityPrincipal(providerArn, {
            StringEquals: {
              [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com',
              [`${GITHUB_OIDC_HOST}:sub`]: `repo:${repository}:pull_request`,
            },
          }),
          managedPolicies: [prPolicy],
          maxSessionDuration: cdk.Duration.hours(1),
        });
        new cdk.CfnOutput(this, 'PrPreviewRoleArn', { value: prRole.roleArn });
      }
    }

    new cdk.CfnOutput(this, 'SiteUrl', {
      value: `https://${config.domain?.name ?? distribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, 'CloudFrontDomain', {
      value: distribution.distributionDomainName,
      description: 'CNAME target for the custom domain',
    });
    if (previewDistribution && config.preview) {
      new cdk.CfnOutput(this, 'PreviewSiteUrl', { value: `https://${config.preview.name}` });
      new cdk.CfnOutput(this, 'PreviewCloudFrontDomain', {
        value: previewDistribution.distributionDomainName,
        description: 'CNAME target for the preview host',
      });
      new cdk.CfnOutput(this, 'PreviewDistributionId', { value: previewDistribution.distributionId });
    }
    new cdk.CfnOutput(this, 'BucketName', { value: bucket.bucketName });
    new cdk.CfnOutput(this, 'DistributionId', { value: distribution.distributionId });
  }
}
