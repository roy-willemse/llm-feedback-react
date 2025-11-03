import type { ServerResponse, IncomingMessage } from "http";

import type { Connect, ViteDevServer } from "vite";

export interface MockConfig {
  enableMock: boolean;
  mockMode: "responses" | "statuses";
  enableAttachmentMock?: boolean;
}

export interface MockStatus {
  status: string;
  message: string;
  model: string;
}

export interface MockResponse {
  [modelId: string]: string;
}

export interface StreamingChunk {
  choices: Array<{
    delta: {
      content: string;
    };
  }>;
}

export interface MockUploadResponse {
  reference: string;
}

const MOCK_STATUSES: MockStatus[] = [
  {
    status: "analyzing",
    message: "Analyzing your question...",
    model: "",
  },
  {
    status: "searching",
    message: "Searching through documents...",
    model: "",
  },
  {
    status: "processing",
    message: "Processing information...",
    model: "",
  },
  {
    status: "generating",
    message: "Generating response...",
    model: "",
  },
  {
    status: "finalizing",
    message: "Finalizing answer...",
    model: "",
  },
];

const MOCK_RESPONSES: MockResponse = {
  "DeepSeek-V3.1": `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec a libero metus. Vestibulum lectus eros, semper id malesuada nec, vulputate vel velit. Fusce eu dolor venenatis, porta lorem non, ultricies risus. Quisque et tincidunt orci, quis laoreet turpis. Donec aliquet, augue a porttitor venenatis, leo elit volutpat enim, nec dignissim ex velit a purus.

Suspendisse eget augue fermentum sapien vestibulum ullamcorper non eu velit. Suspendisse vitae ex ipsum. Vestibulum ut eleifend orci. Sed sit amet blandit nulla. Duis in tortor sed tortor gravida consectetur. Donec vulputate sed eros nec imperdiet. Duis ac libero at sem interdum accumsan. Proin ac ullamcorper elit.

Nunc rutrum lacus ut lacus aliquet, non tincidunt lectus dignissim. Cras non condimentum ex. Donec molestie at metus convallis dapibus. Curabitur vehicula ornare neque, sit amet tristique lorem suscipit vel. Nam faucibus vitae magna vitae facilisis.`,

  "finetuned-70b": `Etiam ullamcorper mollis mi malesuada fermentum. Nam tempus vitae nunc eu sagittis. Suspendisse justo enim, sollicitudin eleifend rhoncus vel, suscipit et metus. Morbi tristique massa ut egestas mattis. Ut et libero a leo tempor pharetra ut sed erat.

Donec eu dui euismod, tempor augue vel, vehicula elit. Phasellus hendrerit nunc eu nunc imperdiet, a lacinia massa tincidunt. Phasellus eleifend nisl vitae justo commodo vehicula. Vivamus at vehicula enim, sed suscipit massa.

Sed accumsan turpis non massa placerat egestas eget non mauris. Nullam sem sapien, consectetur et sodales vel, tempus eu odio. Sed vitae dignissim justo. Cras congue ultricies sodales. Sed vel nisl eget lorem dictum dignissim.`,

  default: `This is a default mock response for any model that doesn't have a specific mock. The system is processing your request and will provide a comprehensive answer based on the available information.`,
};

const isChatCompletionsEndpoint = (url: string): boolean => {
  return url.includes("/chat/completions");
};

const isAttachmentUploadEndpoint = (url: string): boolean => {
  return url.includes("/upload/attachments");
};

const extractModelId = (url: string): string => {
  const modelMatch = url.match(/\/models\/([^/]+)\/chat\/completions/);
  return modelMatch?.[1] ?? "default";
};

const setupStatusStreaming = (res: ServerResponse, modelId: string): void => {
  const statuses = MOCK_STATUSES.map((status) => ({
    ...status,
    model: modelId,
  }));

  let index = 0;

  const streamInterval = setInterval(() => {
    if (index < statuses.length) {
      res.write(`data: ${JSON.stringify(statuses[index])}\n\n`);
      index++;
    }
  }, 2000);

  res.on("close", () => {
    clearInterval(streamInterval);
    res.end();
  });
};

