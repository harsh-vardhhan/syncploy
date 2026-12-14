import type { ResourceGraph } from "../types";
import type { DeployPolicyDocument, DeployPolicyOptions, DeployPolicyStatement } from "./types";

interface ResolveContext {
  stackName: string;
  region: string;
  accountId: string;
  logicalNames: Record<string, string>;
}

interface CfnEntry {
  logicalId: string;
  type: string;
  props: Record<string, any>;
}

const NAME_PROPERTY_BY_TYPE: Record<string, string> = {
  "AWS::S3::Bucket": "BucketName",
  "AWS::DynamoDB::Table": "TableName",
  "AWS::Lambda::Function": "FunctionName",
  "AWS::SQS::Queue": "QueueName",
  "AWS::SNS::Topic": "TopicName",
  "AWS::Events::Rule": "Name",
  "AWS::CloudWatch::Alarm": "AlarmName",
  "AWS::IAM::Role": "RoleName",
  "AWS::KinesisFirehose::DeliveryStream": "DeliveryStreamName",
  "AWS::Logs::LogGroup": "LogGroupName",
};

function dedupe(items: string[]): string[] {
  return Array.from(new Set(items));
}

function hasResourceTags(props: Record<string, any> | undefined): boolean {
  if (!props) return false;
  if (Array.isArray(props.Tags) && props.Tags.length > 0) return true;
  if (props.UserPoolTags && typeof props.UserPoolTags === "object") {
    return Object.keys(props.UserPoolTags).length > 0;
  }
  return false;
}

function substituteCfnString(
  raw: string,
  ctx: ResolveContext,
  localVars?: Record<string, string>
): string {
  const replaced = raw.replace(/\$\{([^}]+)\}/g, (_match, key: string) => {
    if (key === "AWS::StackName") return ctx.stackName;
    if (key === "AWS::Region") return ctx.region;
    if (key === "AWS::AccountId") return ctx.accountId;
    if (localVars && key in localVars) return localVars[key]!;
    if (key in ctx.logicalNames) return ctx.logicalNames[key]!;
    return "*";
  });
  return replaced.replace(/\*+/g, "*");
}

function resolveCfnExpression(
  expr: unknown,
  ctx: ResolveContext,
  fallbackPattern: string
): string {
  if (typeof expr === "string" && expr.length > 0) {
    return substituteCfnString(expr, ctx);
  }
  if (expr && typeof expr === "object" && "Fn::Sub" in expr) {
    const sub = (expr as { "Fn::Sub": unknown })["Fn::Sub"];
    if (typeof sub === "string" && sub.length > 0) {
      return substituteCfnString(sub, ctx);
    }
    if (Array.isArray(sub) && typeof sub[0] === "string") {
      const localVars: Record<string, string> = {};
      if (sub[1] && typeof sub[1] === "object") {
        for (const [k, v] of Object.entries(sub[1] as Record<string, unknown>)) {
          localVars[k] = resolveCfnExpression(v, ctx, "*");
        }
      }
      return substituteCfnString(sub[0], ctx, localVars);
    }
  }
  return fallbackPattern;
}

function collectResourcesByType(resources: Record<string, any>): Map<string, CfnEntry[]> {
  const byType = new Map<string, CfnEntry[]>();
  for (const [logicalId, res] of Object.entries(resources)) {
    if (!res || typeof res !== "object" || typeof res.Type !== "string") continue;
    const entry: CfnEntry = {
      logicalId,
      type: res.Type,
      props: (res.Properties && typeof res.Properties === "object" ? res.Properties : {}) as Record<string, any>,
    };
    const list = byType.get(res.Type);
    if (list) {
      list.push(entry);
    } else {
      byType.set(res.Type, [entry]);
    }
  }
  return byType;
}

