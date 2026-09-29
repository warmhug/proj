
export const msg1 = [
  {
    "role": "user",
    "content": "该服务的主流程是: 在 main.py 里接收客户端的 v1/chat/completions 请求, 转发到 vllm serve 的服务上. \n先把字符串 /mnt/posfs/globalmount/model/openai/gpt-oss-120b 设置为一个环境变量 MODEL_GPT_OSS_120B 能在用到的几个文件里复用.\n另外支持 新增比如 gpt-oss-20b 的模型, 但需要在 main.py 兼容 gpt-oss-20b 和 gpt-oss-120b 情况, 修改客户端的请求参数里 model 值为 gpt-oss 即可, 背后是 120b或 20b 不用感知到."
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-875f624c12ef41edbbc1b51461281b7c",
        "type": "function",
        "function": {
          "name": "read_file",
          "arguments": "{\"absolute_path\":\"/private/tmp/aaid-service/main.py\",\"offset\":200,\"limit\":200}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-875f624c12ef41edbbc1b51461281b7c",
    "content": "\nIMPORTANT: The file content has been truncated.\nStatus: Showing lines 201-222 of 222 total lines.\nAction: To read more of the file, you can use the 'offset' and 'limit' parameters in a subsequent 'read_file' call. For example, to read the next section of the file, use offset: 222.\n\n--- FILE CONTENT (truncated) ---\n                \"error\": {\n                    \"type\": \"proxy_error\",\n                    \"message\": f\"Bad Gateway: Could not connect to the upstream server. Reason: {str(e)}\",\n                    \"upstream_host\": f\"{VLLM_HOST}:{VLLM_PORT}\"\n                }\n            }\n            error_body = json.dumps(error_message).encode(\"utf-8\")\n            self.send_header(\"Content-Type\", \"application/json\")\n            self.send_header(\"Content-Length\", str(len(error_body)))\n            self.end_headers()\n            self.wfile.write(error_body)\n        finally:\n            conn.close()\n\n    def log_message(self, format, *args):\n        return\n\nif __name__ == \"__main__\":\n    server = HTTPServer((\"0.0.0.0\", 25521), ProxyHandler)\n    print(f\"Serving on http://0.0.0.0:25521 (proxy to vLLM:{VLLM_PORT}, strip prefix {ROUTE_PREFIX})\")\n    server.serve_forever()\n"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-477f668923464de6944059bcf021b98d",
        "type": "function",
        "function": {
          "name": "glob",
          "arguments": "{\"pattern\":\"MODEL_GPT_OSS\",\"path\":\"/private/tmp/aaid-service\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-477f668923464de6944059bcf021b98d",
    "content": "No files found matching pattern \"MODEL_GPT_OSS\" within /private/tmp/aaid-service"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-2ceacaa7294b4d85be3794ad60ec4ad5",
        "type": "function",
        "function": {
          "name": "read_file",
          "arguments": "{\"absolute_path\":\"/private/tmp/aaid-service/main.py\",\"offset\":0,\"limit\":20}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-2ceacaa7294b4d85be3794ad60ec4ad5",
    "content": "\nIMPORTANT: The file content has been truncated.\nStatus: Showing lines 1-20 of 222 total lines.\nAction: To read more of the file, you can use the 'offset' and 'limit' parameters in a subsequent 'read_file' call. For example, to read the next section of the file, use offset: 20.\n\n--- FILE CONTENT (truncated) ---\nfrom mock_http import MockHTTPConnection\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\nimport http.client\nimport urllib.parse\nimport os\nimport json\n\n# VLLM_HOST = \"127.0.0.1\"\nVLLM_HOST = os.environ.get(\"VLLM_HOST\", \"127.0.0.1\")\nVLLM_PORT = int(os.environ.get(\"VLLM_PORT\", \"8000\"))\nROUTE_PREFIX = os.environ.get(\"ROUTE_PREFIX\", \"/vllm\")\nAUTO_JSON = os.environ.get(\"AUTO_JSON_CONTENT_TYPE\", \"1\") == \"1\"\nDEBUG = os.environ.get(\"DEBUG_PROXY\", \"1\") == \"1\"\nMOCK = os.environ.get(\"MOCK\", \"0\") == \"1\"\n\n# hop-by-hop headers we must NOT forward to the client as-is\nHOP_BY_HOP = {\n    \"connection\",\n    \"keep-alive\",\n    \"proxy-authenticate\","
  }
];

export const msg2 = [
  {
    "role": "user",
    "content": "@start.sh 修改 MODEL_GPT_OSS_USE 的值 如果存在环境变量 MODEL_CUSTOM 值, 则优先使用它\n\n--- Content from referenced files ---\n\nContent from @/Users/hua/inner/aaid-service/start.sh:\n\n#!/bin/bash\n\necho \"start server\"\necho \"custom env $MY_ENV\"\n\n# Model path environment variables\nexport MODEL_GPT_OSS_120B=/mnt/posfs/globalmount/model/openai/gpt-oss-120b\nexport MODEL_GPT_OSS_20B=/mnt/posfs/globalmount/model/openai/gpt-oss-20b\nexport MODEL_GPT_OSS_USE=\"$MODEL_GPT_OSS_20B\"\n\n# python3 ./main.py\n# exit 0\n\npython3 ./main.py &\nHEALTH_PID=$!\necho -e \"app is running with PID $HEALTH_PID \\n\\n\\n\"\n\npython3 ./check_env.py\ncurl http://127.0.0.1:8000/v1/chat/completions \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n    \"model\": \"'\"$MODEL_GPT_OSS_USE\"'\",\n    \"messages\": [\n      {\"role\": \"system\", \"content\": \"You are a helpful assistant.\"},\n      {\"role\": \"user\", \"content\": \"who are you?\"}\n    ]\n  }'\n\n# hold container alive\nsleep 365d\n\n--- End of content ---"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-46088a21b48246aeaa435e361d8c8b62",
        "type": "function",
        "function": {
          "name": "read_file",
          "arguments": "{\"absolute_path\":\"/Users/hua/inner/aaid-service/start.sh\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-46088a21b48246aeaa435e361d8c8b62",
    "content": "#!/bin/bash\n\necho \"start server\"\necho \"custom env $MY_ENV\"\n\n# Model path environment variables\nexport MODEL_GPT_OSS_120B=/mnt/posfs/globalmount/model/openai/gpt-oss-120b\nexport MODEL_GPT_OSS_20B=/mnt/posfs/globalmount/model/openai/gpt-oss-20b\nexport MODEL_GPT_OSS_USE=\"$MODEL_GPT_OSS_20B\"\n\n# python3 ./main.py\n# exit 0\n\npython3 ./main.py &\nHEALTH_PID=$!\necho -e \" -H \"Content-Type: application/json\" \\\n  -d '{\n    \"model\": \"'\"$MODEL_GPT_OSS_USE\"'\",\n    \"messages\": [\n      {\"role\": \"system\", \"content\": \"You are a helpful assistant.\"},\n      {\"role\": \"user\", \"content\": \"who are you?\"}\n    ]\n  }'\n\n# hold container alive\nsleep 365d\n"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-2b95c3b044d44229a74b190c08dd17d1",
        "type": "function",
        "function": {
          "name": "replace",
          "arguments": "{\"file_path\":\"/Users/hua/inner/aaid-service/start.sh\",\"instruction\":\"In start.sh, modify MODEL_GPT_OSS_USE to use MODEL_CUSTOM if set, otherwise default to MODEL_GPT_OSS_20B.\",\"old_string\":\"# Model path environment variables\\nexport MODEL_GPT_OSS_120B=/mnt/posfs/globalmount/model/openai/gpt-oss-120b\\nexport MODEL_GPT_OSS_20B=/mnt/posfs/globalmount/model/openai/gpt-oss-20b\\nexport MODEL_GPT_OSS_USE=\\\"$MODEL_GPT_OSS_20B\\\"\\n\\n# python3 ./main.py\\n# exit 0\",\"new_string\":\"# Model path environment variables\\nexport MODEL_GPT_OSS_120B=/mnt/posfs/globalmount/model/openai/gpt-oss-120b\\nexport MODEL_GPT_OSS_20B=/mnt/posfs/globalmount/model/openai/gpt-oss-20b\\nexport MODEL_GPT_OSS_USE=\\\"${MODEL_CUSTOM:-$MODEL_GPT_OSS_20B}\\\"\\n\\n# python3 ./main.py\\n# exit 0\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-2b95c3b044d44229a74b190c08dd17d1",
    "content": "Successfully modified file: /Users/hua/inner/aaid-service/start.sh (1 replacements)."
  },
  {
    "role": "assistant",
    "content": "Done."
  },
  {
    "role": "user",
    "content": "这个 vllm 启动有问题吗"
  },
  {
    "role": "assistant",
    "content": "No obvious bugs in the `vllm serve` line itself.  \nThe script now correctly sets `MODEL_GPT_OSS_USE` to `${MODEL_CUSTOM:-$MODEL_GPT_OSS_20B}` and exports it before the `vllm serve` command, so the model path will be taken from `MODEL_CUSTOM` if that variable is set, otherwise it falls back to the 20B path.  \n\nPotential minor improvements (not required for functionality):\n\n1. **Validate the model path** – add a check that the path exists before launching `vllm serve`.  \n2. **Add `set -e`** at the top of the script to abort on any command failure.  \n3. **Log the chosen model** – e.g., `echo \"Using model path: $MODEL_GPT_OSS_USE\"` for easier debugging.  \n\nOtherwise, the startup sequence should work as intended."
  },
  {
    "role": "user",
    "content": "@main.py 给它生成下单测\n\n--- Content from referenced files ---\n\nContent from @/Users/hua/inner/aaid-service/main.py:\n\nfrom datetime import datetime\nfrom mock_http import MockHTTPConnection\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\nimport http.client\nimport urllib.parse\nimport os\nimport json\n\n# VLLM_HOST = \"127.0.0.1\"\nVLLM_HOST = os.environ.get(\"VLLM_HOST\", \"127.0.0.1\")\nVLLM_PORT = int(os.environ.get(\"VLLM_PORT\", \"8000\"))  print(f\"Serving on http://0.0.0.0:25521 (proxy to vLLM:{VLLM_PORT}, strip prefix {ROUTE_PREFIX})\")\n    server.serve_forever()\n\n--- End of content ---"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-6150c0fecae34aa3a804a2eabdb2b083",
        "type": "function",
        "function": {
          "name": "glob",
          "arguments": "{\"pattern\":\"**/*.test\",\"path\":\"/Users/hua/inner/aaid-service\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-6150c0fecae34aa3a804a2eabdb2b083",
    "content": "No files found matching pattern \"**/*.test\" within /Users/hua/inner/aaid-service"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-6931a4ec8482427ab5023cca95594a53",
        "type": "function",
        "function": {
          "name": "glob",
          "arguments": "{\"pattern\":\"**/*.py\",\"path\":\"/Users/hua/inner/aaid-service\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-6931a4ec8482427ab5023cca95594a53",
    "content": "Found 3 file(s) matching \"**/*.py\" within /Users/hua/inner/aaid-service, sorted by modification time (newest first):\n/Users/hua/inner/aaid-service/check_env.py\n/Users/hua/inner/aaid-service/main.py\n/Users/hua/inner/aaid-service/mock_http.py"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-1cbcdb4aa9f94e1ca003d7d70331c428",
        "type": "function",
        "function": {
          "name": "glob",
          "arguments": "{\"pattern\":\"**/*.test.py\",\"path\":\"/Users/hua/inner/aaid-service\"}"
        }
      }
    ]
  },
  {
    "role": "user",
    "content": "@main.py 给它生成下单测\n\n--- Content from referenced files ---\n\nContent from @/Users/hua/inner/aaid-service/main.py:\n\nfrom datetime import datetime\nfrom mock_http import MockHTTPConnection\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\nimport http.client\nimport urllib  def log_message(self, format, *args):\n        return\n\nif __name__ == \"__main__\":\n    server = HTTPServer((\"0.0.0.0\", 25521), ProxyHandler)\n    print(f\"Serving on http://0.0.0.0:25521 (proxy to vLLM:{VLLM_PORT}, strip prefix {ROUTE_PREFIX})\")\n    server.serve_forever()\n\n--- End of content ---"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "chatcmpl-tool-1ae9d861d6914da28df9a070d7c11bb8",
        "type": "function",
        "function": {
          "name": "write_file",
          "arguments": "{\"file_path\":\"/Users/hua/inner/aaid-service/tests/test_main.py\",\"content\":\"import os\\nimport io\\nimport unittest\\n\\nfrom main import ProxyHandler\\n\\nclass DummyHandler(ProxyHandler):\\n    def __init__(self, path, headers, body_bytes):\\n        # Bypass BaseHTTPRequestHandler init\\n        self.path = path\\n        self.headers = headers\\    # For GET, body should be None and Content-Length removed\\n        self.assertIsNone(new_body)\\n        self.assertNotIn(\\\"Content-Length\\\", new_headers)\\n\\nif __name__ == \\\"__main__\\\":\\n    unittest.main()\\n\"}"
        }
      }
    ]
  },
  {
    "role": "tool",
    "tool_call_id": "chatcmpl-tool-1ae9d861d6914da28df9a070d7c11bb8",
    "content": "Successfully created and wrote to new file: /Users/hua/inner/aaid-service/tests/test_main.py."
  }
];


export var toolsDef = [
  {
    "type": "function",
    "function": {
      "name": "list_directory",
      "description": "Lists the names of files and subdirectories directly within a specified directory path. Can optionally ignore entries matching provided glob patterns.",
      "parameters": {
        "properties": {
          "paths": {
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            },
            "default": [],
            "minItems": 1,
            "description": "Required. An array of glob patterns or paths relative to the tool's target directory. Examples: ['src/**/*.ts'], ['README.md', 'docs/']"
          },
          "path": {
            "description": "The absolute path to the directory to list (must be absolute, not relative)",
            "type": "string"
          },
          "ignore": {
            "description": "List of glob patterns to ignore",
            "items": {
              "type": "string"
            },
            "type": "array"
          },
          "file_filtering_options": {
            "description": "Optional: Whether to respect ignore patterns from .gitignore or .geminiignore",
            "type": "object",
            "properties": {
              "respect_git_ignore": {
                "description": "Optional: Whether to respect .gitignore patterns when listing files. Only available in git repositories. Defaults to true.",
                "type": "boolean",
                "default": true
              },
              "respect_gemini_ignore": {
                "description": "Optional: Whether to respect .geminiignore patterns when listing files. Defaults to true.",
                "type": "boolean"
              }
            }
          }
        },
        "required": [
          "path"
        ],
        "type": "object"
      }
    }
  },
];

export const reqParts = {
  // "model": "gpt-oss-120b",
  "model": "gpt-oss",
  "temperature": 0,
  "reasoning_effort": "high", // low medium high
  // "top_p": 1,
  "max_tokens": 20000,
  "tool_choice": "auto",
  // "tool_choice": "required",
};

var body = {
  ...reqParts,
  // "stream": true,
  "tools": toolsDef,
  "messages": [
    { "role": "system", "content": "systemPrompt" },
    { "role": "user", "content": "projectPrompt" },
    { "role": "assistant", "content": "Got it. Thanks for the context!" },
    { "role": "user", "content": "读取一下 md 文件内容" },
    // ...msg1,
    // ...msg2,
  ],
};

var body1 = {
  "model": "gpt-oss",
  "stream": true,
  "messages": [
    {"role": "user", "content": "What is the weather like in San Francisco?"}
  ],
  "tools": [{
    "type": "function",
    "function": {
      "name": "get_weather",
      "description": "Get the current weather in a given location",
      "parameters": {
        "type": "object",
        "properties": {
          "location": {"type": "string", "description": "City and state, e.g., San Francisco, CA"},
          "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
        },
        "required": ["location", "unit"]
      }
    }
  }]
};

async function runGet(url) {
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Accept": "application/json"
    }
  });
  const resData = await res.text();
  console.log('runGet log resData: ', resData);
}
// await runGet('https://tools-eu.xx.yy/afx/aaid/v1/models');
// await runGet('http://127.0.0.1:25521/v1/models');

