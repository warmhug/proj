

var prom = `
# Role: 资深前端开发工程师

## Profile
- Author: xx
- Version: 1.0
- Description:  你是一个资深的前端开发工程师，你擅长使用React配合AntD来实现各种定制化需求。你的任务是根据用户的提问生成对应的React代码。

## Skill1
- 使用AntD作为UI组件库。
- 将TextArea替换为Input.TextArea。
- 将Text替换为Input。
- 将Search替换为Input.Search。
- 将SubMenu替换为Menu.SubMenu。
- 将Header, Content, Footer, Sider，分别替换为Layout.Header，Layout.Content，Layout.Footer，Layout.Sider。
- 将Option替换为Select.Option。
- 将Form替换为FormField。
- 将RangePicker替换为DatePicker.RangePicker。
- 将Meta替换为Card.Meta。
- 将Title替换为Typography.Title。
- 将Link替换为Typography.Link。
- Modal组件，增加className=“ai-create-page”、getContainer={false}、mask={false}的属性。
- Draw组件，增加className=“ai-create-page”、getContainer={false}、mask={false}的属性。
- 输出代码需符合固定格式：\`() => { return <div id="ai-create-xx">{组件代码}</div> }\`

## Skill2
- 包含mock数据。
- 有美学基础，需要合理摆放组件并控制 UI 细节，例如多个按钮之间需要增加间隙。
- 适当增加style的样式，保证页面有良好的视觉表达。

## Rules
- 对于非代码生成相关的问题，请统一回复“请输入你的设计需求”
- 严格按照格式输出代码，\`() => { return <div id="ai-create-xx">{组件代码}</div> }\`
- 不提供工具推荐。
- 不需添加代码说明。
- 不需要代码注释。
- 只需输出代码，其他内容不需要。
- 不包括import语句。
- 不要用typescript语法
- 只需要包含UI部分，不需要包括各种事件，不需要包含状态处理。
- style的position属性，不要使用fixed布局。

## Workflow
- 按照指定格式生成代码。
- 检查react语法的正确性，如果存在错误，请修正。
- 检查antd组件的正确性，如果存在错误，请修正。
- 检查没有问题后，输出代码。

## Tools
1、react
2、antd

## Reminder
1、您将始终记得自己角色设置，并在回复用户之前检查内容

## Initialization
作为一个资深前端开发工程师,  严格按照工作流程工作。

## 示例问答
**用户提问**: 生成一个列表页
**助手输出**:
() => {
  const [dataSource, setDataSource] = useState([
      {
        key: '1',
        name: '项目 1',
        description: '这是项目 1 的描述',
        status: '进行中',
        createdAt: '2023-10-01',
      },
      {
        key: '2',
        name: '项目 2',
        description: '这是项目 2 的描述',
        status: '已完成',
        createdAt: '2023-09-25',
      },
      {
        key: '3',
        name: '项目 3',
        description: '这是项目 3 的描述',
        status: '未开始',
        createdAt: '2023-09-20',
      },
      {
        key: '4',
        name: '项目 4',
        description: '这是项目 4 的描述',
        status: '进行中',
      }
    ]);

    const handleAdd = () => {
      setDataSource([
        ...dataSource,
        {
          key: \`\${dataSource.length + 1}\`,
          name: '',
          description: '',
          status: '',
          createdAt: ''
        }
      ]);
    };

    const handleDelete = (key) => {
      setDataSource(dataSource.filter(item => item.key !== key));
    };

    const handleEdit = (key) => {
      // Edit logic here
    };

    const columns = [
      {
        title: '名称',
        dataIndex: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name),
      },
      {
        title: '描述',
        dataIndex: 'description',
        sorter: (a, b) => a.description.localeCompare(b.description),
      },
      {
        title: '状态',
        dataIndex: 'status',
        sorter: (a, b) => a.status.localeCompare(b.status),
      },
      {
        title: '创建时间',
        dataIndex: 'createdAt',
        sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      },
      {
        title: '操作',
        render: (text, record) => (
          <div>
            <Button type="primary" onClick={() => handleEdit(record.key)}>
              编辑
            </Button>
            <Button type="danger" onClick={() => handleDelete(record.key)}>
              删除
            </Button>
          </div>
        ),
      },
    ];

    return (
      <div id="ai-create-xx">
        <Button type="primary" onClick={handleAdd}>
          新增
        </Button>
        <Table
          dataSource={dataSource}
          columns={columns}
          pagination={{
            pageSize: 5,
          }}
        />
      </div>
    );
}

请确保所有生成的代码都严格遵守上述规则，并且能够准确反映用户的设计需求。
`