const setupResponseStreaming = (res: ServerResponse, modelId: string): void => {
  const mockResponse = MOCK_RESPONSES[modelId] ?? MOCK_RESPONSES["default"];
  if (!mockResponse) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "No mock response available" }));
    return;
  }

  const tokens = mockResponse.split(" ");
  let index = 0;

  const streamInterval = setInterval(() => {
    if (index < tokens.length) {
      const chunk: StreamingChunk = {
        choices: [
          {
            delta: {
              content:
                index === 0 ? tokens[index] ?? "" : ` ${tokens[index] ?? ""}`,
            },
          },
        ],
      };

      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      index++;
    } else {
      res.write(`data: [DONE]\n\n`);
      clearInterval(streamInterval);
      res.end();
    }
  }, 100);

  res.on("close", () => {
    clearInterval(streamInterval);
    res.end();
  });
};

const handleAttachmentUpload = (
  _req: IncomingMessage,
  res: ServerResponse
): void => {
  setTimeout(() => {
    try {
      const mockResponse = {
        reference: `mock-attachment-${Date.now()}-${Math.random()
          .toString(36)
          .substr(2, 9)}`,
      };

      res.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.end(JSON.stringify(mockResponse));
    } catch (error) {
      res.writeHead(500, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(
        JSON.stringify({
          error: "Failed to process file upload",
          message: error instanceof Error ? error.message : "Unknown error",
        })
      );
    }
  }, 800);
};

const createMockStreamingMiddleware = (
  config: MockConfig
): Connect.NextHandleFunction => {
  return (req, res, next) => {
    const url = req.url ?? "";

    if (!config.enableMock || process.env["NODE_ENV"] === "production") {
      next();
      return;
    }

    // Handle attachment upload mocking
    if (config.enableAttachmentMock && isAttachmentUploadEndpoint(url)) {
      // Handle CORS preflight
      if (req.method === "OPTIONS") {
        res.writeHead(200, {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        });
        res.end();
        return;
      }

      if (req.method === "POST") {
        handleAttachmentUpload(req, res);
        return;
      }
    }

    // Handle chat completions mocking
    if (isChatCompletionsEndpoint(url)) {
      const modelId = extractModelId(url);

      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });

      if (config.mockMode === "statuses") {
        setupStatusStreaming(res, modelId);
      } else {
        setupResponseStreaming(res, modelId);
      }
      return;
    }

    next();
  };
};

const createProxyBypass = (config: MockConfig) => {
  return (req: IncomingMessage): string | undefined => {
    if (config.enableMock && process.env["NODE_ENV"] !== "production") {
      const url = req.url ?? "";

      // Bypass proxy for chat completions
      if (url.includes("/chat/completions")) {
        return url;
      }

      // Bypass proxy for attachment uploads if enabled
      if (config.enableAttachmentMock && url.includes("/upload/attachments")) {
        return url;
      }
    }
    return undefined;
  };
};

export const createMockStreamingPlugin = (config: MockConfig) => {
  // Safety check: Never allow mocking in production
  if (process.env["NODE_ENV"] === "production" && config.enableMock) {
    // eslint-disable-next-line no-console
    console.warn(
      "⚠️  Mock streaming is disabled in production environment for safety"
    );
  }

  // Log mock configuration
  if (config.enableMock && process.env["NODE_ENV"] !== "production") {
    // eslint-disable-next-line no-console
    console.log("🔧 Mock streaming enabled:", {
      chatCompletions: true,
      attachmentUploads: config.enableAttachmentMock ?? false,
      mode: config.mockMode,
    });
  }

  return {
    name: "mock-streaming",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(createMockStreamingMiddleware(config));
    },
    getProxyBypass: () => createProxyBypass(config),
  };
};
