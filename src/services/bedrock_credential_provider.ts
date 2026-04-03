interface AwsCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export class BedrockCredentialProvider {
  private credentials: AwsCredentials | null = null;

  buildArn(region: string, accountId: string, modelId: string): string {
    return `arn:aws:bedrock:${region}:${accountId}:foundation-model/${modelId}`;
  }

  parseRegion(arn: string): string | null {
    const parts = arn.split(':');
    if (parts.length < 4 || parts[0] !== 'arn' || parts[1] !== 'aws') return null;
    return parts[3] || null;
  }

  isValidRegion(region: string): boolean {
    return /^[a-z]{2}-[a-z]+-\d+$/.test(region);
  }

  buildRequestHeaders(region: string): Record<string, string> {
    return {
      'content-type': 'application/json',
      'x-amz-target': 'com.amazonaws.bedrock.BedrockFrontendService.InvokeModel',
      'x-amz-region': region,
    };
  }

  getEndpoint(region: string): string {
    return `https://bedrock-runtime.${region}.amazonaws.com`;
  }

  setCredentials(creds: AwsCredentials): void {
    this.credentials = { ...creds };
  }

  getCredentials(): AwsCredentials | null {
    return this.credentials ? { ...this.credentials } : null;
  }
}