function buildResolveContext(
  resources: Record<string, any>,
  stackName: string,
  region: string,
  accountId: string
): ResolveContext {
  const ctx: ResolveContext = { stackName, region, accountId, logicalNames: {} };

  // First pass: resolve resources with explicit physical names (not referencing other resources)
  for (const [logicalId, res] of Object.entries(resources)) {
    if (!res || typeof res !== "object" || typeof res.Type !== "string") continue;
    const nameProp = NAME_PROPERTY_BY_TYPE[res.Type];
    const defaultName = `${stackName}-*`;
    if (!nameProp) continue;
    const rawProp = res.Properties?.[nameProp];
    ctx.logicalNames[logicalId] = rawProp
      ? resolveCfnExpression(rawProp, ctx, defaultName)
      : defaultName;
  }

  // Second pass: resolve cross-resource references (e.g. LogGroupName referencing ${FunctionLogicalId})
  for (const [logicalId, res] of Object.entries(resources)) {
    if (!res || typeof res !== "object" || typeof res.Type !== "string") continue;
    const nameProp = NAME_PROPERTY_BY_TYPE[res.Type];
    if (!nameProp) continue;
    const rawProp = res.Properties?.[nameProp];
    if (rawProp) {
      ctx.logicalNames[logicalId] = resolveCfnExpression(rawProp, ctx, `${stackName}-*`);
    }
  }

  return ctx;
}

function resolveEntriesNames(entries: CfnEntry[], ctx: ResolveContext, nameProp: string): string[] {
  return entries.map((e) => {
    const fallback = `${ctx.stackName}-*`;
    const raw = e.props[nameProp];
    return raw ? resolveCfnExpression(raw, ctx, fallback) : fallback;
  });
}

