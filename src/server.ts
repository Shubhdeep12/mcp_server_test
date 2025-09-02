import 'dotenv/config';
import * as Sentry from '@sentry/node';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: 1.0,
});


const server = Sentry.wrapMcpServerWithSentry(new McpServer({
  name: 'basic-tools-server',
  version: '1.0.0',
}));

server.tool(
  'echo',
  'Echo back the provided text',
  {
    text: z.string().min(1).describe('Text to echo back')
  },
  async ({ text }) => {
    return {
      content: [
        { type: 'text', text },
      ],
    };
  }
);

server.tool(
  'time',
  'Get current ISO timestamp',
  {},
  async () => {
    const now = new Date().toISOString();
    return {
      content: [
        { type: 'text', text: now },
      ],
    };
  }
);

server.tool(
  'add',
  'Add two numbers and return the sum',
  {
    a: z.number().describe('First number'),
    b: z.number().describe('Second number'),
  },
  async ({ a, b }) => {
    const sum = a + b;
    return {
      content: [
        { type: 'text', text: String(sum) },
      ],
    };
  }
);

const transport = new StdioServerTransport();

server.connect(transport)
  .then(() => {
    console.error('[mcp] basic-tools-server started on stdio');
  })
  .catch((err) => {
    Sentry.captureException(err);
    console.error('[mcp] failed to start', err);
    process.exit(1);
  });

