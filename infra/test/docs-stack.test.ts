import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import type { DocsConfig } from '../lib/config.ts';
import { CONTENT_SECURITY_POLICY, DocsStack, REWRITE_FUNCTION_CODE } from '../lib/docs-stack.ts';

type Handler = (event: { request: { uri: string } }) => { uri: string };
const handler = new Function(`${REWRITE_FUNCTION_CODE}; return handler;`)() as Handler;
const rewrite = (uri: string) => handler({ request: { uri } }).uri;

describe('index rewrite (CloudFront Function)', () => {
  it('serves routes from their index.html', () => {
    assert.equal(rewrite('/'), '/index.html');
    assert.equal(rewrite('/docs/components/button'), '/docs/components/button/index.html');
    assert.equal(rewrite('/docs/components/button/'), '/docs/components/button/index.html');
  });

  it('leaves files alone', () => {
    for (const uri of ['/404.html', '/llms.txt', '/docs/components.md', '/assets/js/main.1a2b.js', '/sitemap.xml']) {
      assert.equal(rewrite(uri), uri);
    }
  });

  it('treats a dot in a folder name as part of a route', () => {
    assert.equal(rewrite('/v1.2/docs'), '/v1.2/docs/index.html');
  });
});

const baseConfig: DocsConfig = {
  stackName: 'TestDocs',
  region: 'eu-north-1',
  projectTag: 'takeoff-docs',
  github: { repository: 'turkishtechnology/takeoff-v2', branch: 'develop', oidcProvider: 'create' },
};

const synth = (config: DocsConfig) => Template.fromStack(new DocsStack(new cdk.App(), 'TestDocs', { config, env: { region: config.region } }));

