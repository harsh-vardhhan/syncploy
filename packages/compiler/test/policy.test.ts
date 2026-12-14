import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, test } from "bun:test";
import { PolicyGenerator, Synthesizer } from "../src/index";
import type { ResourceGraph } from "../src/types";

describe("@syncploy/compiler - Least-Privilege Deploy Policy Generator", () => {
  const mockGraph: ResourceGraph = {
    apis: [
      {
        id: "backend",
        exportName: "backend",
        sourceFile: "app.ts",
        method: "GET",
        path: "/health",
        ingress: "function-url",
        concurrency: 2,
        container: {
          dockerfile: "Dockerfile",
          context: ".",
        },
      },
    ],
    tables: [
      {
        id: "ehrTable",
        name: "ehr",
        partitionKey: { name: "PK", type: "string" },
        sourceFile: "app.ts",
      },
    ],
    tableStreams: [],
    buckets: [
      {
        id: "docs",
        name: "documents",
        sourceFile: "app.ts",
      },
    ],
    queues: [
      {
        id: "annQueue",
        name: "annotations",
        sourceFile: "app.ts",
      },
    ],
    consumers: [],
    topics: [],
    topicSubscribers: [],
    alarms: [],
    deliveryStreams: [],
    bindings: [],
    electroEntities: [],
    budgets: [],
    auths: [
      {
        id: "auth",
        name: "ehr",
        signInMethod: "email",
        adminOnly: true,
        sourceFile: "app.ts",
        client: {
          clientLogicalId: "EhrUserPoolClient",
        },
      },
    ],
  };

  test("generates minimal deploy policy matching only declared infrastructure", () => {
    const generator = new PolicyGenerator();
    const policy = generator.generate(mockGraph, {}, {
      stackName: "ehr-annotation-backend",
      region: "ap-south-1",
      accountId: "123456789012",
    });

    expect(policy.Version).toBe("2012-10-17");

    const sids = policy.Statement.map((s) => s.Sid);
    expect(sids).toContain("CloudFormationStackManagement");
    expect(sids).toContain("S3BucketInfrastructureManagement");
    expect(sids).toContain("DynamoDBTableManagement");
    expect(sids).toContain("LambdaFunctionManagement");
    expect(sids).toContain("SQSQueueManagement");
    expect(sids).toContain("CognitoUserPoolManagement");
    expect(sids).toContain("ECRRepositoryManagement");

    // Must NOT contain undeclared resources
    expect(sids).not.toContain("APIGatewayManagement");
    expect(sids).not.toContain("SNSTopicManagement");
    expect(sids).not.toContain("CloudWatchAlarmManagement");
    expect(sids).not.toContain("FirehoseDeliveryStreamManagement");
  });

  test("strictly scopes Cognito UserPool to stack ARNs instead of wildcards", () => {
    const generator = new PolicyGenerator();
    const policy = generator.generate(mockGraph, {}, {
      stackName: "ehr-annotation-backend",
      region: "ap-south-1",
      accountId: "123456789012",
    });

    const cognitoStmt = policy.Statement.find((s) => s.Sid === "CognitoUserPoolManagement");
    expect(cognitoStmt).toBeDefined();
    expect(cognitoStmt?.Resource).toEqual(["arn:aws:cognito-idp:ap-south-1:123456789012:userpool/*"]);

    // Verifies CloudFormation shadow handler actions are included
    expect(cognitoStmt?.Action).toContain("cognito-idp:DescribeUserPool");
    expect(cognitoStmt?.Action).toContain("cognito-idp:TagResource");
    expect(cognitoStmt?.Action).toContain("cognito-idp:ListTagsForResource");
  });

  test("evaluates existing over-privileged policy and detects dead services and wildcards", () => {
    const generator = new PolicyGenerator();
    const optimalPolicy = generator.generate(mockGraph, {}, {
      stackName: "ehr-annotation-backend",
      region: "ap-south-1",
      accountId: "123456789012",
    });

    const legacyPolicy = {
      Version: "2012-10-17" as const,
      Statement: [
        {
          Sid: "APIGatewayManagement",
          Effect: "Allow" as const,
          Action: ["apigateway:GET", "apigateway:POST"],
          Resource: "arn:aws:apigateway:ap-south-1::/restapis*",
        },
        {
          Sid: "CloudFrontManagement",
          Effect: "Allow" as const,
          Action: ["cloudfront:CreateDistribution", "cloudfront:GetDistribution"],
          Resource: "*",
        },
        {
          Sid: "LegacyCognito",
          Effect: "Allow" as const,
          Action: ["cognito-idp:CreateUserPool", "cognito-idp:DeleteUserPool"],
          Resource: "*",
        },
      ],
    };

    const report = generator.evaluate(legacyPolicy, optimalPolicy, mockGraph);

    // Dead permissions detected
    expect(report.deadPermissions.some((d) => d.actions.some((a) => a.startsWith("apigateway:")))).toBe(true);
    expect(report.deadPermissions.some((d) => d.actions.some((a) => a.startsWith("cloudfront:")))).toBe(true);

    // Wildcard tightened detected for Cognito
    expect(report.wildcardReductions.some((w) => w.service === "cognito-idp")).toBe(true);

    // Missing CloudFormation shadow actions detected (DescribeUserPool, TagResource, ListTagsForResource)
    const cognitoMissing = report.missingActionsInExisting.find((m) => m.service === "cognito-idp");
    expect(cognitoMissing).toBeDefined();
    expect(cognitoMissing?.missingActions).toContain("cognito-idp:DescribeUserPool");
    expect(cognitoMissing?.missingActions).toContain("cognito-idp:TagResource");
  });

  test("derives exact ARNs and property-driven actions from synthesized CloudFormation templates", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "syncploy-policy-synth-"));
    try {
      const fullGraph: ResourceGraph = {
        ...mockGraph,
        buckets: [
          {
            id: "docs",
            name: "documents",
            bucketName: "ehr-demo-docs-bucket",
            sourceFile: "app.ts",
          },
          {
            id: "audit",
            name: "audit-logs",
            accountScoped: true,
            objectLock: true,
            sourceFile: "app.ts",
          },
        ],
        tables: [
          {
            id: "ehrTable",
            name: "ehr",
            tableName: "ehr-table",
            partitionKey: { name: "PK", type: "string" },
            pointInTimeRecovery: true,
            sourceFile: "app.ts",
          },
        ],
        topics: [
          {
            id: "killTopic",
            name: "kill-switch",
            topicName: "EhrKillSwitchTopic-${AWS::StackName}",
            sourceFile: "app.ts",
          },
        ],
        alarms: [
          {
            id: "trafficAlarm",
            name: "traffic-alarm",
            alarmName: "EhrTrafficAlarm-${AWS::StackName}",
            threshold: 2000,
            actions: ["kill-switch"],
            sourceFile: "app.ts",
          },
        ],
        deliveryStreams: [
          {
            id: "auditStream",
            name: "audit-stream",
            destinationBucketName: "audit-logs",
            sourceFile: "app.ts",
          },
        ],
        consumers: [
          {
            id: "worker",
            exportName: "worker",
            queueName: "annotations",
            sourceFile: "app.ts",
            concurrency: 2,
          },
        ],
      };

      const synth = new Synthesizer(tmpDir);
      const templatePath = await synth.synthesize(fullGraph, {
        backend: tmpDir,
        worker: tmpDir,
      });
      const template = JSON.parse(fs.readFileSync(templatePath, "utf-8"));

      const generator = new PolicyGenerator();
      const policy = generator.generate(fullGraph, template, {
        stackName: "ehr-annotation-backend",
        region: "ap-south-1",
        accountId: "123456789012",
      });

      const s3Stmt = policy.Statement.find((s) => s.Sid === "S3BucketInfrastructureManagement");
      expect(s3Stmt?.Action).toContain("s3:PutLifecycleConfiguration");
      expect(s3Stmt?.Action).toContain("s3:GetLifecycleConfiguration");
      expect(s3Stmt?.Action).toContain("s3:PutBucketObjectLockConfiguration");
      expect(s3Stmt?.Resource).toContain("arn:aws:s3:::ehr-demo-docs-bucket");
      expect(s3Stmt?.Resource).toContain("arn:aws:s3:::ehr-annotation-backend-audit-logs-123456789012");

      const ddbStmt = policy.Statement.find((s) => s.Sid === "DynamoDBTableManagement");
      expect(ddbStmt?.Action).toContain("dynamodb:ListTagsOfResource");
      expect(ddbStmt?.Action).toContain("dynamodb:UpdateContinuousBackups");
      expect(ddbStmt?.Resource).toContain("arn:aws:dynamodb:ap-south-1:123456789012:table/ehr-table");

      const snsStmt = policy.Statement.find((s) => s.Sid === "SNSTopicManagement");
      expect(snsStmt?.Resource).toContain(
        "arn:aws:sns:ap-south-1:123456789012:EhrKillSwitchTopic-ehr-annotation-backend"
      );
      expect(snsStmt?.Action).toContain("sns:ListTagsForResource");

      const alarmStmt = policy.Statement.find((s) => s.Sid === "CloudWatchAlarmManagement");
      expect(alarmStmt?.Resource).toContain(
        "arn:aws:cloudwatch:ap-south-1:123456789012:alarm:EhrTrafficAlarm-ehr-annotation-backend"
      );
      expect(alarmStmt?.Action).toContain("cloudwatch:TagResource");
      expect(alarmStmt?.Action).toContain("cloudwatch:UntagResource");
      expect(alarmStmt?.Action).toContain("cloudwatch:ListTagsForResource");

      const logsDescribeStmt = policy.Statement.find((s) => s.Sid === "CloudWatchLogsDescribe");
      expect(logsDescribeStmt?.Action).toEqual(["logs:DescribeLogGroups"]);
      expect(logsDescribeStmt?.Resource).toEqual(["arn:aws:logs:ap-south-1:123456789012:log-group:*"]);

      const logsStmt = policy.Statement.find((s) => s.Sid === "CloudWatchLogsManagement");
      expect(logsStmt?.Action).toContain("logs:ListTagsForResource");
      expect(logsStmt?.Resource).toContain(
        "arn:aws:logs:ap-south-1:123456789012:log-group:/aws/lambda/ehr-annotation-backend-*"
      );

      const sqsStmt = policy.Statement.find((s) => s.Sid === "SQSQueueManagement");
      expect(sqsStmt?.Action).toContain("sqs:ListQueueTags");

      const iamStmt = policy.Statement.find((s) => s.Sid === "IAMRoleDeployment");
      expect(iamStmt?.Action).toContain("iam:ListRoleTags");

      const lambdaStmt = policy.Statement.find((s) => s.Sid === "LambdaFunctionManagement");
      expect(lambdaStmt?.Action).toContain("lambda:ListTags");

      const firehoseStmt = policy.Statement.find((s) => s.Sid === "FirehoseDeliveryStreamManagement");
      expect(firehoseStmt?.Action).toContain("firehose:ListTagsForDeliveryStream");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("omits unused property-specific actions when template does not declare them", () => {
    const minimalTemplate = {
      Resources: {
        SimpleBucket: {
          Type: "AWS::S3::Bucket",
          Properties: {
            BucketName: "my-simple-bucket",
          },
        },
        SimpleTable: {
          Type: "AWS::DynamoDB::Table",
          Properties: {
            TableName: "my-simple-table",
          },
        },
        SimpleRestApi: {
          Type: "AWS::ApiGateway::RestApi",
          Properties: {
            Name: "my-rest-api",
          },
        },
      },
    };

    const generator = new PolicyGenerator();
    const policy = generator.generate(
      {
        apis: [],
        tables: [],
        tableStreams: [],
        buckets: [],
        queues: [],
        consumers: [],
        topics: [],
        topicSubscribers: [],
        alarms: [],
        deliveryStreams: [],
        bindings: [],
        electroEntities: [],
        budgets: [],
        auths: [],
      },
      minimalTemplate,
      {
        stackName: "minimal-stack",
        region: "ap-south-1",
        accountId: "123456789012",
      }
    );

    const s3Stmt = policy.Statement.find((s) => s.Sid === "S3BucketInfrastructureManagement");
    expect(s3Stmt?.Resource).toContain("arn:aws:s3:::my-simple-bucket");
    expect(s3Stmt?.Action).not.toContain("s3:PutLifecycleConfiguration");
    expect(s3Stmt?.Action).not.toContain("s3:PutBucketObjectLockConfiguration");
    expect(s3Stmt?.Action).not.toContain("s3:PutBucketPolicy");

    const ddbStmt = policy.Statement.find((s) => s.Sid === "DynamoDBTableManagement");
    expect(ddbStmt?.Action).not.toContain("dynamodb:ListTagsOfResource");
    expect(ddbStmt?.Action).not.toContain("dynamodb:UpdateContinuousBackups");

    const apiGwStmt = policy.Statement.find((s) => s.Sid === "APIGatewayManagement");
    expect(apiGwStmt?.Resource).toContain("arn:aws:apigateway:ap-south-1::/restapis*");
    expect(apiGwStmt?.Resource).not.toContain("arn:aws:apigateway:ap-south-1::/httpapis*");
  });
});