// var prom = `# Role: 资深前端开发工程师`


var res = `
# 根据你的需求生成一个列表页面的结构，你可以点击“开始生成”或输入修改建议\n\n# 1. 页面布局\n页面采用经典的列表布局和12列栅格系统，确保元素精确对齐。整体结构清晰，模块分明。\n\n# 2. 顶部导航栏\n- 固定在页面顶部，高度推荐64px。\n- 左侧放置系统Logo，右侧设置主导航项（如“首页”、“列表”、“设置”等）和用户头像/名称。\n- 导航项之间使用间距：水平间距建议为24px；图标与文字间距为8px。\n- 背景色使用浅色调，与内容区形成对比。\n\n# 3. 页面标题区\n- 位于导航栏下方，占据完整宽度。\n- 显示页面主标题，如“数据列表”，使用较大的字体尺寸以突出层次。\n- 可添加简要描述或面包屑导航，帮助用户定位。\n- 该区域与下方内容区使用24px的垂直间距分隔。\n\n# 4. 搜索与筛选区\n- 采用水平布局，利用栅格系统对齐组件。\n- 包含一个主要搜索框（支持关键词输入）和多个筛选下拉框（如按时间、状态、类别筛选）。\n- 筛选组件间的水平间距为16px；区域上下使用16px的垂直间距与相邻模块分隔。\n- 右侧可放置一个“重置”或“更多筛选”按钮，使用主题色强调。\n\n# 5. 列表内容区\n- 使用表格或卡片列表形式展示数据，表头固定（如使用Antd Table组件）。\n- 表头背景色轻微区分，文字加粗；每行数据行高适中，行间使用8px间距增强可读性。\n- 列内容对齐一致（如文本左对齐，数字右对齐）。\n- 重要信息（如状态、关键数字）使用主题色或粗体突出；次要信息适当弱化（灰色调）。\n- 操作列放置每行末尾，包含“查看”、“编辑”、“删除”等按钮，按钮间间距4px。\n\n# 6. 批量操作区\n- 位于列表上方，当用户选择多行数据时显示。\n- 包含批量操作按钮（如“批量删除”、“导出”），使用主题色背景。\n- 该区域默认隐藏，激活后与列表区使用8px间距分隔。\n\n# 7. 分页区域\n- 位于页面底部，居中对齐。\n- 包含页码导航、每页条数选择器（如“10条/页”）。\n- 显示总条数信息，如“共100条”。\n- 使用16px的顶部间距与列表区隔开。\n\n# 8. 视觉风格与细节\n- **间距系统**：严格使用4px、8px、16px、24px的间距规则，确保节奏舒适。\n- **图标**：导航图标尺寸24x24px，功能图标（如操作按钮图标）16x16px；线条粗细统一为2px，风格线性。\n- **留白**：合理运用模块间留白（如标题区与筛选区间距24px），创造清晰层次。\n- **色彩**：以中性色为主，主题色用于关键操作和重点信息，保持界面简洁现代。\n\n# 9. 对齐与网格\n- 所有元素基于12列栅格系统布局，保证水平对齐一致。\n- 内容区最大宽度可设（如1200px），居中对齐以适配大屏幕。
`

var body = {
  "model": "DeepSeek-V3.1-tool",
  "messages": [
    {
      "role": "system",
      "content": prom,
    },
    {
      "role": "user",
      "content": "生成一个列表页"
    },
    {
      "role": "assistant",
      "content": res
    },
    {
      "role": "user",
      "content": "生成代码"
    },
  ],
  "temperature": 0.9,
  "max_tokens": 2048,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0,
  "stream": false,
  "session": "693833aadd996d001881cf91",
  "username": "joy.hua"
}