describe('DocsStack', () => {
  it('keeps the bucket private and maps missing keys to a real 404', () => {
    const template = synth(baseConfig);
    template.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: {
        CustomErrorResponses: [
          { ErrorCode: 403, ResponseCode: 404, ResponsePagePath: '/404.html' },
          { ErrorCode: 404, ResponseCode: 404, ResponsePagePath: '/404.html' },
        ],
      },
    });
    template.resourceCountIs('AWS::Lambda::Function', 0);
  });

  it('lets only the configured branch assume the deploy role', () => {
    const template = synth(baseConfig);
    template.resourceCountIs('AWS::IAM::OIDCProvider', 1);
    template.hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: {
        Statement: [
          Match.objectLike({
            Condition: {
              StringEquals: {
                'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
                'token.actions.githubusercontent.com:sub': 'repo:turkishtechnology/takeoff-v2:ref:refs/heads/develop',
              },
            },
          }),
        ],
      },
    });
  });

  it('reuses an existing OIDC provider when given its ARN', () => {
    const arn = 'arn:aws:iam::111111111111:oidc-provider/token.actions.githubusercontent.com';
    const template = synth({ ...baseConfig, github: { ...baseConfig.github, oidcProvider: arn } });
    template.resourceCountIs('AWS::IAM::OIDCProvider', 0);
    template.hasResourceProperties('AWS::IAM::Role', {
      AssumeRolePolicyDocument: { Statement: [Match.objectLike({ Principal: { Federated: arn } })] },
    });
  });

  it('falls back to an IAM user without OIDC', () => {
    const template = synth({ ...baseConfig, github: { ...baseConfig.github, oidcProvider: 'none' } });
    template.resourceCountIs('AWS::IAM::OIDCProvider', 0);
    template.resourceCountIs('AWS::IAM::Role', 0);
    template.resourceCountIs('AWS::IAM::User', 1);
    template.resourceCountIs('AWS::IAM::AccessKey', 0);
  });

  it('serves the custom domain with its certificate', () => {
    const certificateArn = 'arn:aws:acm:us-east-1:111111111111:certificate/abc';
    const template = synth({ ...baseConfig, domain: { name: 'v2.takeoffui.com', certificateArn } });
    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: {
        Aliases: ['v2.takeoffui.com'],
        ViewerCertificate: Match.objectLike({ AcmCertificateArn: certificateArn }),
      },
    });
  });

  it('sends the CSP as Report-Only, never enforced', () => {
    const template = synth(baseConfig);
    template.hasResourceProperties('AWS::CloudFront::ResponseHeadersPolicy', {
      ResponseHeadersPolicyConfig: {
        CustomHeadersConfig: {
          Items: [{ Header: 'Content-Security-Policy-Report-Only', Value: CONTENT_SECURITY_POLICY, Override: true }],
        },
        SecurityHeadersConfig: Match.not(Match.objectLike({ ContentSecurityPolicy: Match.anyValue() })),
      },
    });
  });

  describe('develop preview', () => {
    const cert = 'arn:aws:acm:us-east-1:111111111111:certificate/abc';
    const withPreview: DocsConfig = {
      ...baseConfig,
      domain: { name: 'v2.takeoffui.com', certificateArn: cert },
      preview: { name: 'next.v2.takeoffui.com', certificateArn: cert },
    };

    it('adds no second distribution unless configured', () => {
      synth(baseConfig).resourceCountIs('AWS::CloudFront::Distribution', 1);
    });

    it('serves the next/ prefix on its own host, noindex', () => {
      const template = synth(withPreview);
      template.resourceCountIs('AWS::CloudFront::Distribution', 2);
      template.hasResourceProperties('AWS::CloudFront::Distribution', {
        DistributionConfig: Match.objectLike({
          Aliases: ['next.v2.takeoffui.com'],
          Origins: [Match.objectLike({ OriginPath: '/next' })],
        }),
      });
      template.hasResourceProperties('AWS::CloudFront::ResponseHeadersPolicy', {
        ResponseHeadersPolicyConfig: Match.objectLike({
          CustomHeadersConfig: {
            Items: Match.arrayWith([{ Header: 'X-Robots-Tag', Value: 'noindex, nofollow', Override: true }]),
          },
        }),
      });
    });

    it('keeps the production distribution on the bucket root', () => {
      const template = synth(withPreview);
      template.hasResourceProperties('AWS::CloudFront::Distribution', {
        DistributionConfig: Match.objectLike({
          Aliases: ['v2.takeoffui.com'],
          Origins: [Match.objectLike({ OriginPath: Match.absent() })],
        }),
      });
    });

    it('lets the deploy role invalidate both distributions', () => {
      const template = synth(withPreview);
      template.hasResourceProperties('AWS::IAM::ManagedPolicy', {
        PolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Action: ['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation'],
              Resource: [Match.objectLike({ 'Fn::Join': Match.anyValue() }), Match.objectLike({ 'Fn::Join': Match.anyValue() })],
            }),
          ]),
        },
      });
    });

    it('adds no pull request role or lifecycle rule without a preview', () => {
      const template = synth(baseConfig);
      template.resourceCountIs('AWS::IAM::Role', 1);
      template.hasResourceProperties('AWS::S3::Bucket', { LifecycleConfiguration: Match.absent() });
    });

    describe('pull request previews', () => {
      const roles = (template: Template) =>
        Object.values(template.findResources('AWS::IAM::Role')) as Array<{
          Properties: { AssumeRolePolicyDocument: { Statement: Array<{ Condition: { StringEquals: Record<string, string> } }> } };
        }>;
      const subs = (template: Template) =>
        roles(template).map(role => role.Properties.AssumeRolePolicyDocument.Statement[0].Condition.StringEquals['token.actions.githubusercontent.com:sub']);

      it('trusts pull_request runs only through a second, separate role', () => {
        const template = synth(withPreview);
        template.resourceCountIs('AWS::IAM::Role', 2);
        assert.deepEqual(subs(template).sort(), ['repo:turkishtechnology/takeoff-v2:pull_request', 'repo:turkishtechnology/takeoff-v2:ref:refs/heads/develop']);
      });

      it('confines that role to next/pr/ and the preview distribution', () => {
        const template = synth(withPreview);
        const policies = Object.values(template.findResources('AWS::IAM::ManagedPolicy')) as Array<{
          Properties: { PolicyDocument: { Statement: Array<{ Action: string[]; Resource: unknown; Condition?: unknown }> } };
        }>;
        const pr = policies.find(p => JSON.stringify(p).includes('next/pr/'));
        assert.ok(pr, 'pull request preview policy exists');
        const text = JSON.stringify(pr);
        // Every object resource is under next/pr/, the listing is limited to that prefix, and
        // nothing else (bucket-wide object access, other distributions) is granted.
        assert.equal((text.match(/\/next\/pr\/\*/g) ?? []).length, 1);
        assert.match(text, /"s3:prefix":\["next\/pr\/\*"\]/);
        assert.doesNotMatch(text, /"\/\*"/);
        const invalidations = pr.Properties.PolicyDocument.Statement.filter(st => st.Action.includes('cloudfront:CreateInvalidation'));
        assert.equal(invalidations.length, 1);
        assert.equal(JSON.stringify(invalidations[0].Resource).match(/PreviewDistribution/g)?.length, 1);
        assert.doesNotMatch(JSON.stringify(invalidations[0].Resource), /"Fn::GetAtt":\["Distribution/);
      });

      it('expires stale previews under next/pr/ only', () => {
        synth(withPreview).hasResourceProperties('AWS::S3::Bucket', {
          LifecycleConfiguration: {
            Rules: [Match.objectLike({ Id: 'ExpirePullRequestPreviews', Prefix: 'next/pr/', ExpirationInDays: 30, Status: 'Enabled' })],
          },
        });
      });

      it('has no pull request role with the IAM user fallback', () => {
        const template = synth({ ...withPreview, github: { ...withPreview.github, oidcProvider: 'none' } });
        template.resourceCountIs('AWS::IAM::Role', 0);
      });
    });
  });
});