// 注意: 多次测试同一数据, 会命中 vllm 的 cache, 起不到 硬刷新 效果.
async function run(url, newBody = body) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ "data": JSON.stringify(newBody) })
    });
    let resData;
    if (newBody.stream) {
      // resData = await res.json();
      // resData = await res.text();
      handleSSE(res, (line) => {
        console.log('log line: ', line);
      });
    } else {
      resData = await res.json();
      console.log('log resData: ', resData);
      resData = JSON.parse(resData.data);
      console.log('log message: ', resData?.choices?.[0]?.message);
    }
  } catch (err) {
    console.error(err);
  }
}
await run('https://tools-eu.xx.yy/afx/aaid/v1/chat/completions');
// await run('https://tools-eu.xx.yy/afx/aaid/v1/chat/completions', body1);
// body1.model = 'qwen2.5:1.5b-instruct';
// await run('http://127.0.0.1:25521/v1/chat/completions', body1);

async function handleSSE(response, callback = () => {}) {
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      // 按行处理（SSE 是以 \n\n 分隔的事件块）
      const lines = buffer.split('\n');
      // console.log('log buffer: ', buffer, lines);
      buffer = lines.pop(); // 保留不完整的最后一行
      for (const line of lines) {
        callback(line);
        // if (line.startsWith('data: ')) {
        //   const data = line.slice(6); //
        //   if (data.trim() === '') continue;
        // }
      }
    }
  } catch (error) {
    console.error('SSE 流读取错误:', error);
  } finally {
    reader.releaseLock();
  }
}