export function generateDeployPolicy(
  graph: ResourceGraph,
  template: any,
  options: DeployPolicyOptions
): DeployPolicyDocument {
  const region = options.region || "ap-south-1";
  const accountId = options.accountId || "<AWS_ACCOUNT_ID>";
  const stackName = options.stackName;

  const resources: Record<string, any> = template?.Resources || {};
  const hasTemplateResources = Object.keys(resources).length > 0;
  const byType = collectResourcesByType(resources);
  const ctx = buildResolveContext(resources, stackName, region, accountId);

  const statements: DeployPolicyStatement[] = [];

  // 1. CloudFormation Stack & Changeset Lifecycle
  statements.push({
    Sid: "CloudFormationStackManagement",
    Effect: "Allow",
    Action: ["cloudformation:*"],
    Resource: [
      `arn:aws:cloudformation:${region}:${accountId}:stack/${stackName}*`,
      `arn:aws:cloudformation:${region}:${accountId}:stack/aws-sam-cli-managed-default*`,
      "arn:aws:cloudformation:*:aws:transform/*",
    ],
  });

  // 2. S3 Buckets & SAM Deployment Assets
  const bucketEntries = byType.get("AWS::S3::Bucket") || [];
  const bucketPolicyEntries = byType.get("AWS::S3::BucketPolicy") || [];
  const lambdaEntries = byType.get("AWS::Lambda::Function") || [];
  const hasLambdas =
    lambdaEntries.length > 0 ||
    graph.apis.length > 0 ||
    graph.consumers.length > 0 ||
    graph.topicSubscribers.length > 0 ||
    graph.tableStreams.length > 0;

  if (bucketEntries.length > 0 || graph.buckets.length > 0 || hasLambdas) {
    const bucketArns: string[] = [];
    const objectArns: string[] = [];

    if (bucketEntries.length > 0) {
      for (const name of resolveEntriesNames(bucketEntries, ctx, "BucketName")) {
        bucketArns.push(`arn:aws:s3:::${name}`);
        objectArns.push(`arn:aws:s3:::${name}/*`);
      }
    } else {
      for (const bucket of graph.buckets) {
        const physicalName =
          bucket.bucketName ||
          (bucket.accountScoped ? `${stackName}-${bucket.name}-${accountId}` : `${stackName}-${bucket.name}`);
        const resolved = substituteCfnString(physicalName, ctx);
        bucketArns.push(`arn:aws:s3:::${resolved}`);
        objectArns.push(`arn:aws:s3:::${resolved}/*`);
      }
    }

    // SAM CLI managed bucket for --resolve-s3 deployments
    if (hasLambdas || hasTemplateResources) {
      bucketArns.push("arn:aws:s3:::aws-sam-cli-managed-default-*");
      objectArns.push("arn:aws:s3:::aws-sam-cli-managed-default-*/*");
    }

    const s3Actions: string[] = [
      "s3:CreateBucket",
      "s3:DeleteBucket",
      "s3:GetBucket*",
      "s3:PutBucket*",
      "s3:ListBucket",
    ];

    const needsLifecycle =
      !hasTemplateResources || bucketEntries.some((b) => Boolean(b.props.LifecycleConfiguration));
    const needsEncryption =
      !hasTemplateResources || bucketEntries.some((b) => Boolean(b.props.BucketEncryption));
    const needsNotification =
      !hasTemplateResources || bucketEntries.some((b) => Boolean(b.props.NotificationConfiguration));
    const needsPublicAccessBlock =
      !hasTemplateResources || bucketEntries.some((b) => Boolean(b.props.PublicAccessBlockConfiguration));
    const needsObjectLock =
      !hasTemplateResources ||
      bucketEntries.some((b) => Boolean(b.props.ObjectLockEnabled || b.props.ObjectLockConfiguration));
    const needsBucketPolicy = !hasTemplateResources || bucketPolicyEntries.length > 0;

    if (needsLifecycle) {
      s3Actions.push("s3:GetLifecycleConfiguration", "s3:PutLifecycleConfiguration");
    }
    if (needsEncryption) {
      s3Actions.push("s3:GetEncryptionConfiguration", "s3:PutEncryptionConfiguration");
    }
    if (needsNotification) {
      s3Actions.push("s3:GetBucketNotification", "s3:PutBucketNotification");
    }
    if (needsPublicAccessBlock) {
      s3Actions.push("s3:GetBucketPublicAccessBlock", "s3:PutBucketPublicAccessBlock");
    }
    if (needsObjectLock) {
      s3Actions.push(
        "s3:GetBucketObjectLockConfiguration",
        "s3:PutBucketObjectLockConfiguration",
        "s3:GetBucketVersioning",
        "s3:PutBucketVersioning"
      );
    }
    if (needsBucketPolicy) {
      s3Actions.push("s3:GetBucketPolicy", "s3:PutBucketPolicy", "s3:DeleteBucketPolicy");
    }

    statements.push({
      Sid: "S3BucketInfrastructureManagement",
      Effect: "Allow",
      Action: dedupe(s3Actions),
      Resource: dedupe(bucketArns),
    });

    statements.push({
      Sid: "S3DeploymentAssetsManagement",
      Effect: "Allow",
      Action: ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      Resource: dedupe(objectArns),
    });
  }

  // 3. DynamoDB Tables
  const tableEntries = byType.get("AWS::DynamoDB::Table") || [];
  if (tableEntries.length > 0 || graph.tables.length > 0) {
    const tableArns: string[] = [];
    if (tableEntries.length > 0) {
      for (const name of resolveEntriesNames(tableEntries, ctx, "TableName")) {
        tableArns.push(`arn:aws:dynamodb:${region}:${accountId}:table/${name}`);
        tableArns.push(`arn:aws:dynamodb:${region}:${accountId}:table/${name}/index/*`);
      }
    } else {
      for (const table of graph.tables) {
        const cleanName = substituteCfnString(table.tableName || `${stackName}-${table.name}`, ctx);
        tableArns.push(`arn:aws:dynamodb:${region}:${accountId}:table/${cleanName}`);
        tableArns.push(`arn:aws:dynamodb:${region}:${accountId}:table/${cleanName}/index/*`);
      }
    }

    const ddbActions: string[] = [
      "dynamodb:CreateTable",
      "dynamodb:DeleteTable",
      "dynamodb:DescribeTable",
      "dynamodb:UpdateTable",
    ];
    const ddbTagged = !hasTemplateResources || tableEntries.some((t) => hasResourceTags(t.props));
    const ddbPitr =
      !hasTemplateResources ||
      tableEntries.some((t) => Boolean(t.props.PointInTimeRecoverySpecification)) ||
      graph.tables.some((t) => Boolean(t.pointInTimeRecovery));
    const ddbTtl = !hasTemplateResources || tableEntries.some((t) => Boolean(t.props.TimeToLiveSpecification));

    if (ddbTagged) {
      ddbActions.push("dynamodb:TagResource", "dynamodb:UntagResource", "dynamodb:ListTagsOfResource");
    }
    if (ddbPitr) {
      ddbActions.push("dynamodb:DescribeContinuousBackups", "dynamodb:UpdateContinuousBackups");
    }
    if (ddbTtl) {
      ddbActions.push("dynamodb:DescribeTimeToLive", "dynamodb:UpdateTimeToLive");
    }

    statements.push({
      Sid: "DynamoDBTableManagement",
      Effect: "Allow",
      Action: dedupe(ddbActions),
      Resource: dedupe(tableArns),
    });
  }

  // 4. Lambda Functions, URLs, and Event Source Mappings
  const urlEntries = byType.get("AWS::Lambda::Url") || [];
  const esmEntries = byType.get("AWS::Lambda::EventSourceMapping") || [];

  if (hasLambdas) {
    const lambdaActions: string[] = [
      "lambda:CreateFunction",
      "lambda:DeleteFunction",
      "lambda:GetFunction",
      "lambda:GetFunctionConfiguration",
      "lambda:UpdateFunctionCode",
      "lambda:UpdateFunctionConfiguration",
      "lambda:AddPermission",
      "lambda:RemovePermission",
    ];

    const lambdaTagged = !hasTemplateResources || lambdaEntries.some((f) => hasResourceTags(f.props));
    if (lambdaTagged) {
      lambdaActions.push("lambda:TagResource", "lambda:UntagResource", "lambda:ListTags");
    }

    const hasConcurrency =
      !hasTemplateResources ||
      lambdaEntries.some((f) => f.props.ReservedConcurrentExecutions !== undefined) ||
      graph.apis.some((a) => a.concurrency !== undefined) ||
      graph.consumers.some((c) => c.concurrency !== undefined) ||
      graph.tableStreams.some((s) => s.concurrency !== undefined) ||
      graph.topicSubscribers.some((s) => s.concurrency !== undefined);

    if (hasConcurrency) {
      lambdaActions.push("lambda:PutFunctionConcurrency", "lambda:DeleteFunctionConcurrency");
    }

    const hasFunctionUrl =
      urlEntries.length > 0 || graph.apis.some((a) => a.ingress === "function-url");
    if (hasFunctionUrl) {
      lambdaActions.push(
        "lambda:CreateFunctionUrlConfig",
        "lambda:UpdateFunctionUrlConfig",
        "lambda:DeleteFunctionUrlConfig",
        "lambda:GetFunctionUrlConfig"
      );
    }

    const hasEventSourceMapping =
      esmEntries.length > 0 || graph.consumers.length > 0 || graph.tableStreams.length > 0;
    if (hasEventSourceMapping) {
      lambdaActions.push(
        "lambda:CreateEventSourceMapping",
        "lambda:UpdateEventSourceMapping",
        "lambda:DeleteEventSourceMapping",
        "lambda:GetEventSourceMapping"
      );
    }

    const lambdaResources =
      lambdaEntries.length > 0
        ? resolveEntriesNames(lambdaEntries, ctx, "FunctionName").map(
            (name) => `arn:aws:lambda:${region}:${accountId}:function:${name}`
          )
        : [`arn:aws:lambda:${region}:${accountId}:function:${stackName}-*`];

    if (hasEventSourceMapping) {
      lambdaResources.push(`arn:aws:lambda:${region}:${accountId}:event-source-mapping:*`);
    }

    statements.push({
      Sid: "LambdaFunctionManagement",
      Effect: "Allow",
      Action: dedupe(lambdaActions),
      Resource: dedupe(lambdaResources),
    });
  }

  // 5. SQS Queues
  const queueEntries = byType.get("AWS::SQS::Queue") || [];
  if (queueEntries.length > 0 || graph.queues.length > 0) {
    const queueActions = [
      "sqs:CreateQueue",
      "sqs:DeleteQueue",
      "sqs:GetQueueAttributes",
      "sqs:SetQueueAttributes",
    ];
    if (!hasTemplateResources || queueEntries.some((q) => hasResourceTags(q.props))) {
      queueActions.push("sqs:TagQueue", "sqs:UntagQueue", "sqs:ListQueueTags");
    }
    const queueResources =
      queueEntries.length > 0
        ? resolveEntriesNames(queueEntries, ctx, "QueueName").map(
            (name) => `arn:aws:sqs:${region}:${accountId}:${name}`
          )
        : [`arn:aws:sqs:${region}:${accountId}:${stackName}-*`];

    statements.push({
      Sid: "SQSQueueManagement",
      Effect: "Allow",
      Action: dedupe(queueActions),
      Resource: dedupe(queueResources),
    });
  }

  // 6. SNS Topics
  const topicEntries = byType.get("AWS::SNS::Topic") || [];
  const topicPolicyEntries = byType.get("AWS::SNS::TopicPolicy") || [];
  if (topicEntries.length > 0 || graph.topics.length > 0) {
    const topicActions = [
      "sns:CreateTopic",
      "sns:DeleteTopic",
      "sns:GetTopicAttributes",
      "sns:SetTopicAttributes",
      "sns:Subscribe",
      "sns:Unsubscribe",
    ];
    if (!hasTemplateResources || topicEntries.some((t) => hasResourceTags(t.props))) {
      topicActions.push("sns:TagResource", "sns:UntagResource", "sns:ListTagsForResource");
    }
    if (topicPolicyEntries.length > 0) {
      topicActions.push("sns:AddPermission", "sns:RemovePermission");
    }

    const topicResources =
      topicEntries.length > 0
        ? resolveEntriesNames(topicEntries, ctx, "TopicName").map(
            (name) => `arn:aws:sns:${region}:${accountId}:${name}`
          )
        : [`arn:aws:sns:${region}:${accountId}:${stackName}-*`];

    statements.push({
      Sid: "SNSTopicManagement",
      Effect: "Allow",
      Action: dedupe(topicActions),
      Resource: dedupe(topicResources),
    });
  }

  // 7. EventBridge Rules
  const ruleEntries = byType.get("AWS::Events::Rule") || [];
  if (ruleEntries.length > 0 || graph.bindings.length > 0) {
    const ruleActions = [
      "events:PutRule",
      "events:DeleteRule",
      "events:DescribeRule",
      "events:PutTargets",
      "events:RemoveTargets",
    ];
    if (!hasTemplateResources || ruleEntries.some((r) => hasResourceTags(r.props))) {
      ruleActions.push("events:TagResource", "events:UntagResource", "events:ListTagsForResource");
    }
    const ruleResources =
      ruleEntries.length > 0
        ? resolveEntriesNames(ruleEntries, ctx, "Name").map(
            (name) => `arn:aws:events:${region}:${accountId}:rule/${name}`
          )
        : [`arn:aws:events:${region}:${accountId}:rule/${stackName}-*`];

    statements.push({
      Sid: "EventBridgeRuleManagement",
      Effect: "Allow",
      Action: dedupe(ruleActions),
      Resource: dedupe(ruleResources),
    });
  }

  // 8. CloudWatch Alarms
  const alarmEntries = byType.get("AWS::CloudWatch::Alarm") || [];
  if (alarmEntries.length > 0 || graph.alarms.length > 0) {
    const alarmActions = [
      "cloudwatch:PutMetricAlarm",
      "cloudwatch:DeleteAlarms",
      "cloudwatch:DescribeAlarms",
    ];
    if (!hasTemplateResources || alarmEntries.some((a) => hasResourceTags(a.props))) {
      alarmActions.push(
        "cloudwatch:TagResource",
        "cloudwatch:UntagResource",
        "cloudwatch:ListTagsForResource"
      );
    }
    const alarmResources =
      alarmEntries.length > 0
        ? resolveEntriesNames(alarmEntries, ctx, "AlarmName").map(
            (name) => `arn:aws:cloudwatch:${region}:${accountId}:alarm:${name}`
          )
        : [`arn:aws:cloudwatch:${region}:${accountId}:alarm:${stackName}-*`];

    statements.push({
      Sid: "CloudWatchAlarmManagement",
      Effect: "Allow",
      Action: dedupe(alarmActions),
      Resource: dedupe(alarmResources),
    });
  }

  // 9. CloudWatch Logs (for Lambda log groups)
  const logGroupEntries = byType.get("AWS::Logs::LogGroup") || [];
  if (logGroupEntries.length > 0 || (!hasTemplateResources && hasLambdas)) {
    // DescribeLogGroups does not support resource-level permissions in AWS IAM and strictly requires '*'
    statements.push({
      Sid: "CloudWatchLogsDescribe",
      Effect: "Allow",
      Action: ["logs:DescribeLogGroups"],
      Resource: "*",
    });

    const logActions = [
      "logs:CreateLogGroup",
      "logs:DeleteLogGroup",
      "logs:PutRetentionPolicy",
    ];
    if (!hasTemplateResources || logGroupEntries.some((lg) => hasResourceTags(lg.props))) {
      logActions.push("logs:TagResource", "logs:UntagResource", "logs:ListTagsForResource");
    }

    const logResources =
      logGroupEntries.length > 0
        ? resolveEntriesNames(logGroupEntries, ctx, "LogGroupName").map(
            (name) => `arn:aws:logs:${region}:${accountId}:log-group:${name}`
          )
        : [`arn:aws:logs:${region}:${accountId}:log-group:/aws/lambda/${stackName}-*`];

    statements.push({
      Sid: "CloudWatchLogsManagement",
      Effect: "Allow",
      Action: dedupe(logActions),
      Resource: dedupe(logResources),
    });
  }

  // 10. IAM Roles (for Lambda execution roles and Firehose roles)
  const iamRoleEntries = byType.get("AWS::IAM::Role") || [];
  if (iamRoleEntries.length > 0 || (!hasTemplateResources && hasLambdas)) {
    const iamActions = [
      "iam:CreateRole",
      "iam:DeleteRole",
      "iam:GetRole",
      "iam:GetRolePolicy",
      "iam:PutRolePolicy",
      "iam:DeleteRolePolicy",
      "iam:AttachRolePolicy",
      "iam:DetachRolePolicy",
      "iam:UpdateAssumeRolePolicy",
      "iam:UpdateRole",
      "iam:UpdateRoleDescription",
      "iam:PassRole",
    ];
    if (!hasTemplateResources || iamRoleEntries.some((r) => hasResourceTags(r.props))) {
      iamActions.push("iam:TagRole", "iam:UntagRole", "iam:ListRoleTags");
    }

    const iamResources =
      iamRoleEntries.length > 0
        ? resolveEntriesNames(iamRoleEntries, ctx, "RoleName").map(
            (name) => `arn:aws:iam::${accountId}:role/${name}`
          )
        : [`arn:aws:iam::${accountId}:role/${stackName}-*`];

    statements.push({
      Sid: "IAMRoleDeployment",
      Effect: "Allow",
      Action: dedupe(iamActions),
      Resource: dedupe(iamResources),
    });
  }

  // 11. Kinesis Firehose Delivery Streams
  const firehoseEntries = byType.get("AWS::KinesisFirehose::DeliveryStream") || [];
  if (firehoseEntries.length > 0 || (graph.deliveryStreams && graph.deliveryStreams.length > 0)) {
    const firehoseActions = [
      "firehose:CreateDeliveryStream",
      "firehose:DeleteDeliveryStream",
      "firehose:DescribeDeliveryStream",
      "firehose:UpdateDestination",
    ];
    if (!hasTemplateResources || firehoseEntries.some((f) => hasResourceTags(f.props))) {
      firehoseActions.push(
        "firehose:TagDeliveryStream",
        "firehose:UntagDeliveryStream",
        "firehose:ListTagsForDeliveryStream"
      );
    }

    const firehoseResources =
      firehoseEntries.length > 0
        ? resolveEntriesNames(firehoseEntries, ctx, "DeliveryStreamName").map(
            (name) => `arn:aws:firehose:${region}:${accountId}:deliverystream/${name}`
          )
        : [`arn:aws:firehose:${region}:${accountId}:deliverystream/${stackName}-*`];

    statements.push({
      Sid: "FirehoseDeliveryStreamManagement",
      Effect: "Allow",
      Action: dedupe(firehoseActions),
      Resource: dedupe(firehoseResources),
    });
  }

  // 12. Cognito Authentication
  const userPoolEntries = byType.get("AWS::Cognito::UserPool") || [];
  if (userPoolEntries.length > 0 || graph.auths.length > 0) {
    statements.push({
      Sid: "CognitoUserPoolManagement",
      Effect: "Allow",
      Action: [
        "cognito-idp:CreateUserPool",
        "cognito-idp:DeleteUserPool",
        "cognito-idp:DescribeUserPool",
        "cognito-idp:UpdateUserPool",
        "cognito-idp:CreateUserPoolClient",
        "cognito-idp:DeleteUserPoolClient",
        "cognito-idp:DescribeUserPoolClient",
        "cognito-idp:UpdateUserPoolClient",
        "cognito-idp:TagResource",
        "cognito-idp:UntagResource",
        "cognito-idp:ListTagsForResource",
      ],
      Resource: [`arn:aws:cognito-idp:${region}:${accountId}:userpool/*`],
    });
  }

  // 13. ECR (Only if Docker container packaging is configured)
  const usesContainer =
    lambdaEntries.some((f) => f.props.PackageType === "Image") ||
    graph.apis.some((a) => !!a.container) ||
    graph.consumers.some((c) => !!c.container) ||
    graph.topicSubscribers.some((s) => !!s.container) ||
    graph.tableStreams.some((ts) => !!ts.container);

  if (usesContainer) {
    statements.push({
      Sid: "ECRRepositoryManagement",
      Effect: "Allow",
      Action: [
        "ecr:CreateRepository",
        "ecr:DeleteRepository",
        "ecr:DescribeRepositories",
        "ecr:GetRepositoryPolicy",
        "ecr:SetRepositoryPolicy",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:BatchGetImage",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage",
        "ecr:TagResource",
        "ecr:UntagResource",
      ],
      Resource: [`arn:aws:ecr:${region}:${accountId}:repository/*`],
    });

    // Authorization token strictly requires '*' by AWS IAM specification
    statements.push({
      Sid: "ECRAuthToken",
      Effect: "Allow",
      Action: ["ecr:GetAuthorizationToken"],
      Resource: "*",
    });
  }

  // 14. API Gateway - derived from synthesized HTTP API v2 or REST API resources
  const httpApiEntries = byType.get("AWS::ApiGatewayV2::HttpApi") || [];
  const restApiEntries = byType.get("AWS::ApiGateway::RestApi") || [];
  const apiKeyEntries = byType.get("AWS::ApiGateway::ApiKey") || [];
  const usagePlanEntries = byType.get("AWS::ApiGateway::UsagePlan") || [];

  const hasHttpApi =
    httpApiEntries.length > 0 ||
    (!hasTemplateResources && graph.apis.some((a) => a.ingress !== "function-url"));
  const hasRestApi =
    restApiEntries.length > 0 || apiKeyEntries.length > 0 || usagePlanEntries.length > 0;

  if (hasHttpApi || hasRestApi) {
    const apiGwResources: string[] = [];
    if (hasHttpApi) {
      apiGwResources.push(`arn:aws:apigateway:${region}::/httpapis*`);
    }
    if (hasRestApi) {
      apiGwResources.push(
        `arn:aws:apigateway:${region}::/restapis*`,
        `arn:aws:apigateway:${region}::/apikeys*`,
        `arn:aws:apigateway:${region}::/usageplans*`
      );
    }

    statements.push({
      Sid: "APIGatewayManagement",
      Effect: "Allow",
      Action: [
        "apigateway:GET",
        "apigateway:POST",
        "apigateway:PUT",
        "apigateway:PATCH",
        "apigateway:DELETE",
      ],
      Resource: apiGwResources,
    });
  }

  // 15. AWS Budgets - ONLY if a Budget resource is synthesized
  const budgetEntries = byType.get("AWS::Budgets::Budget") || [];
  if (budgetEntries.length > 0 || graph.budgets.length > 0) {
    statements.push({
      Sid: "BudgetsManagement",
      Effect: "Allow",
      Action: [
        "budgets:CreateBudget",
        "budgets:ViewBudget",
        "budgets:ModifyBudget",
        "budgets:DeleteBudget",
      ],
      Resource: [`arn:aws:budgets::${accountId}:budget/*`],
    });
  }

  return {
    Version: "2012-10-17",
    Statement: statements,
  };
}