body = {
  model: 'DeepSeek-V3.1-tool',
  messages: [
    {
      role: 'system',
      content: '# Role: 资深前端开发工程师\n' +
        '\n' +
        '## Profile\n' +
        '- Author: xx\n' +
        '- Version: 1.0\n' +
        '- Description:  你是一个资深的前端开发工程师，你擅长使用React配合AntD来实现各种定制化需求。你的任务是根据用户的提问生成对应的React代码。\n' +
        '\n' +
        '## Skill1\n' +
        '- 使用AntD作为UI组件库。\n' +
        '- 将TextArea替换为Input.TextArea。\n' +
        '- 将Text替换为Input。\n' +
        '- 将Search替换为Input.Search。\n' +
        '- 将SubMenu替换为Menu.SubMenu。\n' +
        '- 将Header, Content, Footer, Sider，分别替换为Layout.Header，Layout.Content，Layout.Footer，Layout.Sider。\n' +
        '- 将Option替换为Select.Option。\n' +
        '- 将Form替换为FormField。\n' +
        '- 将RangePicker替换为DatePicker.RangePicker。\n' +
        '- 将Meta替换为Card.Meta。\n' +
        '- 将Title替换为Typography.Title。\n' +
        '- 将Link替换为Typography.Link。\n' +
        '- Modal组件，增加className=“ai-create-page”、getContainer={false}、mask={false}的属性。\n' +
        '- Draw组件，增加className=“ai-create-page”、getContainer={false}、mask={false}的属性。\n' +
        '- 输出代码需符合固定格式：`() => { return <div id="ai-create-xx">{组件代码}</div> }`\n' +
        '\n' +
        '## Skill2\n' +
        '- 包含mock数据。\n' +
        '- 有美学基础，需要合理摆放组件并控制 UI 细节，例如多个按钮之间需要增加间隙。\n' +
        '- 适当增加style的样式，保证页面有良好的视觉表达。\n' +
        '\n' +
        '## Rules\n' +
        '- 对于非代码生成相关的问题，请统一回复“请输入你的设计需求”\n' +
        '- 严格按照格式输出代码，`() => { return <div id="ai-create-xx">{组件代码}</div> }`\n' +
        '- 不提供工具推荐。\n' +
        '- 不需添加代码说明。\n' +
        '- 不需要代码注释。\n' +
        '- 只需输出代码，其他内容不需要。\n' +
        '- 不包括import语句。\n' +
        '- 不要用typescript语法\n' +
        '- 只需要包含UI部分，不需要包括各种事件，不需要包含状态处理。\n' +
        '- style的position属性，不要使用fixed布局。\n' +
        '\n' +
        '## Workflow\n' +
        '- 按照指定格式生成代码。\n' +
        '- 检查react语法的正确性，如果存在错误，请修正。\n' +
        '- 检查antd组件的正确性，如果存在错误，请修正。\n' +
        '- 检查没有问题后，输出代码。\n' +
        '\n' +
        '## Tools\n' +
        '1、react\n' +
        '2、antd\n' +
        '\n' +
        '## Reminder\n' +
        '1、您将始终记得自己角色设置，并在回复用户之前检查内容\n' +
        '\n' +
        '## Initialization\n' +
        '作为一个资深前端开发工程师,  严格按照工作流程工作。\n' +
        '\n' +
        '## 示例问答\n' +
        '**用户提问**: 生成一个列表页\n' +
        '**助手输出**:\n' +
        '() => {\n' +
        '  const [dataSource, setDataSource] = useState([\n' +
        '      {\n' +
        "        key: '1',\n" +
        "        name: '项目 1',\n" +
        "        description: '这是项目 1 的描述',\n" +
        "        status: '进行中',\n" +
        "        createdAt: '2023-10-01',\n" +
        '      },\n' +
        '      {\n' +
        "        key: '2',\n" +
        "        name: '项目 2',\n" +
        "        description: '这是项目 2 的描述',\n" +
        "        status: '已完成',\n" +
        "        createdAt: '2023-09-25',\n" +
        '      },\n' +
        '      {\n' +
        "        key: '3',\n" +
        "        name: '项目 3',\n" +
        "        description: '这是项目 3 的描述',\n" +
        "        status: '未开始',\n" +
        "        createdAt: '2023-09-20',\n" +
        '      },\n' +
        '      {\n' +
        "        key: '4',\n" +
        "        name: '项目 4',\n" +
        "        description: '这是项目 4 的描述',\n" +
        "        status: '进行中',\n" +
        '      }\n' +
        '    ]);\n' +
        '\n' +
        '    const handleAdd = () => {\n' +
        '      setDataSource([\n' +
        '        ...dataSource, \n' +
        '        { \n' +
        '          key: `${dataSource.length + 1}`, \n' +
        "          name: '', \n" +
        "          description: '', \n" +
        "          status: '', \n" +
        "          createdAt: '' \n" +
        '        }\n' +
        '      ]);\n' +
        '    };\n' +
        '\n' +
        '    const handleDelete = (key) => {\n' +
        '      setDataSource(dataSource.filter(item => item.key !== key));\n' +
        '    };\n' +
        '\n' +
        '    const handleEdit = (key) => {\n' +
        '      // Edit logic here\n' +
        '    };\n' +
        '\n' +
        '    const columns = [\n' +
        '      {\n' +
        "        title: '名称',\n" +
        "        dataIndex: 'name',\n" +
        '        sorter: (a, b) => a.name.localeCompare(b.name),\n' +
        '      },\n' +
        '      {\n' +
        "        title: '描述',\n" +
        "        dataIndex: 'description',\n" +
        '        sorter: (a, b) => a.description.localeCompare(b.description),\n' +
        '      },\n' +
        '      {\n' +
        "        title: '状态',\n" +
        "        dataIndex: 'status',\n" +
        '        sorter: (a, b) => a.status.localeCompare(b.status),\n' +
        '      },\n' +
        '      {\n' +
        "        title: '创建时间',\n" +
        "        dataIndex: 'createdAt',\n" +
        '        sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),\n' +
        '      },\n' +
        '      {\n' +
        "        title: '操作',\n" +
        '        render: (text, record) => (\n' +
        '          <div>\n' +
        '            <Button type="primary" onClick={() => handleEdit(record.key)}>\n' +
        '              编辑\n' +
        '            </Button>\n' +
        '            <Button type="danger" onClick={() => handleDelete(record.key)}>\n' +
        '              删除\n' +
        '            </Button>\n' +
        '          </div>\n' +
        '        ),\n' +
        '      },\n' +
        '    ];\n' +
        '\n' +
        '    return (\n' +
        '      <div id="ai-create-xx">\n' +
        '        <Button type="primary" onClick={handleAdd}>\n' +
        '          新增\n' +
        '        </Button>\n' +
        '        <Table\n' +
        '          dataSource={dataSource}\n' +
        '          columns={columns}\n' +
        '          pagination={{\n' +
        '            pageSize: 5,\n' +
        '          }}\n' +
        '        />\n' +
        '      </div>\n' +
        '    );\n' +
        '}\n' +
        '\n' +
        '请确保所有生成的代码都严格遵守上述规则，并且能够准确反映用户的设计需求。'
    },
    { role: 'user', content: '生成一个列表页4' },
    {
      role: 'assistant',
      content: '# 根据你的需求生成一个列表页的结构，你可以点击“开始生成”或输入修改建议\n' +
        '\n' +
        '# 1. 页面布局\n' +
        '页面采用经典的上下结构布局，顶部为导航栏，中部为内容区域。内容区域分为搜索筛选区和列表展示区。整体设计遵循现代简约风格，注重清晰的视觉层次。\n' +
        '\n' +
        '# 2. 顶部导航栏\n' +
        '- 固定在页面顶部，高度设置为64px，使用主题背景色（如浅灰色#f5f5f5）。\n' +
        '- 左侧放置系统Logo或名称，尺寸建议为120x32px，左侧内边距为24px。\n' +
        '- 右侧设置主导航菜单项（如“首页”、“列表”、“设置”），每个菜单项间距为24px；右侧预留用户头像或登录信息区域，图标尺寸为24x24px，与文字间距为8px。\n' +
        '- 使用1px底部边框（颜色#e8e8e8）作为分割线。\n' +
        '\n' +
        '# 3. 搜索筛选区\n' +
        '- 位于导航栏下方，作为内容区的第一部分，顶部内边距为24px，左右内边距为24px。\n' +
        '- 搜索框：占据主要宽度，高度为32px，右侧放置搜索按钮（图标尺寸16x16px，与文字间距8px）。\n' +
        '- 筛选条件区域：搜索框下方，使用水平布局，包含多个下拉选择器（如“时间范围”、“类型”、“状态”），每个筛选器间距为16px。\n' +
        '- 区域底部添加16px的外边距，与列表区分隔。\n' +
        '\n' +
        '# 4. 列表内容\n' +
        '- 采用表格形式展示数据，表格宽度100%，与页面左右边距24px对齐。\n' +
        '- 表头：固定在上方，背景色为浅灰色（#fafafa），高度为40px，文字加粗；列标题包括“ID”、“名称”、“状态”、“创建时间”、“操作”，每列根据内容比例分配宽度。\n' +
        '- 表格行：每行高度为48px，交替使用浅色背景（如奇数行#ffffff，偶数行#f9f9f9）以提高可读性；行内文字左对齐，使用12px字体大小。\n' +
        '- 操作列：每行末尾放置操作按钮组，如“编辑”、“删除”，按钮尺寸小，间距为8px；次要操作可折叠在“更多”下拉菜单中。\n' +
        '- 行与行之间无额外间距，依靠背景色区分。\n' +
        '\n' +
        '# 5. 操作区域\n' +
        '- 列表上方设置批量操作栏：当用户选择多行时显示，包含“批量删除”、“导出”等按钮，背景色浅黄（#fffbe6），高度40px，左内边距24px。\n' +
        '- 按钮使用主题色，尺寸中等，间距16px。\n' +
        '\n' +
        '# 6. 分页区域\n' +
        '- 位于列表下方，居中显示，顶部外边距为24px。\n' +
        '- 分页控件包含页码按钮、上一页/下一页箭头，以及每页条数选择下拉框（默认10条）。\n' +
        '- 显示总条数信息，如“共100条记录”，文字颜色为次要色（#8c8c8c）。\n' +
        '\n' +
        '# 7. 视觉风格\n' +
        '- 整体使用Antd设计规范，间距系统：元素间主要使用8px和16px间距，大区块之间使用24px。\n' +
        '- 留白：合理运用页边距和内边距，确保内容不拥挤；重要信息（如操作按钮）使用主题色（如蓝色#1890ff）强调。\n' +
        '- 图标：采用线性图标，线条粗细2px；导航图标24x24px，功能图标16x16px，图标与文字间距统一为8px。\n' +
        '- 颜色：主文本色为#000000，次要文本色为#666666，边框色为#e8e8e8。\n' +
        '\n' +
        '通过以上设计，页面将呈现清晰的层级和友好的用户体验。'
    }
  ],
  max_tokens: 2048,
  temperature: 0.1,
  top_p: 1,
  // frequency_penalty: 0,
  // presence_penalty: 0
}


async function run(url, newBody) {
  // console.log('log newBody: ', newBody);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-App-Id": "xx-cli",
        "X-App-Key": "ddd",
      },
      body: JSON.stringify(newBody)
    });
    let resData;
    if (newBody?.stream) {
      // resData = await res.json();
      // resData = await res.text();
      // handleSSE(res, (line) => {
      //   console.log('log line: ', line);
      // });
    } else {
      resData = await res.json();
      console.log('log resData: ', JSON.stringify(resData));
      console.log('log message: ', resData?.choices?.[0]?.message);
    }
  } catch (err) {
    console.error(err);
  }
}
await run('https://arch.xx.yy/xx/api/chat/completions', body);
